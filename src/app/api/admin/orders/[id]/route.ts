import { after, NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import connectDB from "@/lib/db";
import Order from "@/models/Order";
import { requirePermission } from "@/lib/auth";
import { sendOrderStatusUpdatedEmail } from "@/lib/mailer";
import { recordOrderActivity } from "@/lib/orderActivity";
import { buildOrderReceiptPdf } from "@/lib/receiptPdf";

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

    const existing = await Order.findById(id)
      .select("orderNumber status paymentStatus tracking")
      .lean();

    if (!existing) {
      return NextResponse.json(
        { success: false, message: "Order not found" },
        { status: 404 },
      );
    }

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

    const populatedUser =
      updated.user && typeof updated.user === "object"
        ? (updated.user as { name?: string; email?: string })
        : null;

    const statusChanged = existing.status !== updated.status;
    const paymentChanged = existing.paymentStatus !== updated.paymentStatus;
    const trackingChanged =
      Boolean(setFields["tracking.carrier"]) ||
      Boolean(setFields["tracking.trackingCode"]) ||
      (existing.tracking?.carrier ?? "") !==
        (updated.tracking?.carrier ?? "") ||
      (existing.tracking?.trackingCode ?? "") !==
        (updated.tracking?.trackingCode ?? "");

    const actor = (auth as { user?: { id?: string; email?: string } }).user;

    const prevCarrier = existing.tracking?.carrier ?? "";
    const prevCode = existing.tracking?.trackingCode ?? "";
    const nextCarrier = updated.tracking?.carrier ?? "";
    const nextCode = updated.tracking?.trackingCode ?? "";

    const trackingActuallyChanged =
      prevCarrier !== nextCarrier || prevCode !== nextCode;

    const activityTasks: Promise<void>[] = [];

    if (statusChanged) {
      activityTasks.push(
        recordOrderActivity({
          orderId: updated._id,
          orderNumber: updated.orderNumber,
          action: "STATUS_CHANGED",
          actorType: "admin",
          actorId: actor?.id,
          actorEmail: actor?.email,
          from: existing.status,
          to: updated.status,
        }),
      );
    }

    if (paymentChanged) {
      activityTasks.push(
        recordOrderActivity({
          orderId: updated._id,
          orderNumber: updated.orderNumber,
          action: "PAYMENT_CHANGED",
          actorType: "admin",
          actorId: actor?.id,
          actorEmail: actor?.email,
          from: existing.paymentStatus,
          to: updated.paymentStatus,
        }),
      );
    }

    if (trackingActuallyChanged) {
      const prevLabel = [prevCarrier, prevCode].filter(Boolean).join(" · ");
      const nextLabel = [nextCarrier, nextCode].filter(Boolean).join(" · ");
      activityTasks.push(
        recordOrderActivity({
          orderId: updated._id,
          orderNumber: updated.orderNumber,
          action: "TRACKING_UPDATED",
          actorType: "admin",
          actorId: actor?.id,
          actorEmail: actor?.email,
          from: prevLabel || undefined,
          to: nextLabel || "Cleared",
        }),
      );
    }

    const dispatchSideEffects = async () => {
      if (activityTasks.length > 0) {
        await Promise.allSettled(activityTasks);
      }

      if (
        populatedUser?.email &&
        (statusChanged || paymentChanged || trackingActuallyChanged)
      ) {
        try {
          let attachments:
            | { filename: string; content: Buffer; contentType: string }[]
            | undefined;

          try {
            const pdfBuffer = await buildOrderReceiptPdf({
              orderNumber: updated.orderNumber,
              createdAt: updated.createdAt ?? new Date(),
              status: updated.status,
              paymentMethod: updated.paymentMethod,
              paymentStatus: updated.paymentStatus,
              currency: updated.currency,
              gstin: updated.gstin,
              notes: updated.notes,
              customerEmail: populatedUser.email,
              shippingAddress: updated.shippingAddress,
              tracking: updated.tracking,
              items: updated.items ?? [],
              subtotal: updated.subtotal,
              shippingFee: updated.shippingFee,
              taxAmount: updated.taxAmount,
              totalAmount: updated.totalAmount,
            });

            attachments = [
              {
                filename: `Receipt-${updated.orderNumber}.pdf`,
                content: pdfBuffer,
                contentType: "application/pdf",
              },
            ];
          } catch (pdfErr) {
            console.error(
              `Order receipt PDF generation failed for ${updated.orderNumber}:`,
              pdfErr,
            );
          }

          await sendOrderStatusUpdatedEmail({
            to: populatedUser.email,
            customerName: populatedUser.name,
            orderNumber: updated.orderNumber,
            previousStatus: existing.status,
            status: updated.status,
            previousPaymentStatus: existing.paymentStatus,
            paymentStatus: updated.paymentStatus,
            totalAmount: updated.totalAmount,
            tracking: updated.tracking,
            ...(attachments ? { attachments } : {}),
          });
        } catch (mailErr) {
          console.error(
            `Order status email failed for ${updated.orderNumber}:`,
            mailErr,
          );
        }
      }
    };

    if (activityTasks.length > 0 || populatedUser?.email) {
      if (typeof after === "function") {
        after(dispatchSideEffects);
      } else {
        void dispatchSideEffects();
      }
    }

    if (
      populatedUser?.email &&
      (statusChanged || paymentChanged || trackingChanged)
    ) {
      const emailPayload = {
        to: populatedUser.email,
        customerName: populatedUser.name,
        orderNumber: updated.orderNumber,
        previousStatus: existing.status,
        status: updated.status,
        previousPaymentStatus: existing.paymentStatus,
        paymentStatus: updated.paymentStatus,
        totalAmount: updated.totalAmount,
        tracking: updated.tracking,
      };

      const dispatchStatusEmail = async () => {
        try {
          await sendOrderStatusUpdatedEmail(emailPayload);
        } catch (mailErr) {
          console.error(
            `Order status email failed for ${updated.orderNumber}:`,
            mailErr,
          );
        }
      };

      if (typeof after === "function") {
        after(dispatchStatusEmail);
      } else {
        void dispatchStatusEmail();
      }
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
