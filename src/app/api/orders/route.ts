import { after, NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import mongoose from "mongoose";
import connectDB from "@/lib/db";
import { getSessionCustomer } from "@/lib/user-auth";
import Order, { IOrderItem } from "@/models/Order";
import Product, { IProduct } from "@/models/Product";
import { sendOrderCreatedEmail } from "@/lib/mailer";
import { recordOrderActivity } from "@/lib/orderActivity";
import { buildOrderReceiptPdf } from "@/lib/receiptPdf";

type IncomingCartItem = {
  productId: string; // Supports "<productId>" or "<productId>:<variantId>"
  quantity: number;
};

function parseCartProductId(rawId: string): {
  productObjectId: string;
  variantId?: string;
} {
  const [productObjectId, variantId] = String(rawId || "").split(":");
  return { productObjectId, variantId: variantId || undefined };
}

function generateOrderNumber(): string {
  const year = new Date().getFullYear();
  const suffix = crypto.randomInt(100000, 999999);
  return `TRM-${year}-${suffix}`;
}

export async function GET() {
  try {
    const customer = await getSessionCustomer();
    if (!customer) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectDB();

    const orders = await Order.find({ user: customer.id })
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json({ orders });
  } catch (err) {
    console.error("GET /api/orders error:", err);
    return NextResponse.json(
      { error: "Failed to load orders." },
      { status: 500 },
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const customer = await getSessionCustomer();
    if (!customer) {
      return NextResponse.json(
        { error: "Please sign in to place an order." },
        { status: 401 },
      );
    }

    const body = await req.json().catch(() => null);
    const items: IncomingCartItem[] = Array.isArray(body?.items)
      ? body.items
      : [];
    const shippingAddress = body?.shippingAddress;
    const paymentMethod = body?.paymentMethod ?? "COD";
    const notes = typeof body?.notes === "string" ? body.notes.trim() : "";
    const gstin = typeof body?.gstin === "string" ? body.gstin.trim() : "";

    if (items.length === 0) {
      return NextResponse.json(
        { error: "Your cart is empty." },
        { status: 400 },
      );
    }

    console.log("Shipping Address", shippingAddress);

    if (
      !shippingAddress?.fullName ||
      !shippingAddress?.phone ||
      !shippingAddress?.line1 ||
      !shippingAddress?.city ||
      !shippingAddress?.state ||
      !shippingAddress?.postalCode
    ) {
      return NextResponse.json(
        { error: "Complete delivery address is required." },
        { status: 400 },
      );
    }

    await connectDB();

    const qtyByKey = new Map<string, number>();
    for (const entry of items) {
      const qty = Math.floor(Number(entry?.quantity ?? 0));
      if (!entry?.productId || !Number.isFinite(qty) || qty < 1) {
        return NextResponse.json(
          { error: "Invalid cart item quantity." },
          { status: 400 },
        );
      }
      qtyByKey.set(entry.productId, (qtyByKey.get(entry.productId) ?? 0) + qty);
    }

    const parsedEntries = Array.from(qtyByKey.entries()).map(
      ([compositeId, quantity]) => ({
        compositeId,
        quantity,
        ...parseCartProductId(compositeId),
      }),
    );

    const productIds = Array.from(
      new Set(parsedEntries.map((e) => e.productObjectId)),
    ).filter((id) => mongoose.Types.ObjectId.isValid(id));

    const products = await Product.find({
      _id: { $in: productIds },
      status: { $ne: "Draft" },
    }).lean<IProduct[]>();

    const productMap = new Map(products.map((p) => [String(p._id), p]));

    const orderItems: IOrderItem[] = [];
    const stockDeductions: {
      filter: Record<string, unknown>;
      update: Record<string, unknown>;
      label: string;
    }[] = [];

    for (const entry of parsedEntries) {
      const product = productMap.get(entry.productObjectId);
      if (!product) {
        return NextResponse.json(
          { error: "One or more items are no longer available." },
          { status: 400 },
        );
      }

      if (entry.variantId) {
        const variant = product.variants?.find(
          (v) => String(v._id) === entry.variantId,
        );
        if (!variant) {
          return NextResponse.json(
            { error: `Selected variant not found for ${product.name}.` },
            { status: 400 },
          );
        }
        if (variant.stock < entry.quantity) {
          return NextResponse.json(
            {
              error: `Insufficient stock for ${product.name} (${variant.label}).`,
            },
            { status: 409 },
          );
        }

        const unitPrice = variant.price;
        orderItems.push({
          product: product._id as mongoose.Types.ObjectId,
          variantId: variant._id,
          variantLabel: variant.label,
          sku: variant.sku || product.sku,
          name: product.name,
          slug: product.slug,
          image: variant.image || product.image,
          unitPrice,
          quantity: entry.quantity,
          lineTotal: unitPrice * entry.quantity,
        });

        stockDeductions.push({
          filter: {
            _id: product._id,
            variants: {
              $elemMatch: {
                _id: variant._id,
                stock: { $gte: entry.quantity },
              },
            },
          },
          update: {
            $inc: {
              "variants.$.stock": -entry.quantity,
              stock: -entry.quantity,
            },
          },
          label: `${product.name} (${variant.label})`,
        });
      } else {
        if (product.stock < entry.quantity) {
          return NextResponse.json(
            { error: `Insufficient stock for ${product.name}.` },
            { status: 409 },
          );
        }

        const unitPrice = product.price;
        orderItems.push({
          product: product._id as mongoose.Types.ObjectId,
          sku: product.sku,
          name: product.name,
          slug: product.slug,
          image: product.image,
          unitPrice,
          quantity: entry.quantity,
          lineTotal: unitPrice * entry.quantity,
        });

        stockDeductions.push({
          filter: {
            _id: product._id,
            stock: { $gte: entry.quantity },
          },
          update: {
            $inc: { stock: -entry.quantity },
          },
          label: product.name,
        });
      }
    }

    const appliedDeductions: typeof stockDeductions = [];
    for (const d of stockDeductions) {
      const updated = await Product.findOneAndUpdate(d.filter, d.update, {
        new: true,
      });
      if (!updated) {
        for (const prev of appliedDeductions) {
          const rollbackUpdate = prev.filter.variants
            ? {
                $inc: {
                  "variants.$.stock": Math.abs(
                    Number(
                      (prev.update as { $inc: { stock: number } }).$inc.stock,
                    ),
                  ),
                  stock: Math.abs(
                    Number(
                      (prev.update as { $inc: { stock: number } }).$inc.stock,
                    ),
                  ),
                },
              }
            : {
                $inc: {
                  stock: Math.abs(
                    Number(
                      (prev.update as { $inc: { stock: number } }).$inc.stock,
                    ),
                  ),
                },
              };
          await Product.updateOne(
            { _id: (prev.filter as { _id: unknown })._id },
            rollbackUpdate,
          ).catch(() => null);
        }
        return NextResponse.json(
          { error: `Stock changed while placing order for ${d.label}.` },
          { status: 409 },
        );
      }
      appliedDeductions.push(d);
    }

    const subtotal = orderItems.reduce((sum, item) => sum + item.lineTotal, 0);
    const shippingFee = subtotal >= 499 ? 0 : 79;
    const taxAmount = 0;
    const totalAmount = subtotal + shippingFee + taxAmount;

    const order = await Order.create({
      orderNumber: generateOrderNumber(),
      user: new mongoose.Types.ObjectId(customer.id),
      items: orderItems,
      shippingAddress: {
        label: shippingAddress.label || "Delivery",
        fullName: String(shippingAddress.fullName).trim(),
        phone: String(shippingAddress.phone).trim(),
        line1: String(shippingAddress.line1).trim(),
        line2: shippingAddress.line2
          ? String(shippingAddress.line2).trim()
          : "",
        city: String(shippingAddress.city).trim(),
        state: String(shippingAddress.state).trim(),
        postalCode: String(shippingAddress.postalCode).trim(),
        country: shippingAddress.country || "India",
      },
      subtotal,
      shippingFee,
      taxAmount,
      totalAmount,
      currency: "INR",
      paymentMethod,
      paymentStatus: "Pending",
      status: "Confirmed",
      notes: notes || undefined,
      gstin: gstin || undefined,
    });

    await recordOrderActivity({
      orderId: order._id,
      orderNumber: order.orderNumber,
      action: "CREATED",
      actorType: "customer",
      actorId: customer.id,
      actorEmail: customer.email,
      to: order.status,
      note: `Payment: ${order.paymentMethod} (${order.paymentStatus})`,
      meta: { totalAmount: order.totalAmount, itemCount: orderItems.length },
    });

    const emailPayload = {
      to: customer.email,
      customerName: customer.name,
      orderNumber: order.orderNumber,
      paymentMethod: order.paymentMethod,
      paymentStatus: order.paymentStatus,
      status: order.status,
      subtotal: order.subtotal,
      shippingFee: order.shippingFee,
      taxAmount: order.taxAmount,
      totalAmount: order.totalAmount,
      gstin: order.gstin,
      notes: order.notes,
      items: orderItems.map((item) => ({
        name: item.name,
        variantLabel: item.variantLabel,
        sku: item.sku,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        lineTotal: item.lineTotal,
      })),
      shippingAddress: order.shippingAddress,
    };

    const dispatchOrderEmail = async () => {
      try {
        let attachments:
          | { filename: string; content: Buffer; contentType: string }[]
          | undefined;

        try {
          const pdfBuffer = await buildOrderReceiptPdf({
            orderNumber: order.orderNumber,
            createdAt: order.createdAt ?? new Date(),
            status: order.status,
            paymentMethod: order.paymentMethod,
            paymentStatus: order.paymentStatus,
            currency: order.currency,
            gstin: order.gstin,
            notes: order.notes,
            customerEmail: customer.email,
            shippingAddress: order.shippingAddress,
            items: orderItems.map((item) => ({
              sku: item.sku,
              name: item.name,
              variantLabel: item.variantLabel,
              quantity: item.quantity,
              unitPrice: item.unitPrice,
              lineTotal: item.lineTotal,
            })),
            subtotal: order.subtotal,
            shippingFee: order.shippingFee,
            taxAmount: order.taxAmount,
            totalAmount: order.totalAmount,
          });

          attachments = [
            {
              filename: `Receipt-${order.orderNumber}.pdf`,
              content: pdfBuffer,
              contentType: "application/pdf",
            },
          ];
        } catch (pdfErr) {
          console.error(
            `Order receipt PDF generation failed for ${order.orderNumber}:`,
            pdfErr,
          );
        }

        await sendOrderCreatedEmail({
          ...emailPayload,
          ...(attachments ? { attachments } : {}),
        });
      } catch (mailErr) {
        console.error(
          `Order confirmation email failed for ${order.orderNumber}:`,
          mailErr,
        );
      }
    };

    if (typeof after === "function") {
      after(dispatchOrderEmail);
    } else {
      void dispatchOrderEmail();
    }

    return NextResponse.json(
      {
        orderId: order._id,
        orderNumber: order.orderNumber,
        order,
      },
      { status: 201 },
    );
  } catch (err) {
    console.error("POST /api/orders error:", err);
    return NextResponse.json(
      { error: "Failed to place order." },
      { status: 500 },
    );
  }
}
