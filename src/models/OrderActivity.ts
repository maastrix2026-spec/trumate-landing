import mongoose, { Schema, Document, models } from "mongoose";

export type OrderActivityAction =
  | "CREATED"
  | "STATUS_CHANGED"
  | "PAYMENT_CHANGED"
  | "TRACKING_UPDATED"
  | "NOTE_UPDATED";

export interface IOrderActivityDoc extends Document {
  orderId: mongoose.Types.ObjectId;
  orderNumber: string;
  action: OrderActivityAction;
  actorType: "customer" | "admin" | "system";
  actorId?: mongoose.Types.ObjectId;
  actorEmail?: string;
  from?: string;
  to?: string;
  note?: string;
  meta?: Record<string, unknown>;
  createdAt: Date;
}

const OrderActivitySchema = new Schema<IOrderActivityDoc>(
  {
    orderId: {
      type: Schema.Types.ObjectId,
      ref: "Order",
      required: true,
      index: true,
    },
    orderNumber: { type: String, required: true, index: true },
    action: {
      type: String,
      enum: [
        "CREATED",
        "STATUS_CHANGED",
        "PAYMENT_CHANGED",
        "TRACKING_UPDATED",
        "NOTE_UPDATED",
      ],
      required: true,
      index: true,
    },
    actorType: {
      type: String,
      enum: ["customer", "admin", "system"],
      default: "system",
    },
    actorId: { type: Schema.Types.ObjectId },
    actorEmail: { type: String, trim: true },
    from: { type: String, trim: true },
    to: { type: String, trim: true },
    note: { type: String, trim: true, maxlength: 500 },
    meta: { type: Schema.Types.Mixed },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

OrderActivitySchema.index({ orderId: 1, createdAt: -1 });
OrderActivitySchema.index({ createdAt: -1 });

export default models.OrderActivity ||
  mongoose.model<IOrderActivityDoc>("OrderActivity", OrderActivitySchema);