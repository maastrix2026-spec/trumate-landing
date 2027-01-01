/* eslint-disable react-hooks/set-state-in-effect */
"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Image from "next/image";
import type { OrderStatus, PaymentMethod, PaymentStatus } from "@/models/Order";
import type { OrderActivityAction } from "@/models/OrderActivity";

interface OrderUser {
  id: string;
  name: string;
  email: string;
  phone: string;
  status?: string;
}

interface OrderItemDTO {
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
}

interface ShippingAddressDTO {
  label?: string;
  fullName: string;
  phone: string;
  line1: string;
  line2?: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
}

interface OrderRow {
  id: string;
  orderNumber: string;
  user: OrderUser;
  items: OrderItemDTO[];
  shippingAddress: ShippingAddressDTO;
  subtotal: number;
  shippingFee: number;
  taxAmount: number;
  totalAmount: number;
  currency: "INR";
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  status: OrderStatus;
  notes?: string;
  gstin?: string;
  tracking: {
    carrier?: string;
    trackingCode?: string;
    updatedAt?: string | null;
  };
  createdAt: string;
  updatedAt: string;
}

interface SummaryDTO {
  totalOrders: number;
  grossRevenue: number;
  activeShipments: number;
  pendingPayment: number;
}

interface RevenuePoint {
  date: string;
  orders: number;
  grossRevenue: number;
  paidRevenue: number;
}

interface TopItemDTO {
  productId: string;
  sku?: string;
  name: string;
  variantLabel?: string;
  image: string;
  unitsSold: number;
  revenue: number;
  orderCount: number;
}

interface AnalyticsDTO {
  revenueSeries: RevenuePoint[];
  topItems: TopItemDTO[];
  statusBreakdown: { status: OrderStatus; count: number }[];
}

interface ActivityDTO {
  id: string;
  orderId: string;
  orderNumber: string;
  action: OrderActivityAction;
  actorType: "customer" | "admin" | "system";
  actorEmail: string;
  from: string;
  to: string;
  note: string;
  createdAt: string;
}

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

const STATUS_BADGE: Record<OrderStatus, string> = {
  Pending: "bg-amber-50 text-amber-800 border-amber-200",
  Confirmed: "bg-sky-50 text-sky-800 border-sky-200",
  Packed: "bg-indigo-50 text-indigo-800 border-indigo-200",
  Shipped: "bg-violet-50 text-violet-800 border-violet-200",
  "Out for Delivery": "bg-cyan-50 text-cyan-800 border-cyan-200",
  Delivered: "bg-emerald-50 text-emerald-800 border-emerald-200",
  Cancelled: "bg-rose-50 text-rose-800 border-rose-200",
};

const inr = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

function formatActivityLabel(a: ActivityDTO): string {
  switch (a.action) {
    case "CREATED":
      return `Order placed (${a.to || "Confirmed"})`;
    case "STATUS_CHANGED":
      return `Status: ${a.from || "—"} → ${a.to || "—"}`;
    case "PAYMENT_CHANGED":
      return `Payment: ${a.from || "—"} → ${a.to || "—"}`;
    case "TRACKING_UPDATED":
      return `Tracking: ${a.to || "Updated"}`;
    case "NOTE_UPDATED":
      return `Note: ${a.note || "Updated"}`;
    default:
      return a.action;
  }
}

function RevenueChart({ points }: { points: RevenuePoint[] }) {
  const [metric, setMetric] = useState<"grossRevenue" | "orders">("grossRevenue");

  if (!points.length) {
    return (
      <div className="flex h-56 items-center justify-center rounded-xl border border-dashed border-stone-300 text-sm text-stone-500">
        No order revenue data in this range yet.
      </div>
    );
  }

  const width = 760;
  const height = 220;
  const padX = 28;
  const padY = 24;
  const maxVal = Math.max(
    1,
    ...points.map((p) => (metric === "grossRevenue" ? p.grossRevenue : p.orders)),
  );

  const coords = points.map((p, idx) => {
    const x =
      points.length === 1
        ? width / 2
        : padX + (idx / (points.length - 1)) * (width - padX * 2);
    const val = metric === "grossRevenue" ? p.grossRevenue : p.orders;
    const y = height - padY - (val / maxVal) * (height - padY * 2);
    return { x, y, p };
  });

  const linePath = coords
    .map((c, i) => `${i === 0 ? "M" : "L"} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`)
    .join(" ");
  const areaPath = `${linePath} L ${coords[coords.length - 1].x.toFixed(1)} ${height - padY} L ${coords[0].x.toFixed(1)} ${height - padY} Z`;

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs text-stone-500">
          {metric === "grossRevenue"
            ? `Peak day: ${inr.format(maxVal)}`
            : `Peak day: ${maxVal} orders`}
        </p>
        <div className="inline-flex rounded-lg border border-stone-200 bg-stone-50 p-0.5 text-xs">
          <button
            type="button"
            onClick={() => setMetric("grossRevenue")}
            className={`rounded-md px-2.5 py-1 font-medium ${
              metric === "grossRevenue"
                ? "bg-white text-stone-900 shadow-sm"
                : "text-stone-600"
            }`}
          >
            Revenue
          </button>
          <button
            type="button"
            onClick={() => setMetric("orders")}
            className={`rounded-md px-2.5 py-1 font-medium ${
              metric === "orders"
                ? "bg-white text-stone-900 shadow-sm"
                : "text-stone-600"
            }`}
          >
            Orders
          </button>
        </div>
      </div>

      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="h-56 w-full overflow-visible"
        role="img"
        aria-label="Order trend chart"
      >
        <defs>
          <linearGradient id="orderAreaGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1C3516" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#1C3516" stopOpacity="0.01" />
          </linearGradient>
        </defs>
        <line
          x1={padX}
          y1={height - padY}
          x2={width - padX}
          y2={height - padY}
          stroke="#e7e5e4"
          strokeWidth="1"
        />
        <path d={areaPath} fill="url(#orderAreaGrad)" />
        <path
          d={linePath}
          fill="none"
          stroke="#1C3516"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {coords.map((c) => (
          <circle key={c.p.date} cx={c.x} cy={c.y} r="3.5" fill="#1C3516">
            <title>
              {`${c.p.date}: ${inr.format(c.p.grossRevenue)} · ${c.p.orders} orders`}
            </title>
          </circle>
        ))}
      </svg>

      <div className="flex justify-between text-[11px] text-stone-400">
        <span>{points[0]?.date}</span>
        <span>{points[Math.floor(points.length / 2)]?.date}</span>
        <span>{points[points.length - 1]?.date}</span>
      </div>
    </div>
  );
}

export default function OrdersDashboardClient() {
  const [days, setDays] = useState<7 | 30 | 90 | 365>(30);
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("all");
  const [paymentStatus, setPaymentStatus] = useState("all");

  const [orders, setOrders] = useState<OrderRow[]>([]);
  const [summary, setSummary] = useState<SummaryDTO>({
    totalOrders: 0,
    grossRevenue: 0,
    activeShipments: 0,
    pendingPayment: 0,
  });
  const [analytics, setAnalytics] = useState<AnalyticsDTO | null>(null);
  const [activities, setActivities] = useState<ActivityDTO[]>([]);
  const [activityFilterOrder, setActivityFilterOrder] = useState("");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [selectedOrder, setSelectedOrder] = useState<OrderRow | null>(null);
  const [draftStatus, setDraftStatus] = useState<OrderStatus>("Pending");
  const [draftPayment, setDraftPayment] = useState<PaymentStatus>("Pending");
  const [draftCarrier, setDraftCarrier] = useState("");
  const [draftTrackingCode, setDraftTrackingCode] = useState("");
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);

  const loadAll = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const orderParams = new URLSearchParams({ q, status, paymentStatus });
      const activityParams = new URLSearchParams({ limit: "25" });
      if (activityFilterOrder) {
        activityParams.set("q", activityFilterOrder);
      }

      const [ordersRes, analyticsRes, activityRes] = await Promise.all([
        fetch(`/api/admin/orders?${orderParams.toString()}`, { cache: "no-store" }),
        fetch(`/api/admin/orders/analytics?days=${days}`, { cache: "no-store" }),
        fetch(`/api/admin/orders/activity?${activityParams.toString()}`, {
          cache: "no-store",
        }),
      ]);

      const [ordersJson, analyticsJson, activityJson] = await Promise.all([
        ordersRes.json(),
        analyticsRes.json(),
        activityRes.json(),
      ]);

      if (!ordersRes.ok || !ordersJson.success) {
        throw new Error(ordersJson.message || "Failed to load orders");
      }

      setOrders(ordersJson.orders ?? []);
      setSummary(
        ordersJson.summary ?? {
          totalOrders: 0,
          grossRevenue: 0,
          activeShipments: 0,
          pendingPayment: 0,
        },
      );

      if (analyticsRes.ok && analyticsJson.success) {
        setAnalytics(analyticsJson);
      }

      if (activityRes.ok && activityJson.success) {
        setActivities(activityJson.activities ?? []);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load dashboard");
    } finally {
      setLoading(false);
    }
  }, [q, status, paymentStatus, days, activityFilterOrder]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const openOrderDrawer = (order: OrderRow) => {
    setSelectedOrder(order);
    setDraftStatus(order.status);
    setDraftPayment(order.paymentStatus);
    setDraftCarrier(order.tracking?.carrier ?? "");
    setDraftTrackingCode(order.tracking?.trackingCode ?? "");
    setSaveMessage(null);
  };

  const handleSaveOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedOrder) return;
    setSaving(true);
    setSaveMessage(null);

    try {
      const res = await fetch(`/api/admin/orders/${selectedOrder.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: draftStatus,
          paymentStatus: draftPayment,
          tracking: {
            carrier: draftCarrier.trim(),
            trackingCode: draftTrackingCode.trim(),
          },
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.message || "Update failed");
      }
      setSaveMessage("Order updated & logged to activity feed.");
      await loadAll();
      setSelectedOrder((prev) =>
        prev
          ? {
              ...prev,
              status: draftStatus,
              paymentStatus: draftPayment,
              tracking: {
                carrier: draftCarrier.trim(),
                trackingCode: draftTrackingCode.trim(),
                updatedAt: new Date().toISOString(),
              },
            }
          : null,
      );
    } catch (err) {
      setSaveMessage(err instanceof Error ? err.message : "Could not save changes");
    } finally {
      setSaving(false);
    }
  };

  const maxTopUnits = useMemo(
    () => Math.max(1, ...(analytics?.topItems ?? []).map((i) => i.unitsSold)),
    [analytics],
  );

  return (
    <div className="mx-auto max-w-7xl space-y-6 p-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-stone-900">
            Order Management Dashboard
          </h1>
          <p className="text-sm text-stone-500">
            Revenue trends, top-ordered products, fulfillment updates, and live activity.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {([7, 30, 90, 365] as const).map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => setDays(d)}
              className={`rounded-lg border px-3 py-1.5 text-xs font-medium ${
                days === d
                  ? "border-[#1C3516] bg-[#1C3516] text-white"
                  : "border-stone-200 bg-white text-stone-700 hover:bg-stone-50"
              }`}
            >
              {d === 365 ? "1Y" : `${d}D`}
            </button>
          ))}
          <button
            type="button"
            onClick={loadAll}
            className="rounded-lg border border-stone-200 bg-white px-3 py-1.5 text-xs font-medium text-stone-700 hover:bg-stone-50"
          >
            Refresh
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      )}

      {/* KPI Strip */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-stone-200 bg-white p-5">
          <p className="text-xs font-medium uppercase tracking-wide text-stone-500">
            Gross Revenue
          </p>
          <p className="mt-2 text-2xl font-semibold text-stone-900">
            {inr.format(summary.grossRevenue)}
          </p>
          <p className="mt-1 text-xs text-stone-400">Excludes cancelled orders</p>
        </div>
        <div className="rounded-2xl border border-stone-200 bg-white p-5">
          <p className="text-xs font-medium uppercase tracking-wide text-stone-500">
            Total Orders
          </p>
          <p className="mt-2 text-2xl font-semibold text-stone-900">
            {summary.totalOrders}
          </p>
          <p className="mt-1 text-xs text-stone-400">All-time recorded orders</p>
        </div>
        <div className="rounded-2xl border border-stone-200 bg-white p-5">
          <p className="text-xs font-medium uppercase tracking-wide text-stone-500">
            Active Shipments
          </p>
          <p className="mt-2 text-2xl font-semibold text-stone-900">
            {summary.activeShipments}
          </p>
          <p className="mt-1 text-xs text-stone-400">
            Confirmed to Out for Delivery
          </p>
        </div>
        <div className="rounded-2xl border border-stone-200 bg-white p-5">
          <p className="text-xs font-medium uppercase tracking-wide text-stone-500">
            Pending Payments
          </p>
          <p className="mt-2 text-2xl font-semibold text-stone-900">
            {summary.pendingPayment}
          </p>
          <p className="mt-1 text-xs text-stone-400">Active unpaid orders</p>
        </div>
      </div>

      {/* Charts + Most Ordered Items */}
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="rounded-2xl border border-stone-200 bg-white p-5 lg:col-span-2">
          <h2 className="mb-3 text-base font-semibold text-stone-900">
            Revenue &amp; Order Activity
          </h2>
          <RevenueChart points={analytics?.revenueSeries ?? []} />
        </div>

        <div className="rounded-2xl border border-stone-200 bg-white p-5">
          <h2 className="mb-4 text-base font-semibold text-stone-900">
            Most Ordered Items
          </h2>
          <div className="space-y-3.5">
            {(analytics?.topItems ?? []).length === 0 ? (
              <p className="text-sm text-stone-500">No item sales in this window.</p>
            ) : (
              analytics!.topItems.map((item, index) => (
                <div
                  key={`${item.productId}-${item.variantLabel ?? index}`}
                  className="space-y-1.5"
                >
                  <div className="flex items-center gap-3">
                    <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-lg bg-stone-100">
                      <Image
                        src={item.image || "/placeholder.png"}
                        alt={item.name}
                        fill
                        sizes="40px"
                        className="object-cover"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-stone-900">
                        {item.name}
                      </p>
                      <p className="text-xs text-stone-500">
                        {item.unitsSold} units · {inr.format(item.revenue)}
                      </p>
                    </div>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-stone-100">
                    <div
                      className="h-full rounded-full bg-[#1C3516]"
                      style={{
                        width: `${Math.max(8, (item.unitsSold / maxTopUnits) * 100)}%`,
                      }}
                    />
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Main Orders Table + Live Activity Feed */}
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-4 rounded-2xl border border-stone-200 bg-white p-5 lg:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-base font-semibold text-stone-900">Orders</h2>
            <div className="flex flex-wrap gap-2">
              <input
                type="search"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search order #, phone, city, GSTIN..."
                className="w-56 rounded-lg border border-stone-200 px-3 py-1.5 text-sm text-stone-900 focus:border-[#1C3516] focus:outline-none"
              />
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="rounded-lg border border-stone-200 bg-white px-2.5 py-1.5 text-sm text-stone-700"
              >
                <option value="all">All Statuses</option>
                {ORDER_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
              <select
                value={paymentStatus}
                onChange={(e) => setPaymentStatus(e.target.value)}
                className="rounded-lg border border-stone-200 bg-white px-2.5 py-1.5 text-sm text-stone-700"
              >
                <option value="all">All Payments</option>
                {PAYMENT_STATUSES.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-stone-200 text-xs uppercase text-stone-500">
                  <th className="py-2.5 pr-3">Order</th>
                  <th className="px-3 py-2.5">Customer</th>
                  <th className="px-3 py-2.5">Amount</th>
                  <th className="px-3 py-2.5">Payment</th>
                  <th className="px-3 py-2.5">Status</th>
                  <th className="py-2.5 pl-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {loading && orders.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-stone-500">
                      Loading orders…
                    </td>
                  </tr>
                ) : orders.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-stone-500">
                      No matching orders found.
                    </td>
                  </tr>
                ) : (
                  orders.map((order) => (
                    <tr key={order.id} className="hover:bg-stone-50/70">
                      <td className="py-3 pr-3 font-medium text-stone-900">
                        <div>{order.orderNumber}</div>
                        <div className="text-xs text-stone-400">
                          {order.items.length} item(s) ·{" "}
                          {new Date(order.createdAt).toLocaleDateString("en-IN")}
                        </div>
                      </td>
                      <td className="px-3 py-3">
                        <div className="text-stone-900">
                          {order.shippingAddress?.fullName || order.user?.name}
                        </div>
                        <div className="text-xs text-stone-500">
                          {order.shippingAddress?.city} · {order.shippingAddress?.phone}
                        </div>
                      </td>
                      <td className="px-3 py-3 font-medium text-stone-900">
                        {inr.format(order.totalAmount)}
                      </td>
                      <td className="px-3 py-3 text-xs">
                        <div className="font-medium text-stone-800">
                          {order.paymentStatus}
                        </div>
                        <div className="text-stone-400">{order.paymentMethod}</div>
                      </td>
                      <td className="px-3 py-3">
                        <span
                          className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-medium ${STATUS_BADGE[order.status]}`}
                        >
                          {order.status}
                        </span>
                      </td>
                      <td className="py-3 pl-3 text-right">
                        <button
                          type="button"
                          onClick={() => openOrderDrawer(order)}
                          className="rounded-lg border border-stone-200 px-2.5 py-1 text-xs font-medium text-stone-700 hover:bg-stone-100"
                        >
                          Manage
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Live Order Activity Feed */}
        <div className="rounded-2xl border border-stone-200 bg-white p-5">
          <div className="mb-3 flex items-center justify-between gap-2">
            <h2 className="text-base font-semibold text-stone-900">
              Order Activity Feed
            </h2>
            {activityFilterOrder && (
              <button
                type="button"
                onClick={() => setActivityFilterOrder("")}
                className="text-xs font-medium text-[#1C3516] underline"
              >
                Clear ({activityFilterOrder})
              </button>
            )}
          </div>

          <div className="max-h-[520px] space-y-3 overflow-y-auto pr-1">
            {activities.length === 0 ? (
              <p className="text-sm text-stone-500">No recorded order events yet.</p>
            ) : (
              activities.map((act) => (
                <div
                  key={act.id}
                  className="rounded-xl border border-stone-100 bg-stone-50/70 p-3 text-xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => setActivityFilterOrder(act.orderNumber)}
                      className="font-semibold text-[#1C3516] hover:underline"
                    >
                      {act.orderNumber}
                    </button>
                    <span className="text-stone-400">
                      {new Date(act.createdAt).toLocaleString("en-IN", {
                        day: "2-digit",
                        month: "short",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </span>
                  </div>
                  <p className="mt-1 font-medium text-stone-800">
                    {formatActivityLabel(act)}
                  </p>
                  <p className="mt-0.5 text-stone-500">
                    by {act.actorEmail || act.actorType}
                  </p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Manage Order Modal / Drawer */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/40">
          <div className="flex h-full w-full max-w-lg flex-col overflow-y-auto bg-white p-6 shadow-xl">
            <div className="flex items-start justify-between border-b border-stone-200 pb-4">
              <div>
                <h3 className="text-lg font-semibold text-stone-900">
                  {selectedOrder.orderNumber}
                </h3>
                <p className="text-xs text-stone-500">
                  {selectedOrder.shippingAddress.fullName} ·{" "}
                  {selectedOrder.shippingAddress.phone}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                className="rounded-lg border border-stone-200 px-2.5 py-1 text-xs text-stone-600"
              >
                Close
              </button>
            </div>

            <form onSubmit={handleSaveOrder} className="mt-5 space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block text-xs font-medium text-stone-700">
                  Order Status
                  <select
                    value={draftStatus}
                    onChange={(e) => setDraftStatus(e.target.value as OrderStatus)}
                    className="mt-1 w-full rounded-lg border border-stone-200 px-3 py-2 text-sm"
                  >
                    {ORDER_STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="block text-xs font-medium text-stone-700">
                  Payment Status
                  <select
                    value={draftPayment}
                    onChange={(e) =>
                      setDraftPayment(e.target.value as PaymentStatus)
                    }
                    className="mt-1 w-full rounded-lg border border-stone-200 px-3 py-2 text-sm"
                  >
                    {PAYMENT_STATUSES.map((p) => (
                      <option key={p} value={p}>
                        {p}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block text-xs font-medium text-stone-700">
                  Carrier
                  <input
                    type="text"
                    value={draftCarrier}
                    onChange={(e) => setDraftCarrier(e.target.value)}
                    placeholder="e.g. Delhivery, BlueDart"
                    className="mt-1 w-full rounded-lg border border-stone-200 px-3 py-2 text-sm"
                  />
                </label>

                <label className="block text-xs font-medium text-stone-700">
                  Tracking Code
                  <input
                    type="text"
                    value={draftTrackingCode}
                    onChange={(e) => setDraftTrackingCode(e.target.value)}
                    placeholder="AWB / Tracking ID"
                    className="mt-1 w-full rounded-lg border border-stone-200 px-3 py-2 text-sm"
                  />
                </label>
              </div>

              {saveMessage && (
                <p className="rounded-lg bg-stone-100 px-3 py-2 text-xs text-stone-800">
                  {saveMessage}
                </p>
              )}

              <button
                type="submit"
                disabled={saving}
                className="w-full rounded-lg bg-[#1C3516] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#152810] disabled:opacity-60"
              >
                {saving ? "Saving…" : "Update Order"}
              </button>
            </form>

            {/* Line Items */}
            <div className="mt-6 space-y-2.5 border-t border-stone-200 pt-4">
              <h4 className="text-xs font-semibold uppercase tracking-wide text-stone-500">
                Items ({selectedOrder.items.length})
              </h4>
              {selectedOrder.items.map((item, i) => (
                <div
                  key={`${item.product}-${item.variantLabel ?? i}`}
                  className="flex items-center gap-3 text-sm"
                >
                  <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-lg bg-stone-100">
                    <Image
                      src={item.image || "/placeholder.png"}
                      alt={item.name}
                      fill
                      sizes="44px"
                      className="object-cover"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium text-stone-900">{item.name}</p>
                    <p className="text-xs text-stone-500">
                      {item.variantLabel ? `${item.variantLabel} · ` : ""}
                      Qty {item.quantity}
                    </p>
                  </div>
                  <span className="font-medium text-stone-900">
                    {inr.format(item.lineTotal)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}