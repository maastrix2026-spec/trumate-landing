import crypto from "crypto";
import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import User from "@/models/User";
import PasswordResetToken from "@/models/PasswordResetToken";
import { sendPasswordResetEmail } from "@/lib/mailer";

const GENERIC_OK = {
  message:
    "If an account exists with that email, a password reset link has been sent.",
};

function hashToken(rawToken: string): string {
  return crypto.createHash("sha256").update(rawToken).digest("hex");
}

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => ({}));
    const email = String(body?.email ?? "")
      .trim()
      .toLowerCase();

    if (!email) {
      return NextResponse.json(
        { error: "Email is required." },
        { status: 400 },
      );
    }

    await connectDB();

    const user = await User.findOne({ email }).select("_id name email status");
    if (!user || user.status === "suspended") {
      return NextResponse.json(GENERIC_OK);
    }

    // Replace any prior unused reset tokens for this user
    await PasswordResetToken.deleteMany({
      userId: user._id,
      usedAt: null,
    });

    const rawToken = crypto.randomBytes(32).toString("hex");
    const tokenHash = hashToken(rawToken);
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000);

    await PasswordResetToken.create({
      userId: user._id,
      email: user.email,
      tokenHash,
      expiresAt,
    });

    const origin =
      process.env.NEXT_PUBLIC_SITE_URL ||
      new URL(req.url).origin ||
      "https://trumategroup.com";
    const resetUrl = `${origin}/reset-password?token=${rawToken}`;

    await sendPasswordResetEmail({
      to: user.email,
      name: user.name,
      resetUrl,
    });

    return NextResponse.json(GENERIC_OK);
  } catch (err) {
    console.error("Forgot password error:", err);
    return NextResponse.json(
      { error: "Unable to process password reset request." },
      { status: 500 },
    );
  }
}
