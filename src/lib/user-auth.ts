import crypto from "crypto";
import { cookies } from "next/headers";
import connectDB from "./db";
import User, { type IAddress, type UserStatus } from "@/models/User";

export const USER_SESSION_COOKIE_NAME = "trumate_user_session";
const USER_SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days

function getSecret(): string {
  const secret = process.env.AUTH_SECRET;
  if (!secret) {
    throw new Error("AUTH_SECRET environment variable is not set");
  }
  return secret;
}

/* ---------- Password Hashing (Node built-in crypto.scrypt) ---------- */

export function hashUserPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

export function verifyUserPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(":");
  if (parts.length !== 2) return false;
  const [salt, keyHex] = parts;
  if (!salt || !keyHex) return false;

  const keyBuf = Buffer.from(keyHex, "hex");
  const derivedBuf = crypto.scryptSync(password, salt, 64);
  if (keyBuf.length !== derivedBuf.length) return false;

  return crypto.timingSafeEqual(keyBuf, derivedBuf);
}

/* ---------- Signed Customer Session Token ---------- */

interface UserSessionPayload {
  userId: string;
  scope: "customer";
  exp: number;
}

export function createUserSessionToken(userId: string): string {
  const payload: UserSessionPayload = {
    userId,
    scope: "customer",
    exp: Math.floor(Date.now() / 1000) + USER_SESSION_TTL_SECONDS,
  };
  const encodedPayload = Buffer.from(JSON.stringify(payload)).toString(
    "base64url",
  );
  const signature = crypto
    .createHmac("sha256", getSecret())
    .update(encodedPayload)
    .digest("base64url");

  return `${encodedPayload}.${signature}`;
}

export function verifyUserSessionToken(
  token: string | undefined,
): UserSessionPayload | null {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [encodedPayload, signature] = parts;
  if (!encodedPayload || !signature) return null;

  const expectedSig = crypto
    .createHmac("sha256", getSecret())
    .update(encodedPayload)
    .digest("base64url");

  const sigBuf = Buffer.from(signature);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length) return null;
  if (!crypto.timingSafeEqual(sigBuf, expectedBuf)) return null;

  try {
    const parsed = JSON.parse(
      Buffer.from(encodedPayload, "base64url").toString("utf8"),
    ) as UserSessionPayload;

    if (parsed.scope !== "customer" || !parsed.userId) return null;
    if (typeof parsed.exp !== "number") return null;
    if (parsed.exp < Math.floor(Date.now() / 1000)) return null;

    return parsed;
  } catch {
    return null;
  }
}

export function getUserSessionCookieOptions() {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: USER_SESSION_TTL_SECONDS,
  };
}

/* ---------- Current Authenticated Customer ---------- */

export interface CurrentCustomerUser {
  id: string;
  name: string;
  email: string;
  phone: string;
  profilePhotoUrl: string;
  status: UserStatus;
  emailVerified: boolean;
  addresses: IAddress[];
}

export async function getSessionCustomer(): Promise<CurrentCustomerUser | null> {
  const cookieStore = await cookies();
  const rawToken = cookieStore.get(USER_SESSION_COOKIE_NAME)?.value;
  const session = verifyUserSessionToken(rawToken);
  if (!session) return null;

  await connectDB();
  const user = await User.findById(session.userId).lean();
  if (!user || user.status === "suspended") return null;

  return {
    id: String(user._id),
    name: user.name,
    email: user.email,
    phone: user.phone ?? "",
    profilePhotoUrl: user.profilePhotoUrl ?? "",
    status: user.status,
    emailVerified: Boolean(user.emailVerified),
    addresses: (user.addresses ?? []).map((addr) => ({
      ...addr,
      _id: addr._id ? String(addr._id) : undefined,
    })) as unknown as IAddress[],
  };
}