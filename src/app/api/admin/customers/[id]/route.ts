import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import connectDB from "@/lib/db";
import User from "@/models/User";
import Order from "@/models/Order";
import { requirePermission } from "@/lib/auth";

const ALLOWED_STATUSES = new Set([
  "active",
  "suspended",
  "pending_verification",
]);

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const auth = await requirePermission("users:read");
    if (!auth.ok) {
      return NextResponse.json(
        { success: false, message: auth.error },
        { status: auth.status },
      );
    }

    const { id } = await context.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { success: false, message: "Invalid customer ID" },
        { status: 400 },
      );
    }

    await connectDB();

    const user = await User.findById(id).select("-passwordHash").lean();
    if (!user) {
      return NextResponse.json(
        { success: false, message: "Customer not found" },
        { status: 404 },
      );
    }

    const recentOrders = await Order.find({ user: user._id })
      .select("orderNumber totalAmount status paymentMethod createdAt items")
      .sort({ createdAt: -1 })
      .limit(10)
      .lean();

    return NextResponse.json({
      success: true,
      customer: {
        id: String(user._id),
        name: user.name,
        email: user.email,
        phone: user.phone ?? "",
        profilePhotoUrl: user.profilePhotoUrl ?? "",
        status: user.status,
        emailVerified: Boolean(user.emailVerified),
        addresses: user.addresses ?? [],
        lastLoginAt: user.lastLoginAt ?? null,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
      },
      recentOrders,
    });
  } catch (err) {
    console.error("GET /api/admin/customers/[id] error:", err);
    return NextResponse.json(
      { success: false, message: "Failed to load customer" },
      { status: 500 },
    );
  }
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const auth = await requirePermission("users:manage");
    if (!auth.ok) {
      return NextResponse.json(
        { success: false, message: auth.error },
        { status: auth.status },
      );
    }

    const { id } = await context.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { success: false, message: "Invalid customer ID" },
        { status: 400 },
      );
    }

    const body = await req.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return NextResponse.json(
        { success: false, message: "Invalid request payload" },
        { status: 400 },
      );
    }

    const updates: Record<string, unknown> = {};

    if (typeof body.name === "string") {
      const trimmed = body.name.trim();
      if (!trimmed) {
        return NextResponse.json(
          { success: false, message: "Name cannot be empty" },
          { status: 400 },
        );
      }
      updates.name = trimmed;
    }

    if (typeof body.phone === "string") {
      updates.phone = body.phone.trim();
    }

    if (typeof body.emailVerified === "boolean") {
      updates.emailVerified = body.emailVerified;
    }

    if (typeof body.status === "string") {
      if (!ALLOWED_STATUSES.has(body.status)) {
        return NextResponse.json(
          { success: false, message: "Invalid status value" },
          { status: 400 },
        );
      }
      updates.status = body.status;
    }

    if (Object.keys(updates).length === 0) {
      return NextResponse.json(
        { success: false, message: "No valid fields to update" },
        { status: 400 },
      );
    }

    await connectDB();

    const updated = await User.findByIdAndUpdate(
      id,
      { $set: updates },
      { new: true, runValidators: true },
    )
      .select("-passwordHash")
      .lean();

    if (!updated) {
      return NextResponse.json(
        { success: false, message: "Customer not found" },
        { status: 404 },
      );
    }

    return NextResponse.json({
      success: true,
      customer: {
        id: String(updated._id),
        name: updated.name,
        email: updated.email,
        phone: updated.phone ?? "",
        profilePhotoUrl: updated.profilePhotoUrl ?? "",
        status: updated.status,
        emailVerified: Boolean(updated.emailVerified),
        addresses: updated.addresses ?? [],
        lastLoginAt: updated.lastLoginAt ?? null,
        createdAt: updated.createdAt,
        updatedAt: updated.updatedAt,
      },
    });
  } catch (err) {
    console.error("PATCH /api/admin/customers/[id] error:", err);
    return NextResponse.json(
      { success: false, message: "Failed to update customer" },
      { status: 500 },
    );
  }
}