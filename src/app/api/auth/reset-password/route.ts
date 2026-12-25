import crypto from "crypto";
import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import User from "@/models/User";
import PasswordResetToken from "@/models/PasswordResetToken";
import { hashUserPassword } from "@/lib/user-auth";

function hashToken(rawToken: string): string {
  return crypto.createHash("sha256").update(rawToken).digest("hex");
}

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => ({}));
    const token = String(body?.token ?? "").trim();
    const password = String(body?.password ?? "");

    if (!token || !password) {
      return NextResponse.json(
        { error: "Reset token and new password are required." },
        { status: 400 },
      );
    }

    if (password.length < 8) {
      return NextResponse.json(
        { error: "Password must be at least 8 characters." },
        { status: 400 },
      );
    }

    await connectDB();

    const tokenHash = hashToken(token);
    const record = await PasswordResetToken.findOne({
      tokenHash,
      usedAt: null,
      expiresAt: { $gt: new Date() },
    });

    if (!record) {
      return NextResponse.json(
        { error: "This reset link is invalid or has expired." },
        { status: 400 },
      );
    }

    const user = await User.findById(record.userId).select("_id status");
    if (!user) {
      return NextResponse.json(
        { error: "Account not found." },
        { status: 404 },
      );
    }

    if (user.status === "suspended") {
      return NextResponse.json(
        { error: "Your account is suspended. Please contact support." },
        { status: 403 },
      );
    }

    const nextHash = hashUserPassword(password);
    const updated = await User.updateOne(
      { _id: user._id },
      { $set: { passwordHash: nextHash } },
    );

    if (updated.modifiedCount !== 1) {
      return NextResponse.json(
        { error: "Could not update password." },
        { status: 500 },
      );
    }

    record.usedAt = new Date();
    await record.save();
    await PasswordResetToken.deleteMany({
      userId: user._id,
      _id: { $ne: record._id },
    });

    return NextResponse.json({
      message: "Password updated. You can now sign in.",
    });
  } catch (err) {
    console.error("Reset password error:", err);
    return NextResponse.json(
      { error: "Failed to reset password." },
      { status: 500 },
    );
  }
}