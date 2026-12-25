import mongoose from "mongoose";
import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import User from "@/models/User";
import { getSessionCustomer } from "@/lib/user-auth";

export async function PATCH(
  req: Request,
  context: { params: Promise<{ addressId: string }> },
) {
  const sessionUser = await getSessionCustomer();
  if (!sessionUser) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { addressId } = await context.params;
  if (!mongoose.Types.ObjectId.isValid(addressId)) {
    return NextResponse.json({ error: "Invalid address ID" }, { status: 400 });
  }

  const body = await req.json();

  await connectDB();
  const user = await User.findById(sessionUser.id);
  if (!user) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }

  const addr = user.addresses.find((a) => String(a._id) === addressId);
  if (!addr) {
    return NextResponse.json({ error: "Address not found" }, { status: 404 });
  }

  if (body.isDefault) {
    user.addresses.forEach((a) => {
      a.isDefault = false;
    });
    addr.isDefault = true;
  }

  for (const key of [
    "label",
    "fullName",
    "phone",
    "addressLine1",
    "addressLine2",
    "landmark",
    "city",
    "state",
    "postalCode",
    "country",
  ] as const) {
    if (typeof body[key] === "string") {
      addr[key] = body[key].trim() as never;
    }
  }

  await user.save();
  return NextResponse.json({ addresses: user.addresses });
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ addressId: string }> },
) {
  const sessionUser = await getSessionCustomer();
  if (!sessionUser) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { addressId } = await context.params;
  if (!mongoose.Types.ObjectId.isValid(addressId)) {
    return NextResponse.json({ error: "Invalid address ID" }, { status: 400 });
  }

  await connectDB();
  const user = await User.findById(sessionUser.id);
  if (!user) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }

  const idx = user.addresses.findIndex((a) => String(a._id) === addressId);
  if (idx === -1) {
    return NextResponse.json({ error: "Address not found" }, { status: 404 });
  }

  const wasDefault = user.addresses[idx].isDefault;
  user.addresses.splice(idx, 1);

  if (wasDefault && user.addresses.length > 0) {
    user.addresses[0].isDefault = true;
  }

  await user.save();
  return NextResponse.json({ addresses: user.addresses });
}
