import { NextResponse } from "next/server";
import { getUserSessionCookieOptions, USER_SESSION_COOKIE_NAME } from "@/lib/user-auth";

export async function POST() {
  const res = NextResponse.json({ ok: true });
  res.cookies.set(USER_SESSION_COOKIE_NAME, "", {
    ...getUserSessionCookieOptions(),
    maxAge: 0,
  });
  return res;
}