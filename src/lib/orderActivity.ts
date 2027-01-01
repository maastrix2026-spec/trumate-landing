import mongoose from "mongoose";
import OrderActivity, { type OrderActivityAction } from "@/models/OrderActivity";

interface RecordActivityInput {
  orderId: mongoose.Types.ObjectId | string;
  orderNumber: string;
  action: OrderActivityAction;
  actorType: "customer" | "admin" | "system";
  actorId?: mongoose.Types.ObjectId | string;
  actorEmail?: string;
  from?: string;
  to?: string;
  note?: string;
  meta?: Record<string, unknown>;
}

export async function recordOrderActivity(input: RecordActivityInput) {
  try {
    await OrderActivity.create({
      orderId: new mongoose.Types.ObjectId(String(input.orderId)),
      orderNumber: input.orderNumber,
      action: input.action,
      actorType: input.actorType,
      actorId: input.actorId
        ? new mongoose.Types.ObjectId(String(input.actorId))
        : undefined,
      actorEmail: input.actorEmail,
      from: input.from,
      to: input.to,
      note: input.note,
      meta: input.meta,
    });
  } catch (err) {
    console.error(`OrderActivity write failed (${input.orderNumber}):`, err);
  }
}