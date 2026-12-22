import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import User from "@/models/User";
import {
  createUserSessionToken,
  getUserSessionCookieOptions,
  USER_SESSION_COOKIE_NAME,
  verifyUserPassword,
} from "@/lib/user-auth";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const email = String(body?.email ?? "").trim().toLowerCase();
    const password = String(body?.password ?? "");

    if (!email || !password) {
      return NextResponse.json(
        { error: "Email and password are required." },
        { status: 400 },
      );
    }

    await connectDB();

    const user = await User.findOne({ email }).select("+passwordHash");
    if (!user || !verifyUserPassword(password, user.passwordHash)) {
      return NextResponse.json(
        { error: "Invalid email or password." },
        { status: 401 },
      );
    }

    if (user.status === "suspended") {
      return NextResponse.json(
        { error: "Your account is suspended. Please contact support." },
        { status: 403 },
      );
    }

    user.lastLoginAt = new Date();
    await user.save();

    const token = createUserSessionToken(String(user._id));
    const res = NextResponse.json({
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
    });

    res.cookies.set(
      USER_SESSION_COOKIE_NAME,
      token,
      getUserSessionCookieOptions(),
    );
    
    return res;
  } catch (err) {
    console.error("Login error:", err);
    return NextResponse.json({ error: "Login failed." }, { status: 500 });
  }
}