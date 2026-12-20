/* eslint-disable react-hooks/set-state-in-effect */
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Ban,
  CheckCircle2,
  Eye,
  Loader2,
  Mail,
  MapPin,
  Pencil,
  Phone,
  RefreshCw,
  Search,
  ShieldAlert,
  Users,
  X,
} from "lucide-react";
import { toast } from "sonner";

type CustomerStatus = "active" | "suspended" | "pending_verification";

type CustomerAddress = {
  _id?: string;
  label: "Home" | "Work" | "Other";
  fullName: string;
  phone: string;
  addressLine1: string;
  addressLine2?: string;
  landmark?: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  isDefault: boolean;
};

type CustomerRecord = {
  id: string;
  name: string;
  email: string;
  phone: string;
  profilePhotoUrl: string;
  status: CustomerStatus;
  emailVerified: boolean;
  addresses: CustomerAddress[];
  orderCount: number;
  totalSpent: number;
  lastOrderAt: string | null;
  lastLoginAt: string | null;
  createdAt: string;
};

type CustomerOrderSummary = {
  _id: string;
  orderNumber: string;
  totalAmount: number;
  status: string;
  paymentMethod: string;
  createdAt: string;
};

function formatINR(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

function formatDate(iso: string | null): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function statusBadgeClass(status: CustomerStatus): string {
  if (status === "active") {
    return "border-emerald-200 bg-emerald-50 text-emerald-800";
  }
  if (status === "suspended") {
    return "border-red-200 bg-red-50 text-red-700";
  }
  return "border-amber-200 bg-amber-50 text-amber-800";
}

export default function AdminCustomersPage() {
  const [customers, setCustomers] = useState<CustomerRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | CustomerStatus>("all");
  const [busyId, setBusyId] = useState<string | null>(null);

  // Edit modal state
  const [editing, setEditing] = useState<CustomerRecord | null>(null);
  const [editName, setEditName] = useState("");
  const [editPhone, setEditPhone] = useState("");
  const [editStatus, setEditStatus] = useState<CustomerStatus>("active");
  const [editVerified, setEditVerified] = useState(false);
  const [savingEdit, setSavingEdit] = useState(false);

  // Drawer inspector state
  const [inspected, setInspected] = useState<CustomerRecord | null>(null);
  const [inspectedOrders, setInspectedOrders] = useState<CustomerOrderSummary[]>([]);
  const [loadingDetail, setLoadingDetail] = useState(false);

  const loadCustomers = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (query.trim()) params.set("q", query.trim());
      if (statusFilter !== "all") params.set("status", statusFilter);

      const res = await fetch(`/api/admin/customers?${params.toString()}`, {
        cache: "no-store",
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data?.success) {
        toast.error(data?.message || "Could not load customers.");
        return;
      }
      setCustomers(data.customers ?? []);
    } catch {
      toast.error("Network error while loading customers.");
    } finally {
      setLoading(false);
    }
  }, [query, statusFilter]);

  useEffect(() => {
    loadCustomers();
  }, [loadCustomers]);

  const metrics = useMemo(() => {
    const total = customers.length;
    const active = customers.filter((c) => c.status === "active").length;
    const suspended = customers.filter((c) => c.status === "suspended").length;
    const revenue = customers.reduce((sum, c) => sum + (c.totalSpent || 0), 0);
    return { total, active, suspended, revenue };
  }, [customers]);

  const openEditModal = (customer: CustomerRecord) => {
    setEditing(customer);
    setEditName(customer.name);
    setEditPhone(customer.phone || "");
    setEditStatus(customer.status);
    setEditVerified(customer.emailVerified);
  };

  const openInspector = async (customer: CustomerRecord) => {
    setInspected(customer);
    setInspectedOrders([]);
    setLoadingDetail(true);
    try {
      const res = await fetch(`/api/admin/customers/${customer.id}`, {
        cache: "no-store",
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data?.success) {
        if (data.customer) setInspected(data.customer);
        setInspectedOrders(data.recentOrders ?? []);
      }
    } finally {
      setLoadingDetail(false);
    }
  };

  const handleToggleSuspend = async (customer: CustomerRecord) => {
    const nextStatus: CustomerStatus =
      customer.status === "suspended" ? "active" : "suspended";
    setBusyId(customer.id);
    try {
      const res = await fetch(`/api/admin/customers/${customer.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data?.success) {
        toast.error(data?.message || "Failed to update status.");
        return;
      }
      setCustomers((prev) =>
        prev.map((c) =>
          c.id === customer.id ? { ...c, status: data.customer.status } : c,
        ),
      );
      if (inspected?.id === customer.id) {
        setInspected((prev) =>
          prev ? { ...prev, status: data.customer.status } : prev,
        );
      }
      toast.success(
        nextStatus === "suspended"
          ? `${customer.name} suspended`
          : `${customer.name} reactivated`,
      );
    } finally {
      setBusyId(null);
    }
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSavingEdit(true);
    try {
      const res = await fetch(`/api/admin/customers/${editing.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: editName,
          phone: editPhone,
          status: editStatus,
          emailVerified: editVerified,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data?.success) {
        toast.error(data?.message || "Failed to save customer.");
        return;
      }
      setCustomers((prev) =>
        prev.map((c) =>
          c.id === editing.id
            ? {
                ...c,
                name: data.customer.name,
                phone: data.customer.phone,
                status: data.customer.status,
                emailVerified: data.customer.emailVerified,
              }
            : c,
        ),
      );
      if (inspected?.id === editing.id) {
        setInspected((prev) =>
          prev
            ? {
                ...prev,
                name: data.customer.name,
                phone: data.customer.phone,
                status: data.customer.status,
                emailVerified: data.customer.emailVerified,
              }
            : prev,
        );
      }
      toast.success("Customer updated");
      setEditing(null);
    } finally {
      setSavingEdit(false);
    }
  };

  return (
    <div className="space-y-6 bg-[#FAF9F6] p-6 sm:p-8">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-2xl font-semibold text-[#1C3516] sm:text-3xl">
            Customers
          </h1>
          <p className="mt-1 text-sm text-stone-600">
            Inspect customer accounts, order volume, addresses, and suspension
            status.
          </p>
        </div>
        <button
          type="button"
          onClick={loadCustomers}
          className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl border border-stone-300 bg-white px-4 text-xs font-semibold text-stone-800 hover:border-[#1C3516]/40"
        >
          <RefreshCw className={`size-3.5 ${loading ? "animate-spin" : ""}`} />
          Refresh
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-stone-200 bg-white p-5">
          <div className="flex items-center justify-between text-xs font-semibold text-stone-500 uppercase">
            <span>Total Customers</span>
            <Users className="size-4 text-[#1C3516]" />
          </div>
          <p className="mt-2 font-serif text-2xl font-semibold text-stone-900">
            {metrics.total}
          </p>
        </div>
        <div className="rounded-2xl border border-stone-200 bg-white p-5">
          <div className="flex items-center justify-between text-xs font-semibold text-stone-500 uppercase">
            <span>Active</span>
            <CheckCircle2 className="size-4 text-emerald-700" />
          </div>
          <p className="mt-2 font-serif text-2xl font-semibold text-stone-900">
            {metrics.active}
          </p>
        </div>
        <div className="rounded-2xl border border-stone-200 bg-white p-5">
          <div className="flex items-center justify-between text-xs font-semibold text-stone-500 uppercase">
            <span>Suspended</span>
            <ShieldAlert className="size-4 text-red-700" />
          </div>
          <p className="mt-2 font-serif text-2xl font-semibold text-stone-900">
            {metrics.suspended}
          </p>
        </div>
        <div className="rounded-2xl border border-stone-200 bg-white p-5">
          <div className="text-xs font-semibold text-stone-500 uppercase">
            Lifetime Order Value
          </div>
          <p className="mt-2 font-serif text-2xl font-semibold text-[#1C3516]">
            {formatINR(metrics.revenue)}
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-stone-200 bg-white p-4">
        <div className="relative min-w-[240px] flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-stone-400" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by name, email, or phone..."
            className="h-10 w-full rounded-xl border border-stone-300 pr-3 pl-9 text-sm outline-none focus:border-[#1C3516]"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) =>
            setStatusFilter(e.target.value as "all" | CustomerStatus)
          }
          className="h-10 rounded-xl border border-stone-300 bg-white px-3 text-sm outline-none focus:border-[#1C3516]"
        >
          <option value="all">All Statuses</option>
          <option value="active">Active</option>
          <option value="suspended">Suspended</option>
          <option value="pending_verification">Pending Verification</option>
        </select>
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-3xl border border-stone-200 bg-white shadow-2xs">
        {loading ? (
          <div className="flex items-center justify-center gap-2 py-16 text-sm text-stone-500">
            <Loader2 className="size-4 animate-spin text-[#1C3516]" />
            Loading customers…
          </div>
        ) : customers.length === 0 ? (
          <div className="py-16 text-center text-sm text-stone-500">
            No customers match the current filter.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-stone-100 bg-[#FAF9F5] text-xs font-semibold tracking-wider text-stone-500 uppercase">
                <tr>
                  <th className="px-5 py-3.5">Customer</th>
                  <th className="px-5 py-3.5">Contact</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Orders</th>
                  <th className="px-5 py-3.5 text-right">Spend</th>
                  <th className="px-5 py-3.5">Joined</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {customers.map((c) => {
                  const isBusy = busyId === c.id;
                  return (
                    <tr key={c.id} className="hover:bg-[#FAF9F5]/60">
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-[#1C3516] font-serif text-sm font-semibold text-amber-50">
                            {(c.name || c.email || "U")[0].toUpperCase()}
                          </div>
                          <div>
                            <p className="font-semibold text-stone-900">
                              {c.name}
                            </p>
                            <p className="text-xs text-stone-500">
                              {c.addresses.length}{" "}
                              {c.addresses.length === 1
                                ? "address"
                                : "addresses"}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-4 text-xs text-stone-600">
                        <p>{c.email}</p>
                        {c.phone && <p className="mt-0.5">{c.phone}</p>}
                      </td>
                      <td className="px-5 py-4">
                        <span
                          className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-semibold capitalize ${statusBadgeClass(c.status)}`}
                        >
                          {c.status.replace("_", " ")}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-right font-medium tabular-nums text-stone-900">
                        {c.orderCount}
                      </td>
                      <td className="px-5 py-4 text-right font-semibold tabular-nums text-stone-900">
                        {formatINR(c.totalSpent)}
                      </td>
                      <td className="px-5 py-4 text-xs text-stone-500">
                        {formatDate(c.createdAt)}
                      </td>
                      <td className="px-5 py-4 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => openInspector(c)}
                            aria-label="Inspect customer"
                            className="cursor-pointer rounded-lg border border-stone-200 p-2 text-stone-700 hover:border-[#1C3516]/40 hover:text-[#1C3516]"
                          >
                            <Eye className="size-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => openEditModal(c)}
                            aria-label="Edit customer"
                            className="cursor-pointer rounded-lg border border-stone-200 p-2 text-stone-700 hover:border-[#1C3516]/40 hover:text-[#1C3516]"
                          >
                            <Pencil className="size-3.5" />
                          </button>
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => handleToggleSuspend(c)}
                            className={`inline-flex cursor-pointer items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold disabled:opacity-60 ${
                              c.status === "suspended"
                                ? "bg-[#1C3516] text-white hover:bg-[#244620]"
                                : "border border-red-200 bg-red-50 text-red-700 hover:bg-red-100"
                            }`}
                          >
                            {isBusy ? (
                              <Loader2 className="size-3.5 animate-spin" />
                            ) : (
                              <Ban className="size-3.5" />
                            )}
                            {c.status === "suspended" ? "Activate" : "Suspend"}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Edit Modal */}
      {editing && (
        <div
          onClick={() => setEditing(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/50 p-4"
        >
          <form
            onSubmit={handleSaveEdit}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md space-y-4 rounded-3xl border border-stone-200 bg-white p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-lg font-semibold text-stone-900">
                Edit Customer
              </h2>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="cursor-pointer rounded-lg p-1 text-stone-400 hover:text-stone-800"
              >
                <X className="size-4" />
              </button>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-stone-700">
                Name
              </label>
              <input
                required
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                className="h-10 w-full rounded-xl border border-stone-300 px-3 text-sm outline-none focus:border-[#1C3516]"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-stone-700">
                Phone
              </label>
              <input
                value={editPhone}
                onChange={(e) => setEditPhone(e.target.value)}
                className="h-10 w-full rounded-xl border border-stone-300 px-3 text-sm outline-none focus:border-[#1C3516]"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-stone-700">
                Status
              </label>
              <select
                value={editStatus}
                onChange={(e) => setEditStatus(e.target.value as CustomerStatus)}
                className="h-10 w-full rounded-xl border border-stone-300 bg-white px-3 text-sm outline-none focus:border-[#1C3516]"
              >
                <option value="active">Active</option>
                <option value="suspended">Suspended</option>
                <option value="pending_verification">Pending Verification</option>
              </select>
            </div>

            <label className="flex items-center gap-2 text-xs font-medium text-stone-700">
              <input
                type="checkbox"
                checked={editVerified}
                onChange={(e) => setEditVerified(e.target.checked)}
                className="accent-[#1C3516]"
              />
              Email verified
            </label>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="cursor-pointer rounded-xl border border-stone-300 px-4 py-2 text-xs font-semibold text-stone-700"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={savingEdit}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#1C3516] px-5 py-2 text-xs font-semibold text-white hover:bg-[#244620] disabled:opacity-60"
              >
                {savingEdit && <Loader2 className="size-3.5 animate-spin" />}
                Save Changes
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Customer Detail Drawer */}
      {inspected && (
        <div
          onClick={() => setInspected(null)}
          className="fixed inset-0 z-50 flex justify-end bg-stone-950/40"
        >
          <aside
            onClick={(e) => e.stopPropagation()}
            className="h-full w-full max-w-lg overflow-y-auto bg-white p-6 shadow-2xl"
          >
            <div className="flex items-start justify-between border-b border-stone-100 pb-4">
              <div>
                <h2 className="font-serif text-xl font-semibold text-stone-900">
                  {inspected.name}
                </h2>
                <p className="mt-1 flex items-center gap-1.5 text-xs text-stone-500">
                  <Mail className="size-3.5" />
                  {inspected.email}
                </p>
                {inspected.phone && (
                  <p className="mt-0.5 flex items-center gap-1.5 text-xs text-stone-500">
                    <Phone className="size-3.5" />
                    {inspected.phone}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => setInspected(null)}
                className="cursor-pointer rounded-lg p-1 text-stone-400 hover:text-stone-800"
              >
                <X className="size-5" />
              </button>
            </div>

            <div className="mt-5">
              <h3 className="flex items-center gap-1.5 text-xs font-semibold tracking-wider text-stone-500 uppercase">
                <MapPin className="size-3.5 text-[#1C3516]" />
                Saved Addresses ({inspected.addresses.length})
              </h3>
              <div className="mt-2.5 space-y-2.5">
                {inspected.addresses.length === 0 ? (
                  <p className="text-xs text-stone-500">No addresses saved.</p>
                ) : (
                  inspected.addresses.map((addr, idx) => (
                    <div
                      key={addr._id || idx}
                      className="rounded-2xl border border-stone-200 bg-[#FAF9F5] p-3.5 text-xs text-stone-700"
                    >
                      <p className="font-semibold text-stone-900">
                        {addr.fullName} ·{" "}
                        <span className="uppercase text-[#1C3516]">
                          {addr.label}
                        </span>
                      </p>
                      <p className="mt-1">
                        {addr.addressLine1}
                        {addr.addressLine2 ? `, ${addr.addressLine2}` : ""}
                        <br />
                        {addr.city}, {addr.state} - {addr.postalCode}
                      </p>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="mt-6">
              <h3 className="text-xs font-semibold tracking-wider text-stone-500 uppercase">
                Recent Orders
              </h3>
              {loadingDetail ? (
                <div className="mt-3 flex items-center gap-2 text-xs text-stone-500">
                  <Loader2 className="size-3.5 animate-spin" />
                  Loading orders…
                </div>
              ) : inspectedOrders.length === 0 ? (
                <p className="mt-2 text-xs text-stone-500">No orders yet.</p>
              ) : (
                <div className="mt-2.5 divide-y divide-stone-100 rounded-2xl border border-stone-200">
                  {inspectedOrders.map((o) => (
                    <div
                      key={o._id}
                      className="flex items-center justify-between px-4 py-3 text-xs"
                    >
                      <div>
                        <p className="font-semibold text-stone-900">
                          {o.orderNumber}
                        </p>
                        <p className="text-stone-500">
                          {formatDate(o.createdAt)} · {o.status}
                        </p>
                      </div>
                      <p className="font-semibold tabular-nums text-[#1C3516]">
                        {formatINR(o.totalAmount)}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}