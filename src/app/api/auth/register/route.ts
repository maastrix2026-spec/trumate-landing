import { NextResponse } from "next/server";
import User from "@/models/User";
import connectDB from "@/lib/db";
import { hashPassword } from "@/lib/auth";
import {
  USER_SESSION_COOKIE_NAME,
  createUserSessionToken,
  getUserSessionCookieOptions,
} from "@/lib/user-auth";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const name = typeof body?.name === "string" ? body.name.trim() : "";
    const email =
      typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
    const phone = typeof body?.phone === "string" ? body.phone.trim() : "";
    const password = typeof body?.password === "string" ? body.password : "";

    if (!name || !email || !password) {
      return NextResponse.json(
        { error: "Name, email, and password are required." },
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

    const existing = await User.findOne({ email }).lean();
    if (existing) {
      return NextResponse.json(
        { error: "An account with this email already exists." },
        { status: 409 },
      );
    }

    const passwordHash = await hashPassword(password);
    const now = new Date();

    const user = await User.create({
      name,
      email,
      phone: phone || "",
      passwordHash,
      status: "active",
      emailVerified: false,
      addresses: [],
      lastLoginAt: now,
    });

    const token = createUserSessionToken(String(user._id));

    const res = NextResponse.json(
      {
        user: {
          id: String(user._id),
          name: user.name,
          email: user.email,
          phone: user.phone ?? "",
          profilePhotoUrl: user.profilePhotoUrl ?? "",
          status: user.status,
          emailVerified: user.emailVerified,
          addresses: user.addresses ?? [],
        },
      },
      { status: 201 },
    );

    res.cookies.set(
      USER_SESSION_COOKIE_NAME,
      token,
      getUserSessionCookieOptions(),
    );

    return res;
  } catch (err: unknown) {
    if (
      typeof err === "object" &&
      err !== null &&
      "code" in err &&
      (err as { code?: number }).code === 11000
    ) {
      return NextResponse.json(
        { error: "An account with this email already exists." },
        { status: 409 },
      );
    }

    console.error("Register error:", err);
    return NextResponse.json(
      { error: "Failed to create account." },
      { status: 500 },
    );
  }
}