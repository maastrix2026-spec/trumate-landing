import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import User from "@/models/User";
import { getSessionCustomer } from "@/lib/user-auth";

export async function GET() {
  const sessionUser = await getSessionCustomer();
  if (!sessionUser) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  return NextResponse.json({ addresses: sessionUser.addresses });
}

export async function POST(req: Request) {
  const sessionUser = await getSessionCustomer();
  if (!sessionUser) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const required = [
    "fullName",
    "phone",
    "addressLine1",
    "city",
    "state",
    "postalCode",
  ] as const;

  for (const field of required) {
    if (!String(body?.[field] ?? "").trim()) {
      return NextResponse.json(
        { error: `Missing required field: ${field}` },
        { status: 400 },
      );
    }
  }

  await connectDB();
  const user = await User.findById(sessionUser.id);
  if (!user) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }

  const makeDefault = Boolean(body.isDefault) || user.addresses.length === 0;
  if (makeDefault) {
    user.addresses.forEach((a) => {
      a.isDefault = false;
    });
  }

  user.addresses.push({
    label: body.label === "Work" || body.label === "Other" ? body.label : "Home",
    fullName: String(body.fullName).trim(),
    phone: String(body.phone).trim(),
    addressLine1: String(body.addressLine1).trim(),
    addressLine2: String(body.addressLine2 ?? "").trim(),
    landmark: String(body.landmark ?? "").trim(),
    city: String(body.city).trim(),
    state: String(body.state).trim(),
    postalCode: String(body.postalCode).trim(),
    country: String(body.country ?? "India").trim(),
    isDefault: makeDefault,
  });

  await user.save();
  return NextResponse.json({ addresses: user.addresses }, { status: 201 });
}