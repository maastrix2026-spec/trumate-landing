"use client";

import React, { useEffect, useState } from "react";
import {
  Clock,
  PackagePlus,
  RefreshCw,
  CreditCard,
  Truck,
  FileText,
  AlertCircle,
} from "lucide-react";

export type OrderActivityAction =
  | "CREATED"
  | "STATUS_CHANGED"
  | "PAYMENT_CHANGED"
  | "TRACKING_UPDATED"
  | "NOTE_UPDATED";

export interface OrderActivityItem {
  id: string;
  orderId: string;
  orderNumber: string;
  action: OrderActivityAction | string;
  actorType?: "admin" | "customer" | "system" | string;
  actorEmail?: string;
  from?: string;
  to?: string;
  note?: string;
  createdAt: string;
}

interface OrderActivityLogProps {
  orderId: string;
  refreshKey?: number; // bump after PATCH succeeds to re-fetch live
}

const ACTION_META: Record<
  string,
  { label: string; icon: React.ComponentType<{ className?: string }>; badge: string }
> = {
  CREATED: {
    label: "Order Created",
    icon: PackagePlus,
    badge: "border-emerald-200 bg-emerald-50 text-emerald-800",
  },
  STATUS_CHANGED: {
    label: "Status Updated",
    icon: RefreshCw,
    badge: "border-[#1C3516]/25 bg-[#1C3516]/5 text-[#1C3516]",
  },
  PAYMENT_CHANGED: {
    label: "Payment Updated",
    icon: CreditCard,
    badge: "border-amber-200 bg-amber-50 text-amber-800",
  },
  TRACKING_UPDATED: {
    label: "Tracking Updated",
    icon: Truck,
    badge: "border-sky-200 bg-sky-50 text-sky-800",
  },
  NOTE_UPDATED: {
    label: "Note Updated",
    icon: FileText,
    badge: "border-stone-200 bg-stone-100 text-stone-700",
  },
};

const dateFmt = new Intl.DateTimeFormat("en-IN", {
  day: "2-digit",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});

export default function OrderActivityLog({
  orderId,
  refreshKey = 0,
}: OrderActivityLogProps) {
  const [items, setItems] = useState<OrderActivityItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const controller = new AbortController();

    async function load() {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(
          `/api/admin/orders/${encodeURIComponent(orderId)}/activity`,
          { signal: controller.signal, cache: "no-store" },
        );
        const data = await res.json();
        if (!res.ok || !data?.success) {
          throw new Error(data?.message || "Failed to load activity log.");
        }
        if (active) setItems(data.activities ?? []);
      } catch (err) {
        if (!active || (err as { name?: string })?.name === "AbortError") return;
        setError(err instanceof Error ? err.message : "Unable to load activity.");
      } finally {
        if (active) setLoading(false);
      }
    }

    load();
    return () => {
      active = false;
      controller.abort();
    };
  }, [orderId, refreshKey]);

  if (loading) {
    return (
      <div className="space-y-3 py-2">
        {[0, 1, 2].map((n) => (
          <div
            key={n}
            className="h-14 animate-pulse rounded-lg border border-stone-200 bg-stone-50"
          />
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-xs text-red-700">
        <AlertCircle className="h-4 w-4 shrink-0" />
        <span>{error}</span>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <p className="rounded-lg border border-dashed border-stone-200 px-4 py-6 text-center text-xs text-stone-500">
        No activity recorded for this order yet.
      </p>
    );
  }

  return (
    <ol className="relative space-y-4 border-l border-stone-200 pl-5">
      {items.map((entry) => {
        const meta = ACTION_META[entry.action] ?? {
          label: entry.action,
          icon: Clock,
          badge: "border-stone-200 bg-stone-50 text-stone-700",
        };
        const Icon = meta.icon;

        return (
          <li key={entry.id} className="relative">
            <span className="absolute -left-[29px] top-1 flex h-5 w-5 items-center justify-center rounded-full border border-stone-200 bg-white text-stone-700">
              <Icon className="h-3 w-3" />
            </span>

            <div className="rounded-lg border border-stone-200/90 bg-white p-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span
                  className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-semibold ${meta.badge}`}
                >
                  {meta.label}
                </span>
                <time className="text-[11px] tabular-nums text-stone-500">
                  {dateFmt.format(new Date(entry.createdAt))}
                </time>
              </div>

              {(entry.from || entry.to) && (
                <p className="mt-1.5 text-xs text-stone-700">
                  {entry.from ? (
                    <span className="rounded bg-stone-100 px-1.5 py-0.5 font-mono text-[11px] text-stone-500 line-through">
                      {entry.from}
                    </span>
                  ) : null}
                  {entry.from && entry.to ? (
                    <span className="mx-1.5 text-stone-400">→</span>
                  ) : null}
                  {entry.to ? (
                    <span className="rounded bg-[#1C3516]/10 px-1.5 py-0.5 font-mono text-[11px] font-semibold text-[#1C3516]">
                      {entry.to}
                    </span>
                  ) : null}
                </p>
              )}

              {entry.note && (
                <p className="mt-1 text-xs text-stone-600">{entry.note}</p>
              )}

              <p className="mt-1.5 text-[11px] text-stone-400">
                By {entry.actorType || "system"}
                {entry.actorEmail ? ` · ${entry.actorEmail}` : ""}
              </p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}