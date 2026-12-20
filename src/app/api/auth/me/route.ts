import { NextResponse } from "next/server";
import { getSessionCustomer } from "@/lib/user-auth";

export async function GET() {
  const user = await getSessionCustomer();
  if (!user) {
    return NextResponse.json({ user: null }, { status: 200 });
  }
  return NextResponse.json({ user }, { status: 200 });
}