/* eslint-disable react-hooks/set-state-in-effect */
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  ClipboardList,
  Clock,
  Eye,
  FileText,
  History,
  IndianRupee,
  LayoutDashboard,
  Loader2,
  MapPin,
  RefreshCw,
  Search,
  Truck,
  X,
} from "lucide-react";
import { toast } from "sonner";
import OrderReceiptModal from "@/components/admin/OrderReceiptModal";
import OrderActivityLog from "@/components/admin/OrderActivityLog";

type OrderStatus =
  | "Pending"
  | "Confirmed"
  | "Packed"
  | "Shipped"
  | "Out for Delivery"
  | "Delivered"
  | "Cancelled";

type PaymentStatus = "Pending" | "Paid" | "Failed" | "Refunded";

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

type AdminOrder = {
  id: string;
  orderNumber: string;
  user: {
    id: string;
    name: string;
    email: string;
    phone: string;
    status?: string;
  };
  items: OrderItemRecord[];
  shippingAddress: ShippingAddressRecord;
  subtotal: number;
  shippingFee: number;
  taxAmount: number;
  totalAmount: number;
  currency: "INR";
  paymentMethod: string;
  paymentStatus: PaymentStatus;
  status: OrderStatus;
  notes: string;
  gstin: string;
  tracking: {
    carrier: string;
    trackingCode: string;
    updatedAt: string | null;
  };
  createdAt: string;
};

type OrderSummary = {
  totalOrders: number;
  grossRevenue: number;
  activeShipments: number;
  pendingPayment: number;
};

const ORDER_STATUSES: OrderStatus[] = [
  "Pending",
  "Confirmed",
  "Packed",
  "Shipped",
  "Out for Delivery",
  "Delivered",
  "Cancelled",
];

const PAYMENT_STATUSES: PaymentStatus[] = [
  "Pending",
  "Paid",
  "Failed",
  "Refunded",
];

function formatINR(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

function formatDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function statusPillClass(status: OrderStatus): string {
  if (status === "Delivered") {
    return "border-emerald-200 bg-emerald-50 text-emerald-800";
  }
  if (status === "Cancelled") {
    return "border-red-200 bg-red-50 text-red-700";
  }
  if (status === "Shipped" || status === "Out for Delivery") {
    return "border-sky-200 bg-sky-50 text-sky-800";
  }
  return "border-amber-200 bg-amber-50 text-amber-800";
}

function paymentPillClass(status: PaymentStatus): string {
  if (status === "Paid") {
    return "border-emerald-200/80 bg-emerald-50/70 text-emerald-700";
  }
  if (status === "Failed" || status === "Refunded") {
    return "border-red-200/80 bg-red-50/70 text-red-700";
  }
  return "border-stone-200 bg-stone-50 text-stone-600";
}

export default function SuperadminOrdersPage() {
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [summary, setSummary] = useState<OrderSummary>({
    totalOrders: 0,
    grossRevenue: 0,
    activeShipments: 0,
    pendingPayment: 0,
  });
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [paymentFilter, setPaymentFilter] = useState<string>("all");
  const [receiptOpen, setReceiptOpen] = useState(false);

  const [activityOpen, setActivityOpen] = useState(false);
  const [activityRefreshKey, setActivityRefreshKey] = useState(0);

  // Inspector & fulfillment drawer
  const [selected, setSelected] = useState<AdminOrder | null>(null);
  const [draftStatus, setDraftStatus] = useState<OrderStatus>("Confirmed");
  const [draftPayment, setDraftPayment] = useState<PaymentStatus>("Pending");
  const [draftCarrier, setDraftCarrier] = useState("");
  const [draftTrackingCode, setDraftTrackingCode] = useState("");
  const [saving, setSaving] = useState(false);

  const loadOrders = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (query.trim()) params.set("q", query.trim());
      if (statusFilter !== "all") params.set("status", statusFilter);
      if (paymentFilter !== "all") params.set("paymentStatus", paymentFilter);

      const res = await fetch(`/api/admin/orders?${params.toString()}`, {
        cache: "no-store",
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data?.success) {
        toast.error(data?.message || "Failed to load orders.");
        return;
      }
      setOrders(data.orders ?? []);
      if (data.summary) setSummary(data.summary);
    } catch {
      toast.error("Network error while loading orders.");
    } finally {
      setLoading(false);
    }
  }, [paymentFilter, query, statusFilter]);

  useEffect(() => {
    void loadOrders();
  }, [loadOrders]);

  const openInspector = (order: AdminOrder) => {
    setSelected(order);
    setDraftStatus(order.status);
    setDraftPayment(order.paymentStatus);
    setDraftCarrier(order.tracking?.carrier || "");
    setDraftTrackingCode(order.tracking?.trackingCode || "");
  };

  const handleSaveFulfillment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/orders/${selected.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: draftStatus,
          paymentStatus: draftPayment,
          tracking: {
            carrier: draftCarrier,
            trackingCode: draftTrackingCode,
          },
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data?.success) {
        toast.error(data?.message || "Failed to update order.");
        return;
      }

      const updatedTracking = {
        carrier: draftCarrier.trim(),
        trackingCode: draftTrackingCode.trim(),
        updatedAt: new Date().toISOString(),
      };

      setOrders((prev) =>
        prev.map((o) =>
          o.id === selected.id
            ? {
                ...o,
                status: draftStatus,
                paymentStatus: draftPayment,
                tracking: updatedTracking,
              }
            : o,
        ),
      );
      setSelected((prev) =>
        prev
          ? {
              ...prev,
              status: draftStatus,
              paymentStatus: draftPayment,
              tracking: updatedTracking,
            }
          : prev,
      );
      toast.success(`Order ${selected.orderNumber} updated`);
      setActivityRefreshKey((k) => k + 1);
      void loadOrders();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen space-y-6 bg-[#FAF9F6] p-6 text-stone-900 sm:p-8">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-[#1C3516] sm:text-3xl">
            Customer Orders
          </h1>
          <p className="mt-1 text-sm text-stone-600">
            Manage storefront orders, payment settlement, carriers, and live
            shipment statuses.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <Link
            href="/superadmin/dashboard/orders/overview"
            className="inline-flex h-10 items-center gap-2 rounded-xl bg-[#1C3516] px-4 text-xs font-semibold text-white shadow-2xs transition hover:bg-[#152810]"
          >
            <LayoutDashboard className="h-3.5 w-3.5" />
            View Overview
          </Link>
          <button
            type="button"
            onClick={() => void loadOrders()}
            className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl border border-stone-300 bg-white px-4 text-xs font-semibold text-stone-800 shadow-2xs transition hover:border-[#1C3516]/40 hover:text-[#1C3516]"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`}
            />
            Refresh
          </button>
        </div>
      </div>
      {/* KPI Summary */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-2xs">
          <div className="flex items-center justify-between text-xs font-semibold tracking-wider text-stone-500 uppercase">
            <span>Total Orders</span>
            <span className="flex size-8 items-center justify-center rounded-xl bg-[#1C3516]/8 text-[#1C3516]">
              <ClipboardList className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-3 text-2xl font-semibold tabular-nums text-stone-900">
            {summary.totalOrders}
          </p>
        </div>

        <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-2xs">
          <div className="flex items-center justify-between text-xs font-semibold tracking-wider text-stone-500 uppercase">
            <span>Gross Revenue</span>
            <span className="flex size-8 items-center justify-center rounded-xl bg-[#1C3516]/8 text-[#1C3516]">
              <IndianRupee className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-3  text-2xl font-semibold tabular-nums text-[#1C3516]">
            {formatINR(summary.grossRevenue)}
          </p>
        </div>

        <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-2xs">
          <div className="flex items-center justify-between text-xs font-semibold tracking-wider text-stone-500 uppercase">
            <span>Active Shipments</span>
            <span className="flex size-8 items-center justify-center rounded-xl bg-sky-50 text-sky-700">
              <Truck className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-3  text-2xl font-semibold tabular-nums text-stone-900">
            {summary.activeShipments}
          </p>
        </div>

        <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-2xs">
          <div className="flex items-center justify-between text-xs font-semibold tracking-wider text-stone-500 uppercase">
            <span>Pending Payment</span>
            <span className="flex size-8 items-center justify-center rounded-xl bg-amber-50 text-amber-700">
              <Clock className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-3  text-2xl font-semibold tabular-nums text-stone-900">
            {summary.pendingPayment}
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-stone-200 bg-white p-4 shadow-2xs">
        <div className="relative min-w-[240px] flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-stone-400" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search order #, customer, phone, city, tracking, GSTIN..."
            className="h-10 w-full rounded-xl border border-stone-300 bg-[#FAF9F5] pr-3 pl-9 text-sm text-stone-900 placeholder:text-stone-400 outline-none transition focus:border-[#1C3516] focus:bg-white"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="h-10 rounded-xl border border-stone-300 bg-white px-3 text-sm text-stone-800 outline-none transition focus:border-[#1C3516]"
        >
          <option value="all">All Order Statuses</option>
          {ORDER_STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>

        <select
          value={paymentFilter}
          onChange={(e) => setPaymentFilter(e.target.value)}
          className="h-10 rounded-xl border border-stone-300 bg-white px-3 text-sm text-stone-800 outline-none transition focus:border-[#1C3516]"
        >
          <option value="all">All Payment States</option>
          {PAYMENT_STATUSES.map((p) => (
            <option key={p} value={p}>
              {p}
            </option>
          ))}
        </select>
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-3xl border border-stone-200 bg-white shadow-2xs">
        {loading ? (
          <div className="flex items-center justify-center gap-2 py-16 text-sm text-stone-500">
            <Loader2 className="h-4 w-4 animate-spin text-[#1C3516]" />
            Loading orders…
          </div>
        ) : orders.length === 0 ? (
          <div className="py-16 text-center text-sm text-stone-500">
            No orders match the selected filters.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-stone-100 bg-[#FAF9F5] text-xs font-semibold tracking-wider text-stone-500 uppercase">
                <tr>
                  <th className="px-5 py-3.5">Order</th>
                  <th className="px-5 py-3.5">Customer</th>
                  <th className="px-5 py-3.5">Items</th>
                  <th className="px-5 py-3.5">Payment</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Total</th>
                  <th className="px-5 py-3.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {orders.map((order) => {
                  const totalUnits = order.items.reduce(
                    (s, i) => s + i.quantity,
                    0,
                  );
                  return (
                    <tr
                      key={order.id}
                      className="transition-colors hover:bg-[#FAF9F5]/80"
                    >
                      <td className="px-5 py-4">
                        <p className="font-mono text-xs font-semibold text-[#1C3516]">
                          {order.orderNumber}
                        </p>
                        <p className="mt-0.5 text-xs text-stone-500">
                          {formatDate(order.createdAt)}
                        </p>
                        {order.tracking?.trackingCode && (
                          <p className="mt-0.5 font-mono text-[11px] text-stone-400">
                            AWB: {order.tracking.trackingCode}
                          </p>
                        )}
                      </td>
                      <td className="px-5 py-4">
                        <p className="font-semibold text-stone-900">
                          {order.shippingAddress?.fullName || order.user.name}
                        </p>
                        <p className="text-xs text-stone-500">
                          {order.user.email || order.shippingAddress?.phone}
                        </p>
                        {order.shippingAddress?.city && (
                          <p className="mt-0.5 text-[11px] text-stone-400">
                            {order.shippingAddress.city},{" "}
                            {order.shippingAddress.state}
                          </p>
                        )}
                      </td>
                      <td className="px-5 py-4 text-xs text-stone-700">
                        <span className="font-semibold text-stone-900">
                          {totalUnits}
                        </span>{" "}
                        {totalUnits === 1 ? "unit" : "units"}{" "}
                        <span className="text-stone-400">
                          ({order.items.length})
                        </span>
                      </td>
                      <td className="px-5 py-4 text-xs">
                        <p className="font-semibold text-stone-900">
                          {order.paymentMethod}
                        </p>
                        <span
                          className={`mt-1 inline-flex rounded-full border px-2 py-0.5 text-[11px] font-medium ${paymentPillClass(order.paymentStatus)}`}
                        >
                          {order.paymentStatus}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <span
                          className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-semibold ${statusPillClass(order.status)}`}
                        >
                          {order.status}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-right font-semibold tabular-nums text-stone-900">
                        {formatINR(order.totalAmount)}
                      </td>
                      <td className="px-5 py-4 text-right">
                        <button
                          type="button"
                          onClick={() => openInspector(order)}
                          className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-stone-200 bg-white px-3 py-1.5 text-xs font-semibold text-stone-800 transition hover:border-[#1C3516]/40 hover:bg-[#FAF9F5] hover:text-[#1C3516]"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          Manage
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Order Fulfillment Drawer */}
      {selected && (
        <div
          onClick={() => {
            setSelected(null);
            setActivityOpen(false);
          }}
          className="fixed inset-0 z-50 flex justify-end bg-stone-950/45 backdrop-blur-[2px]"
        >
          <aside
            onClick={(e) => e.stopPropagation()}
            className="flex h-full w-full max-w-xl flex-col justify-between overflow-y-auto border-l border-stone-200 bg-white p-6 text-stone-900 shadow-2xl"
          >
            <div className="space-y-6">
              <div className="flex items-start justify-between border-b border-stone-100 pb-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h2 className="font-mono text-lg font-semibold text-[#1C3516]">
                      {selected.orderNumber}
                    </h2>
                    <span
                      className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-semibold ${statusPillClass(selected.status)}`}
                    >
                      {selected.status}
                    </span>
                    <button
                      type="button"
                      onClick={() => setReceiptOpen(true)}
                      className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-stone-200 bg-[#FAF9F5] px-2.5 py-0.5 text-xs font-medium text-stone-700 hover:border-[#1C3516]/40 hover:text-[#1C3516]"
                    >
                      <FileText className="h-3 w-3" />
                      Receipt
                    </button>
                    <button
                      type="button"
                      onClick={() => setActivityOpen(true)}
                      className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-stone-200 bg-[#FAF9F5] px-2.5 py-0.5 text-xs font-medium text-stone-700 hover:border-[#1C3516]/40 hover:text-[#1C3516]"
                    >
                      <History className="h-3 w-3" />
                      Activity
                    </button>
                  </div>
                  <p className="mt-1 text-xs text-stone-500">
                    Placed {formatDate(selected.createdAt)} ·{" "}
                    {selected.user.email}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelected(null)}
                  className="cursor-pointer rounded-xl p-1.5 text-stone-400 transition hover:bg-stone-100 hover:text-stone-900"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Fulfillment Form */}
              <form
                id="fulfillment-form"
                onSubmit={handleSaveFulfillment}
                className="grid gap-4 rounded-2xl border border-stone-200 bg-[#FAF9F5] p-4 sm:grid-cols-2"
              >
                <div>
                  <label className="mb-1 block text-xs font-semibold text-stone-700">
                    Order Status
                  </label>
                  <select
                    value={draftStatus}
                    onChange={(e) =>
                      setDraftStatus(e.target.value as OrderStatus)
                    }
                    className="h-10 w-full rounded-xl border border-stone-300 bg-white px-3 text-sm text-stone-900 outline-none focus:border-[#1C3516]"
                  >
                    {ORDER_STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-stone-700">
                    Payment Status
                  </label>
                  <select
                    value={draftPayment}
                    onChange={(e) =>
                      setDraftPayment(e.target.value as PaymentStatus)
                    }
                    className="h-10 w-full rounded-xl border border-stone-300 bg-white px-3 text-sm text-stone-900 outline-none focus:border-[#1C3516]"
                  >
                    {PAYMENT_STATUSES.map((p) => (
                      <option key={p} value={p}>
                        {p}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-stone-700">
                    Carrier
                  </label>
                  <input
                    value={draftCarrier}
                    onChange={(e) => setDraftCarrier(e.target.value)}
                    placeholder="BlueDart, Delhivery..."
                    className="h-10 w-full rounded-xl border border-stone-300 bg-white px-3 text-sm text-stone-900 outline-none focus:border-[#1C3516]"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-stone-700">
                    Tracking / AWB Code
                  </label>
                  <input
                    value={draftTrackingCode}
                    onChange={(e) => setDraftTrackingCode(e.target.value)}
                    placeholder="BD88412095IN"
                    className="h-10 w-full rounded-xl border border-stone-300 bg-white px-3 text-sm text-stone-900 outline-none focus:border-[#1C3516]"
                  />
                </div>
              </form>

              {/* Shipping Address */}
              <div className="rounded-2xl border border-stone-200 bg-[#FAF9F5]/70 p-4 text-xs">
                <p className="flex items-center gap-1.5 font-semibold tracking-wider text-[#1C3516] uppercase">
                  <MapPin className="h-3.5 w-3.5" />
                  Delivery Address
                </p>
                <p className="mt-2 font-semibold text-stone-900">
                  {selected.shippingAddress.fullName} ·{" "}
                  {selected.shippingAddress.phone}
                </p>
                <p className="mt-1 leading-relaxed text-stone-600">
                  {selected.shippingAddress.line1}
                  {selected.shippingAddress.line2
                    ? `, ${selected.shippingAddress.line2}`
                    : ""}
                  <br />
                  {selected.shippingAddress.city},{" "}
                  {selected.shippingAddress.state} –{" "}
                  {selected.shippingAddress.postalCode}
                </p>
                {(selected.gstin || selected.notes) && (
                  <div className="mt-3 space-y-1 border-t border-stone-200 pt-2.5 text-stone-600">
                    {selected.gstin && (
                      <p>
                        GSTIN:{" "}
                        <span className="font-mono font-medium text-stone-900">
                          {selected.gstin}
                        </span>
                      </p>
                    )}
                    {selected.notes && <p>Notes: {selected.notes}</p>}
                  </div>
                )}
              </div>

              {/* Line Items */}
              <div>
                <h3 className="text-xs font-semibold tracking-wider text-stone-500 uppercase">
                  Line Items ({selected.items.length})
                </h3>
                <ul className="mt-2.5 divide-y divide-stone-100 rounded-2xl border border-stone-200 bg-white">
                  {selected.items.map((item, idx) => (
                    <li
                      key={`${item.product}-${idx}`}
                      className="flex items-center justify-between gap-3 px-4 py-3 text-xs"
                    >
                      <div className="min-w-0">
                        <p className="truncate font-semibold text-stone-900">
                          {item.name}
                          {item.variantLabel ? ` (${item.variantLabel})` : ""}
                        </p>
                        <p className="text-stone-500">
                          {formatINR(item.unitPrice)} × {item.quantity}
                          {item.sku ? ` · SKU ${item.sku}` : ""}
                        </p>
                      </div>
                      <span className="shrink-0 font-semibold tabular-nums text-stone-900">
                        {formatINR(item.lineTotal)}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="mt-6 flex items-center justify-between border-t border-stone-100 pt-4 text-sm">
              <div>
                <p className="text-xs text-stone-500">Order Total</p>
                <p className=" text-lg font-semibold tabular-nums text-[#1C3516]">
                  {formatINR(selected.totalAmount)}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setSelected(null)}
                  className="cursor-pointer rounded-xl border border-stone-300 bg-white px-4 py-2 text-xs font-semibold text-stone-700 hover:bg-stone-50"
                >
                  Close
                </button>
                <button
                  type="submit"
                  form="fulfillment-form"
                  disabled={saving}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#1C3516] px-5 py-2 text-xs font-semibold text-white transition hover:bg-[#244620] disabled:opacity-60"
                >
                  {saving ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <CheckCircle2 className="h-3.5 w-3.5" />
                  )}
                  Save Update
                </button>
              </div>
            </div>
          </aside>
        </div>
      )}
      <OrderReceiptModal
        order={selected}
        open={receiptOpen}
        onClose={() => setReceiptOpen(false)}
      />
      {selected && activityOpen && (
        <div
          onClick={() => setActivityOpen(false)}
          className="fixed inset-0 z-[90] flex items-center justify-center bg-stone-950/55 p-4 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-label={`Order activity for ${selected.orderNumber}`}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="flex max-h-[85vh] w-full max-w-lg flex-col overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-stone-200 bg-[#FAF9F5] px-5 py-3.5">
              <div>
                <h3 className="text-sm font-semibold text-stone-900">
                  Order Activity Log
                </h3>
                <p className="font-mono text-[11px] text-stone-500">
                  {selected.orderNumber}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActivityOpen(false)}
                className="cursor-pointer rounded-lg p-1.5 text-stone-500 hover:bg-stone-200/70 hover:text-stone-900"
                aria-label="Close activity log"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="overflow-y-auto p-5">
              <OrderActivityLog
                orderId={selected.id}
                refreshKey={activityRefreshKey}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
