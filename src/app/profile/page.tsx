"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Clock,
  CreditCard,
  FileText,
  KeyRound,
  Leaf,
  Loader2,
  LogOut,
  MapPin,
  Package,
  Phone,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Trash2,
  Truck,
  User,
} from "lucide-react";
import { toast } from "sonner";
import { useCart } from "@/components/cart/CartProvider";
import { openCartDrawer } from "@/components/cart/CartDrawer";

type ProfileTab = "overview" | "orders" | "addresses" | "security";

type SessionUser = {
  id?: string;
  name?: string;
  email?: string;
  phone?: string;
  company?: string;
  gstin?: string;
  createdAt?: string;
};

type AddressItem = {
  _id?: string;
  id?: string;
  label?: string;
  fullName: string;
  phone: string;
  line1: string;
  line2?: string;
  city: string;
  state: string;
  postalCode: string;
  country?: string;
  isDefault?: boolean;
};

type TrackingStage = "Placed" | "Packed" | "Shipped" | "Out for Delivery" | "Delivered";

type PreviewOrder = {
  orderNumber: string;
  dateLabel: string;
  itemSummary: string;
  totalAmount: number;
  stage: TrackingStage;
  carrier: string;
  trackingCode: string;
  destination: string;
};

const TRACKING_STAGES: TrackingStage[] = [
  "Placed",
  "Packed",
  "Shipped",
  "Out for Delivery",
  "Delivered",
];

// Preview tracking cards until GET /api/orders is connected.
const PREVIEW_ORDERS: PreviewOrder[] = [
  {
    orderNumber: "TRM-2026-4092",
    dateLabel: "18 Dec 2026",
    itemSummary: "Areca Leaf Plates (10\") × 500, Kraft Carrybags × 200",
    totalAmount: 4850,
    stage: "Shipped",
    carrier: "BlueDart Enterprise",
    trackingCode: "BD88412095IN",
    destination: "Bhubaneswar, Odisha",
  },
  {
    orderNumber: "TRM-2026-3918",
    dateLabel: "04 Dec 2026",
    itemSummary: "Bamboo Straws, Eco Diaries & Corporate Gift Kits",
    totalAmount: 9240,
    stage: "Delivered",
    carrier: "Delhivery B2B",
    trackingCode: "DL55190234IN",
    destination: "Cuttack, Odisha",
  },
];

function getInitial(user: SessionUser | null): string {
  const raw = user?.name?.trim() || user?.email?.trim() || "";
  return raw ? raw[0].toUpperCase() : "U";
}

function formatINR(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export default function ProfilePage() {
  const router = useRouter();
  const { totalItems, subtotal } = useCart();

  const [activeTab, setActiveTab] = useState<ProfileTab>("overview");
  const [user, setUser] = useState<SessionUser | null>(null);
  const [loadingAuth, setLoadingAuth] = useState(true);

  const [addresses, setAddresses] = useState<AddressItem[]>([]);
  const [loadingAddresses, setLoadingAddresses] = useState(false);
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [savingAddress, setSavingAddress] = useState(false);

  const [addrLabel, setAddrLabel] = useState("Office");
  const [addrName, setAddrName] = useState("");
  const [addrPhone, setAddrPhone] = useState("");
  const [addrLine1, setAddrLine1] = useState("");
  const [addrLine2, setAddrLine2] = useState("");
  const [addrCity, setAddrCity] = useState("");
  const [addrState, setAddrState] = useState("Odisha");
  const [addrPin, setAddrPin] = useState("");
  const [addrDefault, setAddrDefault] = useState(true);

  const [selectedOrderCode, setSelectedOrderCode] = useState<string>(
    PREVIEW_ORDERS[0].orderNumber
  );
  const [loggingOut, setLoggingOut] = useState(false);

  const loadAddresses = useCallback(async () => {
    setLoadingAddresses(true);
    try {
      const res = await fetch("/api/user/addresses", { cache: "no-store" });
      if (!res.ok) return;
      const data = await res.json().catch(() => ({}));
      const list = Array.isArray(data)
        ? data
        : Array.isArray(data?.addresses)
          ? data.addresses
          : [];
      setAddresses(list);
    } catch {
      // Keep UI usable if address endpoint is still evolving
    } finally {
      setLoadingAddresses(false);
    }
  }, []);

  useEffect(() => {
    let active = true;

    async function init() {
      try {
        const res = await fetch("/api/auth/me", { cache: "no-store" });
        const data = await res.json().catch(() => ({}));
        if (!active) return;

        if (!res.ok || !data?.user) {
          router.replace("/login?next=%2Fprofile");
          return;
        }

        setUser(data.user);
        setAddrName(data.user.name || "");
        setAddrPhone(data.user.phone || "");
        await loadAddresses();
      } catch {
        if (active) router.replace("/login?next=%2Fprofile");
      } finally {
        if (active) setLoadingAuth(false);
      }
    }

    init();
    return () => {
      active = false;
    };
  }, [loadAddresses, router]);

  const activeOrder = useMemo(
    () =>
      PREVIEW_ORDERS.find((o) => o.orderNumber === selectedOrderCode) ??
      PREVIEW_ORDERS[0],
    [selectedOrderCode]
  );

  const handleAddAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingAddress(true);
    try {
      const res = await fetch("/api/user/addresses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          label: addrLabel,
          fullName: addrName,
          phone: addrPhone,
          line1: addrLine1,
          line2: addrLine2,
          city: addrCity,
          state: addrState,
          postalCode: addrPin,
          country: "India",
          isDefault: addrDefault,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        toast.error(data?.error || "Could not save address.");
        return;
      }
      toast.success("Delivery address saved.");
      setShowAddressForm(false);
      setAddrLine1("");
      setAddrLine2("");
      setAddrCity("");
      setAddrPin("");
      await loadAddresses();
    } catch {
      toast.error("Network error while saving address.");
    } finally {
      setSavingAddress(false);
    }
  };

  const handleDeleteAddress = async (addressId?: string) => {
    if (!addressId) return;
    try {
      const res = await fetch(
        `/api/user/addresses?id=${encodeURIComponent(addressId)}`,
        { method: "DELETE" }
      );
      if (!res.ok) {
        toast.error("Could not remove address.");
        return;
      }
      setAddresses((prev) =>
        prev.filter((item) => (item._id || item.id) !== addressId)
      );
      toast.success("Address removed.");
    } catch {
      toast.error("Network error while removing address.");
    }
  };

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      toast.success("Signed out.");
      router.push("/login");
      router.refresh();
    } catch {
      toast.error("Could not sign out.");
      setLoggingOut(false);
    }
  };

  if (loadingAuth) {
    return (
      <div className="flex min-h-[65vh] items-center justify-center bg-[#FAF9F6] text-sm text-stone-600">
        <Loader2 className="mr-2.5 size-4 animate-spin text-[#1C3516]" />
        Loading your account…
      </div>
    );
  }

  const navItems: {
    id: ProfileTab;
    label: string;
    icon: typeof User;
    count?: number;
  }[] = [
    { id: "overview", label: "Overview", icon: User },
    {
      id: "orders",
      label: "Orders & Tracking",
      icon: Package,
      count: PREVIEW_ORDERS.length,
    },
    {
      id: "addresses",
      label: "Saved Addresses",
      icon: MapPin,
      count: addresses.length,
    },
    { id: "security", label: "Security & Session", icon: ShieldCheck },
  ];

  return (
    <div className="min-h-[calc(100vh-80px)] bg-[#FAF9F6] py-10 md:py-14">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Account Header Banner */}
        <section className="mb-8 flex flex-col gap-6 rounded-3xl border border-stone-200/80 bg-white p-6 shadow-2xs sm:p-8 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-4 sm:gap-5">
            <div className="flex size-16 shrink-0 items-center justify-center rounded-2xl bg-[#1C3516] font-serif text-2xl font-semibold text-amber-50 shadow-xs">
              {getInitial(user)}
            </div>
            <div>
              <div className="inline-flex items-center gap-1.5 rounded-full bg-[#1C3516]/8 px-3 py-0.5 text-[11px] font-semibold tracking-wider text-[#1C3516] uppercase">
                <Leaf className="size-3" />
                Trumate Account
              </div>
              <h1 className="mt-1.5 font-serif text-2xl font-semibold text-stone-900 sm:text-3xl">
                {user?.name || "Customer Account"}
              </h1>
              <p className="mt-0.5 text-sm text-stone-600">
                {user?.email}
                {user?.phone ? ` · ${user.phone}` : ""}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={openCartDrawer}
              className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-xl border border-stone-300 bg-[#FAF9F5] px-4 text-sm font-semibold text-stone-800 transition hover:border-[#1C3516]/40 hover:text-[#1C3516]"
            >
              <ShoppingBag className="size-4" />
              Cart ({totalItems})
            </button>
            <Link
              href="/checkout"
              className="inline-flex h-11 items-center gap-2 rounded-xl bg-[#1C3516] px-5 text-sm font-semibold text-white transition hover:bg-[#244620]"
            >
              Proceed to Checkout
              <ArrowRight className="size-4" />
            </Link>
          </div>
        </section>

        {/* Main Workspace Grid */}
        <div className="grid gap-8 lg:grid-cols-[260px_1fr]">
          {/* Left Navigation */}
          <aside className="space-y-3">
            <nav
              aria-label="Profile sections"
              className="flex gap-2 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible lg:pb-0"
            >
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveTab(item.id)}
                    className={`flex shrink-0 cursor-pointer items-center justify-between gap-3 rounded-2xl px-4 py-3 text-left text-sm font-semibold transition ${
                      isActive
                        ? "bg-[#1C3516] text-white shadow-xs"
                        : "border border-stone-200/70 bg-white text-stone-700 hover:border-[#1C3516]/30 hover:text-[#1C3516]"
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <Icon className="size-4" />
                      {item.label}
                    </span>
                    {typeof item.count === "number" && (
                      <span
                        className={`rounded-full px-2 py-0.5 text-xs tabular-nums ${
                          isActive
                            ? "bg-white/15 text-amber-50"
                            : "bg-stone-100 text-stone-700"
                        }`}
                      >
                        {item.count}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>

            <div className="hidden rounded-2xl border border-stone-200/70 bg-white p-4 lg:block">
              <p className="text-xs font-semibold tracking-wider text-stone-500 uppercase">
                Need Bulk Pricing?
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-stone-600">
                Request custom packaging quotes or GST invoicing for hospitality
                and retail runs.
              </p>
              <Link
                href="/bulk-orders"
                className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-[#1C3516] hover:underline"
              >
                Explore bulk orders
                <ArrowRight className="size-3.5" />
              </Link>
            </div>
          </aside>

          {/* Right Content Panel */}
          <div className="space-y-6">
            {activeTab === "overview" && (
              <>
                <div className="grid gap-4 sm:grid-cols-3">
                  <div className="rounded-2xl border border-stone-200/80 bg-white p-5">
                    <p className="text-xs font-semibold tracking-wider text-stone-500 uppercase">
                      Active Bag
                    </p>
                    <p className="mt-2 font-serif text-2xl font-semibold text-stone-900">
                      {formatINR(subtotal)}
                    </p>
                    <p className="mt-1 text-xs text-stone-600">
                      {totalItems} {totalItems === 1 ? "item" : "items"} ready
                    </p>
                  </div>

                  <div className="rounded-2xl border border-stone-200/80 bg-white p-5">
                    <p className="text-xs font-semibold tracking-wider text-stone-500 uppercase">
                      Saved Addresses
                    </p>
                    <p className="mt-2 font-serif text-2xl font-semibold text-stone-900">
                      {addresses.length}
                    </p>
                    <button
                      type="button"
                      onClick={() => setActiveTab("addresses")}
                      className="mt-1 cursor-pointer text-xs font-semibold text-[#1C3516] hover:underline"
                    >
                      Manage locations →
                    </button>
                  </div>

                  <div className="rounded-2xl border border-stone-200/80 bg-white p-5">
                    <p className="text-xs font-semibold tracking-wider text-stone-500 uppercase">
                      Order Tracking
                    </p>
                    <p className="mt-2 font-serif text-2xl font-semibold text-[#1C3516]">
                      Live Preview
                    </p>
                    <button
                      type="button"
                      onClick={() => setActiveTab("orders")}
                      className="mt-1 cursor-pointer text-xs font-semibold text-[#1C3516] hover:underline"
                    >
                      Inspect shipments →
                    </button>
                  </div>
                </div>

                <div className="grid gap-6 md:grid-cols-2">
                  <div className="rounded-3xl border border-stone-200/80 bg-white p-6">
                    <div className="flex items-center justify-between">
                      <h2 className="font-serif text-lg font-semibold text-stone-900">
                        Account Details
                      </h2>
                      <button
                        type="button"
                        onClick={() => setActiveTab("security")}
                        className="cursor-pointer text-xs font-semibold text-[#1C3516] hover:underline"
                      >
                        Security
                      </button>
                    </div>
                    <dl className="mt-4 space-y-3 text-sm">
                      <div className="flex items-center justify-between border-b border-stone-100 pb-2.5">
                        <dt className="text-stone-500">Full Name</dt>
                        <dd className="font-medium text-stone-900">
                          {user?.name || "—"}
                        </dd>
                      </div>
                      <div className="flex items-center justify-between border-b border-stone-100 pb-2.5">
                        <dt className="text-stone-500">Email</dt>
                        <dd className="font-medium text-stone-900">
                          {user?.email || "—"}
                        </dd>
                      </div>
                      <div className="flex items-center justify-between">
                        <dt className="text-stone-500">Phone</dt>
                        <dd className="font-medium text-stone-900">
                          {user?.phone || "Not added"}
                        </dd>
                      </div>
                    </dl>
                  </div>

                  <div className="rounded-3xl border border-stone-200/80 bg-white p-6">
                    <div className="flex items-center justify-between">
                      <h2 className="font-serif text-lg font-semibold text-stone-900">
                        Quick Actions
                      </h2>
                    </div>
                    <div className="mt-4 grid gap-2.5">
                      <Link
                        href="/products"
                        className="flex items-center justify-between rounded-xl border border-stone-200 px-4 py-3 text-sm font-medium text-stone-800 transition hover:border-[#1C3516]/40 hover:text-[#1C3516]"
                      >
                        <span className="flex items-center gap-2.5">
                          <Package className="size-4 text-[#1C3516]" />
                          Browse biodegradable catalog
                        </span>
                        <ArrowRight className="size-4 text-stone-400" />
                      </Link>
                      <Link
                        href="/customisation"
                        className="flex items-center justify-between rounded-xl border border-stone-200 px-4 py-3 text-sm font-medium text-stone-800 transition hover:border-[#1C3516]/40 hover:text-[#1C3516]"
                      >
                        <span className="flex items-center gap-2.5">
                          <FileText className="size-4 text-[#1C3516]" />
                          Custom branding &amp; packaging
                        </span>
                        <ArrowRight className="size-4 text-stone-400" />
                      </Link>
                      <button
                        type="button"
                        onClick={() => setActiveTab("orders")}
                        className="flex w-full cursor-pointer items-center justify-between rounded-xl border border-stone-200 px-4 py-3 text-left text-sm font-medium text-stone-800 transition hover:border-[#1C3516]/40 hover:text-[#1C3516]"
                      >
                        <span className="flex items-center gap-2.5">
                          <Truck className="size-4 text-[#1C3516]" />
                          Track recent dispatches
                        </span>
                        <ArrowRight className="size-4 text-stone-400" />
                      </button>
                    </div>
                  </div>
                </div>
              </>
            )}

            {activeTab === "orders" && (
              <div className="space-y-6">
                <div className="rounded-3xl border border-stone-200/80 bg-white p-6">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-100 pb-4">
                    <div>
                      <h2 className="font-serif text-xl font-semibold text-stone-900">
                        Orders &amp; Shipment Tracking
                      </h2>
                      <p className="mt-1 text-xs text-stone-500">
                        Sample tracking layout shown until the live Orders API
                        is connected.
                      </p>
                    </div>
                    <Link
                      href="/products"
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#1C3516] px-4 py-2 text-xs font-semibold text-white hover:bg-[#244620]"
                    >
                      New Order
                      <ArrowRight className="size-3.5" />
                    </Link>
                  </div>

                  {/* Active Shipment Stepper */}
                  <div className="mt-5 rounded-2xl bg-[#FAF9F5] p-5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="text-xs font-semibold tracking-wider text-[#1C3516] uppercase">
                          Tracking {activeOrder.orderNumber}
                        </p>
                        <p className="mt-0.5 text-sm font-semibold text-stone-900">
                          {activeOrder.carrier} · {activeOrder.trackingCode}
                        </p>
                      </div>
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-[#1C3516] px-3 py-1 text-xs font-semibold text-amber-50">
                        <Clock className="size-3.5" />
                        {activeOrder.stage}
                      </span>
                    </div>

                    <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-5">
                      {TRACKING_STAGES.map((stage, idx) => {
                        const currentIdx = TRACKING_STAGES.indexOf(
                          activeOrder.stage
                        );
                        const done = idx <= currentIdx;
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
                                className={`size-3.5 ${
                                  done ? "text-[#1C3516]" : "text-stone-300"
                                }`}
                              />
                              <span>{stage}</span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Order History List */}
                  <div className="mt-5 divide-y divide-stone-100">
                    {PREVIEW_ORDERS.map((order) => {
                      const selected = order.orderNumber === activeOrder.orderNumber;
                      return (
                        <button
                          key={order.orderNumber}
                          type="button"
                          onClick={() => setSelectedOrderCode(order.orderNumber)}
                          className={`flex w-full cursor-pointer flex-col gap-2 py-4 text-left transition sm:flex-row sm:items-center sm:justify-between ${
                            selected ? "bg-[#FAF9F5]/70 px-3 rounded-xl" : "px-1"
                          }`}
                        >
                          <div>
                            <p className="text-sm font-semibold text-stone-900">
                              {order.orderNumber}{" "}
                              <span className="ml-2 text-xs font-normal text-stone-500">
                                {order.dateLabel}
                              </span>
                            </p>
                            <p className="mt-0.5 text-xs text-stone-600">
                              {order.itemSummary}
                            </p>
                          </div>
                          <div className="flex items-center gap-4 sm:text-right">
                            <div>
                              <p className="text-sm font-semibold text-stone-900">
                                {formatINR(order.totalAmount)}
                              </p>
                              <p className="text-xs text-stone-500">
                                {order.destination}
                              </p>
                            </div>
                            <span className="rounded-full border border-[#1C3516]/25 bg-[#1C3516]/8 px-2.5 py-1 text-xs font-semibold text-[#1C3516]">
                              {order.stage}
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {activeTab === "addresses" && (
              <div className="rounded-3xl border border-stone-200/80 bg-white p-6">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-100 pb-4">
                  <div>
                    <h2 className="font-serif text-xl font-semibold text-stone-900">
                      Saved Delivery Addresses
                    </h2>
                    <p className="mt-1 text-xs text-stone-500">
                      Used automatically during checkout and dispatch.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowAddressForm((v) => !v)}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#1C3516] px-4 py-2 text-xs font-semibold text-white hover:bg-[#244620]"
                  >
                    <Plus className="size-4" />
                    {showAddressForm ? "Close Form" : "Add Address"}
                  </button>
                </div>

                {showAddressForm && (
                  <form
                    onSubmit={handleAddAddress}
                    className="mt-5 grid gap-4 rounded-2xl border border-stone-200 bg-[#FAF9F5] p-5 sm:grid-cols-2"
                  >
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-stone-700">
                        Label
                      </label>
                      <input
                        type="text"
                        value={addrLabel}
                        onChange={(e) => setAddrLabel(e.target.value)}
                        placeholder="Office, Kitchen, Warehouse"
                        className="h-10 w-full rounded-xl border border-stone-300 bg-white px-3 text-sm"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-stone-700">
                        Recipient Name
                      </label>
                      <input
                        type="text"
                        required
                        value={addrName}
                        onChange={(e) => setAddrName(e.target.value)}
                        className="h-10 w-full rounded-xl border border-stone-300 bg-white px-3 text-sm"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-stone-700">
                        Phone
                      </label>
                      <input
                        type="tel"
                        required
                        value={addrPhone}
                        onChange={(e) => setAddrPhone(e.target.value)}
                        className="h-10 w-full rounded-xl border border-stone-300 bg-white px-3 text-sm"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-stone-700">
                        PIN Code
                      </label>
                      <input
                        type="text"
                        required
                        value={addrPin}
                        onChange={(e) => setAddrPin(e.target.value)}
                        placeholder="751024"
                        className="h-10 w-full rounded-xl border border-stone-300 bg-white px-3 text-sm"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="mb-1 block text-xs font-semibold text-stone-700">
                        Address Line 1
                      </label>
                      <input
                        type="text"
                        required
                        value={addrLine1}
                        onChange={(e) => setAddrLine1(e.target.value)}
                        placeholder="Street, plot, landmark"
                        className="h-10 w-full rounded-xl border border-stone-300 bg-white px-3 text-sm"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-stone-700">
                        City
                      </label>
                      <input
                        type="text"
                        required
                        value={addrCity}
                        onChange={(e) => setAddrCity(e.target.value)}
                        placeholder="Bhubaneswar"
                        className="h-10 w-full rounded-xl border border-stone-300 bg-white px-3 text-sm"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-stone-700">
                        State
                      </label>
                      <input
                        type="text"
                        required
                        value={addrState}
                        onChange={(e) => setAddrState(e.target.value)}
                        className="h-10 w-full rounded-xl border border-stone-300 bg-white px-3 text-sm"
                      />
                    </div>
                    <label className="flex items-center gap-2 text-xs font-medium text-stone-700 sm:col-span-2">
                      <input
                        type="checkbox"
                        checked={addrDefault}
                        onChange={(e) => setAddrDefault(e.target.checked)}
                        className="accent-[#1C3516]"
                      />
                      Set as default checkout address
                    </label>
                    <div className="flex justify-end gap-2 sm:col-span-2">
                      <button
                        type="button"
                        onClick={() => setShowAddressForm(false)}
                        className="cursor-pointer rounded-xl border border-stone-300 bg-white px-4 py-2 text-xs font-semibold text-stone-700"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        disabled={savingAddress}
                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#1C3516] px-5 py-2 text-xs font-semibold text-white hover:bg-[#244620] disabled:opacity-60"
                      >
                        {savingAddress && (
                          <Loader2 className="size-3.5 animate-spin" />
                        )}
                        Save Address
                      </button>
                    </div>
                  </form>
                )}

                {loadingAddresses ? (
                  <div className="flex items-center gap-2 py-10 text-sm text-stone-500">
                    <Loader2 className="size-4 animate-spin text-[#1C3516]" />
                    Loading addresses…
                  </div>
                ) : addresses.length === 0 ? (
                  <div className="py-10 text-center">
                    <MapPin className="mx-auto size-7 text-stone-400" />
                    <p className="mt-2 text-sm font-medium text-stone-800">
                      No saved addresses yet
                    </p>
                    <p className="mt-1 text-xs text-stone-500">
                      Add a dispatch address above or manage it during checkout.
                    </p>
                  </div>
                ) : (
                  <div className="mt-5 grid gap-4 md:grid-cols-2">
                    {addresses.map((addr, i) => {
                      const id = addr._id || addr.id || String(i);
                      return (
                        <div
                          key={id}
                          className="flex flex-col justify-between rounded-2xl border border-stone-200 p-4"
                        >
                          <div>
                            <div className="flex items-center justify-between gap-2">
                              <span className="inline-flex items-center gap-1.5 text-xs font-bold tracking-wider text-[#1C3516] uppercase">
                                <Building2 className="size-3.5" />
                                {addr.label || "Address"}
                              </span>
                              {addr.isDefault && (
                                <span className="rounded-full bg-[#1C3516]/10 px-2.5 py-0.5 text-[11px] font-semibold text-[#1C3516]">
                                  Default
                                </span>
                              )}
                            </div>
                            <p className="mt-2 text-sm font-semibold text-stone-900">
                              {addr.fullName}
                            </p>
                            <p className="mt-1 text-xs leading-relaxed text-stone-600">
                              {addr.line1}
                              {addr.line2 ? `, ${addr.line2}` : ""}
                              <br />
                              {addr.city}, {addr.state} – {addr.postalCode}
                            </p>
                            <p className="mt-2 inline-flex items-center gap-1 text-xs text-stone-500">
                              <Phone className="size-3" />
                              {addr.phone}
                            </p>
                          </div>

                          <div className="mt-4 flex justify-end border-t border-stone-100 pt-3">
                            <button
                              type="button"
                              onClick={() => handleDeleteAddress(addr._id || addr.id)}
                              className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-red-700 hover:underline"
                            >
                              <Trash2 className="size-3.5" />
                              Remove
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {activeTab === "security" && (
              <div className="space-y-4 rounded-3xl border border-stone-200/80 bg-white p-6">
                <h2 className="font-serif text-xl font-semibold text-stone-900">
                  Security &amp; Session
                </h2>
                <p className="text-sm text-stone-600">
                  Your account uses an isolated{" "}
                  <code className="rounded bg-stone-100 px-1.5 py-0.5 text-xs">
                    trumate_user_session
                  </code>{" "}
                  cookie separate from admin access.
                </p>

                <div className="grid gap-3 pt-2 sm:grid-cols-2">
                  <div className="rounded-2xl border border-stone-200 p-4">
                    <div className="flex items-center gap-2 text-sm font-semibold text-stone-900">
                      <KeyRound className="size-4 text-[#1C3516]" />
                      Password Protection
                    </div>
                    <p className="mt-1 text-xs text-stone-500">
                      Hashed with Scrypt. Contact support if you need a manual
                      reset.
                    </p>
                  </div>
                  <div className="rounded-2xl border border-stone-200 p-4">
                    <div className="flex items-center gap-2 text-sm font-semibold text-stone-900">
                      <CreditCard className="size-4 text-[#1C3516]" />
                      Billing &amp; GST
                    </div>
                    <p className="mt-1 text-xs text-stone-500">
                      Invoices and bulk terms are issued per confirmed order.
                    </p>
                  </div>
                </div>

                <div className="border-t border-stone-100 pt-5">
                  <button
                    type="button"
                    disabled={loggingOut}
                    onClick={handleLogout}
                    className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-5 py-2.5 text-sm font-semibold text-red-700 transition hover:bg-red-100 disabled:opacity-60"
                  >
                    {loggingOut ? (
                      <Loader2 className="size-4 animate-spin" />
                    ) : (
                      <LogOut className="size-4" />
                    )}
                    Sign out of this device
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}