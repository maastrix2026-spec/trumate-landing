import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import connectDB from "@/lib/db";
import OrderActivity from "@/models/OrderActivity";
import { requirePermission } from "@/lib/auth";

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const auth = await requirePermission("orders:read");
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

    await connectDB();

    const { searchParams } = new URL(req.url);
    const rawLimit = Number(searchParams.get("limit") || "50");
    const limit = Number.isFinite(rawLimit)
      ? Math.min(Math.max(Math.floor(rawLimit), 1), 200)
      : 50;

    const activities = await OrderActivity.find({
      orderId: new mongoose.Types.ObjectId(id),
    })
      .sort({ createdAt: -1 })
      .limit(limit)
      .lean();

    return NextResponse.json({
      success: true,
      activities: activities.map((a) => ({
        id: String(a._id),
        orderId: String(a.orderId),
        orderNumber: a.orderNumber,
        action: a.action,
        actorType: a.actorType,
        actorId: a.actorId ? String(a.actorId) : null,
        actorEmail: a.actorEmail ?? "",
        from: a.from ?? "",
        to: a.to ?? "",
        note: a.note ?? "",
        meta: a.meta ?? null,
        createdAt: a.createdAt,
      })),
    });
  } catch (err) {
    console.error("GET /api/admin/order/[id]/activity error:", err);
    return NextResponse.json(
      { success: false, message: "Failed to load order activity timeline" },
      { status: 500 },
    );
  }
}