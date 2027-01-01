import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/lib/db";
import "@/models/User";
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
    const status = (searchParams.get("status") || "all").trim();
    const paymentStatus = (searchParams.get("paymentStatus") || "all").trim();

    const filter: Record<string, unknown> = {};

    if (ALLOWED_STATUSES.has(status)) {
      filter.status = status;
    }

    if (ALLOWED_PAYMENT_STATUSES.has(paymentStatus)) {
      filter.paymentStatus = paymentStatus;
    }

    if (q) {
      const escaped = q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const regex = new RegExp(escaped, "i");
      filter.$or = [
        { orderNumber: regex },
        { "shippingAddress.fullName": regex },
        { "shippingAddress.phone": regex },
        { "shippingAddress.city": regex },
        { "tracking.trackingCode": regex },
        { gstin: regex },
      ];
    }

    const orders = await Order.find(filter)
      .populate("user", "name email phone status")
      .sort({ createdAt: -1 })
      .lean();

    const summaryAgg = await Order.aggregate<{
      totalOrders: number;
      grossRevenue: number;
      activeShipments: number;
      pendingPayment: number;
    }>([
      {
        $group: {
          _id: null,
          totalOrders: { $sum: 1 },
          grossRevenue: {
            $sum: {
              $cond: [{ $ne: ["$status", "Cancelled"] }, "$totalAmount", 0],
            },
          },
          activeShipments: {
            $sum: {
              $cond: [
                {
                  $in: [
                    "$status",
                    ["Confirmed", "Packed", "Shipped", "Out for Delivery"],
                  ],
                },
                1,
                0,
              ],
            },
          },
          pendingPayment: {
            $sum: {
              $cond: [
                {
                  $and: [
                    { $eq: ["$paymentStatus", "Pending"] },
                    { $ne: ["$status", "Cancelled"] },
                  ],
                },
                1,
                0,
              ],
            },
          },
        },
      },
    ]);

    const summary = summaryAgg[0] ?? {
      totalOrders: 0,
      grossRevenue: 0,
      activeShipments: 0,
      pendingPayment: 0,
    };

    return NextResponse.json({
      success: true,
      summary,
      orders: orders.map((o) => {
        const populatedUser =
          o.user && typeof o.user === "object" && "email" in o.user
            ? (o.user as {
                _id: unknown;
                name?: string;
                email?: string;
                phone?: string;
                status?: string;
              })
            : null;

        return {
          id: String(o._id),
          orderNumber: o.orderNumber,
          user: populatedUser
            ? {
                id: String(populatedUser._id),
                name: populatedUser.name ?? "",
                email: populatedUser.email ?? "",
                phone: populatedUser.phone ?? "",
                status: populatedUser.status ?? "active",
              }
            : { id: String(o.user), name: "", email: "", phone: "" },
          items: o.items ?? [],
          shippingAddress: o.shippingAddress,
          subtotal: o.subtotal,
          shippingFee: o.shippingFee,
          taxAmount: o.taxAmount,
          totalAmount: o.totalAmount,
          currency: o.currency ?? "INR",
          paymentMethod: o.paymentMethod,
          paymentStatus: o.paymentStatus,
          status: o.status,
          notes: o.notes ?? "",
          gstin: o.gstin ?? "",
          tracking: {
            carrier: o.tracking?.carrier ?? "",
            trackingCode: o.tracking?.trackingCode ?? "",
            updatedAt: o.tracking?.updatedAt ?? null,
          },
          createdAt: o.createdAt,
          updatedAt: o.updatedAt,
        };
      }),
    });
  } catch (err) {
    console.error("GET /api/admin/orders error:", err);
    return NextResponse.json(
      { success: false, message: "Failed to load orders" },
      { status: 500 },
    );
  }
}

