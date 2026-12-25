/* eslint-disable react-hooks/set-state-in-effect */
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  Copy,
  FileText,
  HeadphonesIcon,
  Loader2,
  Mail,
  MapPin,
  Package,
  Phone,
  Printer,
  ShieldCheck,
  Truck,
  X,
} from "lucide-react";
import { toast } from "sonner";
import Image from "next/image";

type OrderStatus =
  | "Pending"
  | "Confirmed"
  | "Packed"
  | "Shipped"
  | "Out for Delivery"
  | "Delivered"
  | "Cancelled";

type OrderItemRecord = {
  product: string;
  variantId?: string;
  variantLabel?: string;
  sku?: string;
  name: string;
  slug: string;
  image: string;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
};

type ShippingAddressRecord = {
  label?: string;
  fullName: string;
  phone: string;
  line1: string;
  line2?: string;
  city: string;
  state: string;
  postalCode: string;
  country?: string;
};

type OrderDetail = {
  _id: string;
  orderNumber: string;
  items: OrderItemRecord[];
  shippingAddress: ShippingAddressRecord;
  subtotal: number;
  shippingFee: number;
  taxAmount: number;
  totalAmount: number;
  currency: "INR";
  paymentMethod: string;
  paymentStatus: string;
  status: OrderStatus;
  notes?: string;
  gstin?: string;
  tracking?: {
    carrier?: string;
    trackingCode?: string;
    updatedAt?: string;
  };
  createdAt: string;
  updatedAt: string;
};

const TRACKING_STAGES: OrderStatus[] = [
  "Confirmed",
  "Packed",
  "Shipped",
  "Out for Delivery",
  "Delivered",
];

function formatINR(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

function formatDateTime(iso?: string): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function getStageIndex(status: OrderStatus): number {
  if (status === "Pending") return 0;
  if (status === "Cancelled") return -1;
  const idx = TRACKING_STAGES.indexOf(status);
  return idx === -1 ? 0 : idx;
}

export default function OrderDetailsPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const orderId = params?.id ?? "";

  const [order, setOrder] = useState<OrderDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [supportOpen, setSupportOpen] = useState(false);

  const loadOrder = useCallback(async () => {
    if (!orderId) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/orders/${encodeURIComponent(orderId)}`, {
        cache: "no-store",
      });

      if (res.status === 401) {
        router.replace(
          `/login?next=${encodeURIComponent(`/orders/${orderId}`)}`
        );
        return;
      }

      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data?.order) {
        setError(data?.error || "Order not found.");
        setOrder(null);
        return;
      }

      setOrder(data.order as OrderDetail);
    } catch {
      setError("Network error while loading order details.");
    } finally {
      setLoading(false);
    }
  }, [orderId, router]);

  useEffect(() => {
    loadOrder();
  }, [loadOrder]);

  const handleCopy = async (value: string, label: string) => {
    try {
      await navigator.clipboard.writeText(value);
      toast.success(`${label} copied`);
    } catch {
      toast.error(`Could not copy ${label.toLowerCase()}`);
    }
  };

  if (loading) {
    return (
      <main className="flex min-h-[65vh] items-center justify-center bg-[#FAF9F6] text-sm text-stone-600">
        <Loader2 className="mr-2.5 size-4 animate-spin text-[#1C3516]" />
        Loading order details…
      </main>
    );
  }

  if (error || !order) {
    return (
      <main className="min-h-[65vh] bg-[#FAF9F6] px-4 py-16">
        <div className="mx-auto max-w-lg rounded-3xl border border-stone-200 bg-white p-8 text-center shadow-2xs">
          <Package className="mx-auto size-10 text-stone-300" />
          <h1 className="mt-4 font-serif text-2xl font-semibold text-stone-900">
            Order Unavailable
          </h1>
          <p className="mt-2 text-sm text-stone-600">
            {error || "We couldn't locate this order under your account."}
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/profile?tab=orders"
              className="inline-flex h-11 items-center gap-2 rounded-xl bg-[#1C3516] px-5 text-sm font-semibold text-white hover:bg-[#244620]"
            >
              <ArrowLeft className="size-4" />
              Back to Orders
            </Link>
            <button
              type="button"
              onClick={loadOrder}
              className="inline-flex h-11 cursor-pointer items-center justify-center rounded-xl border border-stone-300 px-5 text-sm font-semibold text-stone-800 hover:bg-stone-50"
            >
              Retry
            </button>
          </div>
        </div>
      </main>
    );
  }

  const currentStageIdx = getStageIndex(order.status);
  const supportMailHref = `mailto:support@trumategroup.com?subject=${encodeURIComponent(
    `Order Support — ${order.orderNumber}`
  )}`;

  return (
    <main className="min-h-screen bg-[#FAF9F6] py-10 md:py-14 print:bg-white print:py-4">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Top Bar */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4 print:hidden">
          <Link
            href="/profile?tab=orders"
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#1C3516] hover:underline"
          >
            <ArrowLeft className="size-4" />
            Back to Orders &amp; Tracking
          </Link>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl border border-stone-300 bg-white px-4 text-xs font-semibold text-stone-800 transition hover:border-[#1C3516]/40"
            >
              <Printer className="size-4" />
              Print Summary
            </button>
            <button
              type="button"
              onClick={() => setSupportOpen(true)}
              className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl bg-[#1C3516] px-4 text-xs font-semibold text-white transition hover:bg-[#244620]"
            >
              <HeadphonesIcon className="size-4" />
              Customer Support
            </button>
          </div>
        </div>

        {/* Order Header Card */}
        <section className="rounded-3xl border border-stone-200/80 bg-white p-6 shadow-2xs sm:p-8">
          <div className="flex flex-col gap-4 border-b border-stone-100 pb-6 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="text-2xl font-semibold text-stone-900 sm:text-3xl">
                  {order.orderNumber}
                </h1>
                <button
                  type="button"
                  onClick={() => handleCopy(order.orderNumber, "Order number")}
                  aria-label="Copy order number"
                  className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-stone-200 bg-[#FAF9F5] px-2.5 py-1 text-xs font-medium text-stone-600 hover:text-[#1C3516] print:hidden"
                >
                  <Copy className="size-3" />
                  Copy
                </button>
              </div>
              <p className="mt-1 text-sm text-stone-600">
                Placed on {formatDateTime(order.createdAt)} ·{" "}
                {order.items.reduce((s, i) => s + i.quantity, 0)} total units
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#1C3516] px-3.5 py-1.5 text-xs font-semibold text-amber-50">
                <Clock className="size-3.5" />
                {order.status}
              </span>
              <span className="rounded-full border border-stone-200 bg-[#FAF9F5] px-3 py-1.5 text-xs font-semibold text-stone-700">
                {order.paymentMethod} · {order.paymentStatus}
              </span>
            </div>
          </div>

          {/* Shipment Progress */}
          <div className="mt-6 rounded-2xl bg-[#FAF9F5] p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-sm font-semibold text-stone-900">
                <Truck className="size-4 text-[#1C3516]" />
                <span>
                  {order.tracking?.carrier || "Trumate Enterprise Dispatch"}
                </span>
                {order.tracking?.trackingCode && (
                  <button
                    type="button"
                    onClick={() =>
                      handleCopy(
                        order.tracking!.trackingCode!,
                        "Tracking code"
                      )
                    }
                    className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-stone-200 bg-white px-2 py-0.5 text-xs font-medium text-stone-700 hover:text-[#1C3516]"
                  >
                    {order.tracking.trackingCode}
                    <Copy className="size-3" />
                  </button>
                )}
              </div>
              {order.tracking?.updatedAt && (
                <span className="text-xs text-stone-500">
                  Updated {formatDateTime(order.tracking.updatedAt)}
                </span>
              )}
            </div>

            {order.status === "Cancelled" ? (
              <p className="mt-3 text-xs font-semibold text-red-700">
                This order has been cancelled. Contact support if you need
                assistance with a replacement or refund.
              </p>
            ) : (
              <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-5">
                {TRACKING_STAGES.map((stage, idx) => {
                  const done = idx <= currentStageIdx;
                  return (
                    <div
                      key={stage}
                      className={`rounded-xl border px-3 py-2.5 text-xs ${
                        done
                          ? "border-[#1C3516]/30 bg-white text-[#1C3516]"
                          : "border-stone-200 bg-white/60 text-stone-400"
                      }`}
                    >
                      <div className="flex items-center gap-1.5 font-semibold">
                        <CheckCircle2
                          className={`size-3.5 shrink-0 ${
                            done ? "text-[#1C3516]" : "text-stone-300"
                          }`}
                        />
                        <span>{stage}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </section>

        {/* Main Details Grid */}
        <div className="mt-8 grid gap-8 lg:grid-cols-12">
          {/* Line Items */}
          <section className="lg:col-span-8">
            <div className="rounded-3xl border border-stone-200/80 bg-white p-6 shadow-2xs">
              <h2 className="text-xl font-semibold text-stone-900">
                Items in Order ({order.items.length})
              </h2>

              <ul className="mt-5 divide-y divide-stone-100">
                {order.items.map((item, idx) => (
                  <li
                    key={`${item.product}-${item.variantId || idx}`}
                    className="flex gap-4 py-4 first:pt-0 last:pb-0"
                  >
                    {item.image ? (
                      <Image
                        src={item.image}
                        alt={item.name}
                        className="size-20 shrink-0 rounded-2xl border border-stone-100 bg-stone-100 object-cover"
                      />
                    ) : (
                      <div className="flex size-20 shrink-0 items-center justify-center rounded-2xl bg-stone-100 text-xs text-stone-400">
                        No img
                      </div>
                    )}

                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <Link
                            href={`/products/${item.slug}`}
                            className="line-clamp-1 text-sm font-semibold text-stone-900 hover:text-[#1C3516]"
                          >
                            {item.name}
                          </Link>
                          <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-stone-500">
                            {item.variantLabel && (
                              <span className="rounded-md bg-[#1C3516]/8 px-2 py-0.5 font-medium text-[#1C3516]">
                                {item.variantLabel}
                              </span>
                            )}
                            {item.sku && <span>SKU: {item.sku}</span>}
                            <span>
                              {formatINR(item.unitPrice)} × {item.quantity}
                            </span>
                          </div>
                        </div>
                        <p className="shrink-0 text-sm font-bold tabular-nums text-stone-900">
                          {formatINR(item.lineTotal)}
                        </p>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            {(order.gstin || order.notes) && (
              <div className="mt-6 rounded-3xl border border-stone-200/80 bg-white p-6 shadow-2xs">
                <h2 className="font-serif text-lg font-semibold text-stone-900">
                  Billing &amp; Dispatch Notes
                </h2>
                <dl className="mt-4 space-y-3 text-sm">
                  {order.gstin && (
                    <div className="flex flex-wrap justify-between gap-2 border-b border-stone-100 pb-2.5">
                      <dt className="text-stone-500">GSTIN</dt>
                      <dd className="font-mono font-medium text-stone-900">
                        {order.gstin}
                      </dd>
                    </div>
                  )}
                  {order.notes && (
                    <div>
                      <dt className="text-stone-500">Delivery Notes</dt>
                      <dd className="mt-1 text-stone-800">{order.notes}</dd>
                    </div>
                  )}
                </dl>
              </div>
            )}
          </section>

          {/* Right Column: Summary + Address */}
          <aside className="space-y-6 lg:col-span-4">
            <div className="rounded-3xl border border-stone-200/80 bg-white p-6 shadow-2xs">
              <h2 className="font-serif text-lg font-semibold text-stone-900">
                Payment Summary
              </h2>
              <dl className="mt-4 space-y-2.5 text-sm">
                <div className="flex justify-between text-stone-600">
                  <dt>Subtotal</dt>
                  <dd className="tabular-nums">{formatINR(order.subtotal)}</dd>
                </div>
                <div className="flex justify-between text-stone-600">
                  <dt>Shipping</dt>
                  <dd className="tabular-nums">
                    {order.shippingFee === 0
                      ? "Free"
                      : formatINR(order.shippingFee)}
                  </dd>
                </div>
                <div className="flex justify-between text-stone-600">
                  <dt>Tax</dt>
                  <dd className="tabular-nums">{formatINR(order.taxAmount)}</dd>
                </div>
                <div className="flex justify-between border-t border-stone-200 pt-3 text-base font-bold text-[#1C3516]">
                  <dt>Total</dt>
                  <dd className="tabular-nums">
                    {formatINR(order.totalAmount)}
                  </dd>
                </div>
              </dl>

              <div className="mt-5 flex items-center gap-2 rounded-xl bg-[#FAF9F5] px-3.5 py-2.5 text-xs text-stone-600">
                <ShieldCheck className="size-4 shrink-0 text-[#1C3516]" />
                <span>
                  {order.paymentMethod} · Status: {order.paymentStatus}
                </span>
              </div>
            </div>

            <div className="rounded-3xl border border-stone-200/80 bg-white p-6 shadow-2xs">
              <h2 className="flex items-center gap-2 font-serif text-lg font-semibold text-stone-900">
                <MapPin className="size-4 text-[#1C3516]" />
                Delivery Address
              </h2>
              <div className="mt-3 text-sm text-stone-700">
                <p className="font-semibold text-stone-900">
                  {order.shippingAddress.fullName}
                  {order.shippingAddress.label && (
                    <span className="ml-2 rounded bg-stone-100 px-2 py-0.5 text-[10px] font-semibold uppercase text-stone-600">
                      {order.shippingAddress.label}
                    </span>
                  )}
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-stone-600">
                  {order.shippingAddress.line1}
                  {order.shippingAddress.line2
                    ? `, ${order.shippingAddress.line2}`
                    : ""}
                  <br />
                  {order.shippingAddress.city}, {order.shippingAddress.state} –{" "}
                  {order.shippingAddress.postalCode}
                  <br />
                  {order.shippingAddress.country || "India"}
                </p>
                <p className="mt-2.5 inline-flex items-center gap-1.5 text-xs font-medium text-stone-700">
                  <Phone className="size-3.5 text-[#1C3516]" />
                  {order.shippingAddress.phone}
                </p>
              </div>
            </div>
          </aside>
        </div>
      </div>

      {/* Customer Support Modal */}
      {supportOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Order customer support"
          onClick={() => setSupportOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/50 p-4 backdrop-blur-[2px]"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-3xl border border-stone-200 bg-white p-6 shadow-2xl"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="flex size-10 items-center justify-center rounded-2xl bg-[#1C3516]/10 text-[#1C3516]">
                  <HeadphonesIcon className="size-5" />
                </div>
                <div>
                  <h2 className="font-serif text-lg font-semibold text-stone-900">
                    Order Support
                  </h2>
                  <p className="text-xs text-stone-500">
                    Reference: {order.orderNumber}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSupportOpen(false)}
                aria-label="Close support dialog"
                className="cursor-pointer rounded-xl p-1.5 text-stone-500 hover:bg-stone-100 hover:text-stone-900"
              >
                <X className="size-5" />
              </button>
            </div>

            <div className="mt-5 space-y-2.5 text-sm">
              <a
                href={supportMailHref}
                className="flex items-center justify-between rounded-2xl border border-stone-200 bg-[#FAF9F5] px-4 py-3 font-medium text-stone-900 transition hover:border-[#1C3516]/40"
              >
                <span className="flex items-center gap-2.5">
                  <Mail className="size-4 text-[#1C3516]" />
                  Email support@trumategroup.com
                </span>
                <ArrowRight className="size-4 text-stone-400" />
              </a>
              <a
                href="tel:+916740000000"
                className="flex items-center justify-between rounded-2xl border border-stone-200 bg-[#FAF9F5] px-4 py-3 font-medium text-stone-900 transition hover:border-[#1C3516]/40"
              >
                <span className="flex items-center gap-2.5">
                  <Phone className="size-4 text-[#1C3516]" />
                  Call Enterprise Desk (Mon–Sat)
                </span>
                <ArrowRight className="size-4 text-stone-400" />
              </a>
              <Link
                href="/contact"
                onClick={() => setSupportOpen(false)}
                className="flex items-center justify-between rounded-2xl bg-[#1C3516] px-4 py-3 font-semibold text-white transition hover:bg-[#244620]"
              >
                <span className="flex items-center gap-2.5">
                  <FileText className="size-4" />
                  Open Support Ticket Form
                </span>
                <ArrowRight className="size-4" />
              </Link>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}