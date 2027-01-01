import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/lib/db";
import OrderActivity, { type OrderActivityAction } from "@/models/OrderActivity";
import { requirePermission } from "@/lib/auth";

const ALLOWED_ACTIONS = new Set<OrderActivityAction>([
  "CREATED",
  "STATUS_CHANGED",
  "PAYMENT_CHANGED",
  "TRACKING_UPDATED",
  "NOTE_UPDATED",
]);

const ALLOWED_ACTORS = new Set(["customer", "admin", "system"]);

export async function GET(req: NextRequest) {
  try {
    const auth = await requirePermission("orders:read");
    if (!auth.ok) {
      return NextResponse.json(
        { success: false, message: auth.error },
        { status: auth.status },
      );
    }

    await connectDB();

    const { searchParams } = new URL(req.url);
    const q = (searchParams.get("q") || "").trim();
    const action = (searchParams.get("action") || "all").trim();
    const actorType = (searchParams.get("actorType") || "all").trim();
    const rawLimit = Number(searchParams.get("limit") || "30");
    const limit = Number.isFinite(rawLimit)
      ? Math.min(Math.max(Math.floor(rawLimit), 1), 100)
      : 30;

    const filter: Record<string, unknown> = {};

    if (ALLOWED_ACTIONS.has(action as OrderActivityAction)) {
      filter.action = action;
    }

    if (ALLOWED_ACTORS.has(actorType)) {
      filter.actorType = actorType;
    }

    if (q) {
      const escaped = q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const regex = new RegExp(escaped, "i");
      filter.$or = [
        { orderNumber: regex },
        { actorEmail: regex },
        { to: regex },
        { note: regex },
      ];
    }

    const activities = await OrderActivity.find(filter)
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
    console.error("GET /api/admin/order/activity error:", err);
    return NextResponse.json(
      { success: false, message: "Failed to load order activities" },
      { status: 500 },
    );
  }
}