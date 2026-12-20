import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import connectDB from "@/lib/db";
import Order from "@/models/Order";
import { requirePermission } from "@/lib/auth";

const ALLOWED_STATUSES = new Set([
  "Pending",
  "Confirmed",
  "Packed",
  "Shipped",
  "Out for Delivery",
  "Delivered",
  "Cancelled",
]);

const ALLOWED_PAYMENT_STATUSES = new Set([
  "Pending",
  "Paid",
  "Failed",
  "Refunded",
]);

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const auth = await requirePermission("orders:manage");
    if (!auth.ok) {
      return NextResponse.json(
        { success: false, message: auth.error },
        { status: auth.status },
      );
    }

    const { id } = await context.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { success: false, message: "Invalid order ID" },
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

    const setFields: Record<string, unknown> = {};

    if (typeof body.status === "string") {
      if (!ALLOWED_STATUSES.has(body.status)) {
        return NextResponse.json(
          { success: false, message: "Invalid order status" },
          { status: 400 },
        );
      }
      setFields.status = body.status;
    }

    if (typeof body.paymentStatus === "string") {
      if (!ALLOWED_PAYMENT_STATUSES.has(body.paymentStatus)) {
        return NextResponse.json(
          { success: false, message: "Invalid payment status" },
          { status: 400 },
        );
      }
      setFields.paymentStatus = body.paymentStatus;
    }

    if (body.tracking && typeof body.tracking === "object") {
      const carrier =
        typeof body.tracking.carrier === "string"
          ? body.tracking.carrier.trim()
          : undefined;
      const trackingCode =
        typeof body.tracking.trackingCode === "string"
          ? body.tracking.trackingCode.trim()
          : undefined;

      if (carrier !== undefined) setFields["tracking.carrier"] = carrier;
      if (trackingCode !== undefined)
        setFields["tracking.trackingCode"] = trackingCode;
      setFields["tracking.updatedAt"] = new Date();
    }

    if (Object.keys(setFields).length === 0) {
      return NextResponse.json(
        { success: false, message: "No valid fields to update" },
        { status: 400 },
      );
    }

    await connectDB();

    const updated = await Order.findByIdAndUpdate(
      id,
      { $set: setFields },
      { new: true, runValidators: true },
    )
      .populate("user", "name email phone status")
      .lean();

    if (!updated) {
      return NextResponse.json(
        { success: false, message: "Order not found" },
        { status: 404 },
      );
    }

    return NextResponse.json({
      success: true,
      order: {
        id: String(updated._id),
        orderNumber: updated.orderNumber,
        status: updated.status,
        paymentStatus: updated.paymentStatus,
        tracking: updated.tracking ?? {},
        updatedAt: updated.updatedAt,
      },
    });
  } catch (err) {
    console.error("PATCH /api/admin/orders/[id] error:", err);
    return NextResponse.json(
      { success: false, message: "Failed to update order" },
      { status: 500 },
    );
  }
}