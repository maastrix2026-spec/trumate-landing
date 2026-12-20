import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import connectDB from "@/lib/db";
import User from "@/models/User";
import Order from "@/models/Order";
import { requirePermission } from "@/lib/auth";

export async function GET(req: NextRequest) {
  try {
    const auth = await requirePermission("users:read");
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

    const filter: Record<string, unknown> = {};
    if (
      status === "active" ||
      status === "suspended" ||
      status === "pending_verification"
    ) {
      filter.status = status;
    }

    if (q) {
      const escaped = q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const regex = new RegExp(escaped, "i");
      filter.$or = [{ name: regex }, { email: regex }, { phone: regex }];
    }

    const users = await User.find(filter)
      .select("-passwordHash")
      .sort({ createdAt: -1 })
      .lean();

    const userIds = users.map((u) => u._id as mongoose.Types.ObjectId);

    const orderStats =
      userIds.length > 0
        ? await Order.aggregate<{
            _id: mongoose.Types.ObjectId;
            orderCount: number;
            totalSpent: number;
            lastOrderAt: Date;
          }>([
            {
              $match: {
                user: { $in: userIds },
                status: { $ne: "Cancelled" },
              },
            },
            {
              $group: {
                _id: "$user",
                orderCount: { $sum: 1 },
                totalSpent: { $sum: "$totalAmount" },
                lastOrderAt: { $max: "$createdAt" },
              },
            },
          ])
        : [];

    const statsMap = new Map(orderStats.map((s) => [String(s._id), s]));

    return NextResponse.json({
      success: true,
      customers: users.map((u) => {
        const stat = statsMap.get(String(u._id));
        return {
          id: String(u._id),
          name: u.name,
          email: u.email,
          phone: u.phone ?? "",
          profilePhotoUrl: u.profilePhotoUrl ?? "",
          status: u.status,
          emailVerified: Boolean(u.emailVerified),
          addresses: (u.addresses ?? []).map((addr) => ({
            ...addr,
            _id: addr._id ? String(addr._id) : undefined,
          })),
          orderCount: stat?.orderCount ?? 0,
          totalSpent: stat?.totalSpent ?? 0,
          lastOrderAt: stat?.lastOrderAt ?? null,
          lastLoginAt: u.lastLoginAt ?? null,
          createdAt: u.createdAt,
          updatedAt: u.updatedAt,
        };
      }),
    });
  } catch (err) {
    console.error("GET /api/admin/customers error:", err);
    return NextResponse.json(
      { success: false, message: "Failed to load customers" },
      { status: 500 },
    );
  }
}