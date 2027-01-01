// src/app/api/admin/order/analytics/route.ts
import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/lib/db";
import Order from "@/models/Order";
import { requirePermission } from "@/lib/auth";

export async function GET(req: NextRequest) {
  try {
    const auth = await requirePermission("orders:read");
    if (!auth.ok) {
      return NextResponse.json(
        { success: false, message: auth.error },
        { status: auth.status }
      );
    }

    await connectDB();

    const { searchParams } = new URL(req.url);
    const daysParam = Number(searchParams.get("days") || "30");
    const days = [7, 30, 90, 365].includes(daysParam) ? daysParam : 30;
    const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000);

    const [revenueSeries, topItems, statusBreakdown, paymentBreakdown] =
      await Promise.all([
        Order.aggregate([
          { $match: { createdAt: { $gte: since } } },
          {
            $group: {
              _id: {
                $dateToString: { format: "%Y-%m-%d", date: "$createdAt" },
              },
              orders: { $sum: 1 },
              grossRevenue: {
                $sum: {
                  $cond: [{ $ne: ["$status", "Cancelled"] }, "$totalAmount", 0],
                },
              },
              paidRevenue: {
                $sum: {
                  $cond: [{ $eq: ["$paymentStatus", "Paid"] }, "$totalAmount", 0],
                },
              },
            },
          },
          { $sort: { _id: 1 } },
          {
            $project: {
              _id: 0,
              date: "$_id",
              orders: 1,
              grossRevenue: 1,
              paidRevenue: 1,
            },
          },
        ]),

        Order.aggregate([
          { $match: { status: { $ne: "Cancelled" }, createdAt: { $gte: since } } },
          { $unwind: "$items" },
          {
            $group: {
              _id: {
                product: "$items.product",
                sku: "$items.sku",
                name: "$items.name",
                variantLabel: "$items.variantLabel",
                image: "$items.image",
              },
              unitsSold: { $sum: "$items.quantity" },
              revenue: { $sum: "$items.lineTotal" },
              orderCount: { $sum: 1 },
            },
          },
          { $sort: { unitsSold: -1 } },
          { $limit: 8 },
          {
            $project: {
              _id: 0,
              productId: "$_id.product",
              sku: "$_id.sku",
              name: "$_id.name",
              variantLabel: "$_id.variantLabel",
              image: "$_id.image",
              unitsSold: 1,
              revenue: 1,
              orderCount: 1,
            },
          },
        ]),

        Order.aggregate([
          { $group: { _id: "$status", count: { $sum: 1 } } },
          { $project: { _id: 0, status: "$_id", count: 1 } },
        ]),

        Order.aggregate([
          { $group: { _id: "$paymentMethod", count: { $sum: 1 }, amount: { $sum: "$totalAmount" } } },
          { $project: { _id: 0, method: "$_id", count: 1, amount: 1 } },
        ]),
      ]);

    return NextResponse.json({
      success: true,
      rangeDays: days,
      revenueSeries,
      topItems,
      statusBreakdown,
      paymentBreakdown,
    });
  } catch (err) {
    console.error("GET /api/admin/order/analytics error:", err);
    return NextResponse.json(
      { success: false, message: "Failed to load order analytics" },
      { status: 500 }
    );
  }
}