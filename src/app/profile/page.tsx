/* eslint-disable react-hooks/set-state-in-effect */
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Clock,
  CreditCard,
  FileText,
  HeadphonesIcon,
  KeyRound,
  Leaf,
  Loader2,
  LogOut,
  Mail,
  Pencil,
  MapPin,
  Package,
  Phone,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Trash2,
  Truck,
  User,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { useCart } from "@/components/cart/CartProvider";
import { openCartDrawer } from "@/components/cart/CartDrawer";

type ProfileTab = "overview" | "orders" | "addresses" | "security";
export const dynamic = "force-dynamic";

type SessionUser = {
  id?: string;
  name?: string;
  email?: string;
  phone?: string;
  company?: string;
  gstin?: string;
  createdAt?: string;
};

type EditAddressForm = {
  label: "Home" | "Work" | "Other";
  fullName: string;
  phone: string;
  addressLine1: string;
  addressLine2: string;
  landmark: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  isDefault: boolean;
};

type AddressItem = {
  _id?: string;
  id?: string;
  label?: string;
  fullName: string;
  phone: string;
  addressLine1?: string;
  addressLine2?: string;
  landmark?: string;
  line1?: string;
  line2?: string;
  city: string;
  state: string;
  postalCode: string;
  country?: string;
  isDefault?: boolean;
};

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

type LiveOrder = {
  _id: string;
  orderNumber: string;
  items: OrderItemRecord[];
  shippingAddress: ShippingAddressRecord;
  subtotal: number;
  shippingFee: number;
  taxAmount: number;
  totalAmount: number;
  paymentMethod: string;
  paymentStatus: string;
  status: OrderStatus;
  tracking?: {
    carrier?: string;
    trackingCode?: string;
    updatedAt?: string;
  };
  createdAt: string;
};

const TRACKING_STAGES: OrderStatus[] = [
  "Confirmed",
  "Packed",
  "Shipped",
  "Out for Delivery",
  "Delivered",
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

function formatOrderDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function getStageIndex(status: OrderStatus): number {
  if (status === "Pending") return 0;
  if (status === "Cancelled") return -1;
  const idx = TRACKING_STAGES.indexOf(status);
  return idx === -1 ? 0 : idx;
}

export default function ProfilePage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { totalItems, subtotal } = useCart();

  const initialTabParam = searchParams.get("tab");
  const initialTab: ProfileTab =
    initialTabParam === "orders" ||
    initialTabParam === "addresses" ||
    initialTabParam === "security"
      ? initialTabParam
      : "overview";

  const [activeTab, setActiveTab] = useState<ProfileTab>(initialTab);
  const [user, setUser] = useState<SessionUser | null>(null);
  const [loadingAuth, setLoadingAuth] = useState(true);

  const [orders, setOrders] = useState<LiveOrder[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(false);
  const [ordersError, setOrdersError] = useState<string | null>(null);
  const [selectedOrderId, setSelectedOrderId] = useState<string>("");

  const [addresses, setAddresses] = useState<AddressItem[]>([]);
  const [loadingAddresses, setLoadingAddresses] = useState(false);
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [savingAddress, setSavingAddress] = useState(false);

  const [editingAddressId, setEditingAddressId] = useState<string | null>(null);
  const [editAddressForm, setEditAddressForm] = useState<EditAddressForm>({
    label: "Home",
    fullName: "",
    phone: "",
    addressLine1: "",
    addressLine2: "",
    landmark: "",
    city: "",
    state: "Odisha",
    postalCode: "",
    country: "India",
    isDefault: false,
  });

  const [savingEditAddress, setSavingEditAddress] = useState(false);

  const [addrLabel, setAddrLabel] = useState("Office");
  const [addrName, setAddrName] = useState("");
  const [addrPhone, setAddrPhone] = useState("");
  const [addrLine1, setAddrLine1] = useState("");
  const [addrLine2, setAddrLine2] = useState("");
  const [addrCity, setAddrCity] = useState("");
  const [addrState, setAddrState] = useState("Odisha");
  const [addrPin, setAddrPin] = useState("");
  const [addrDefault, setAddrDefault] = useState(true);

  const [supportOpen, setSupportOpen] = useState(false);
  const [supportOrderRef, setSupportOrderRef] = useState("");
  const [loggingOut, setLoggingOut] = useState(false);

  const normalizeAddressLabel = (raw?: string): "Home" | "Work" | "Other" => {
    if (raw === "Work" || raw === "Other") return raw;
    return "Home";
  };

  const openEditAddressModal = (addr: AddressItem) => {
    const id = addr._id || addr.id;
    if (!id) {
      toast.error("Missing address ID.");
      return;
    }
    const extended = addr as AddressItem & {
      addressLine1?: string;
      addressLine2?: string;
      landmark?: string;
    };
    setEditingAddressId(id);
    setEditAddressForm({
      label: normalizeAddressLabel(addr.label),
      fullName: addr.fullName || "",
      phone: addr.phone || "",
      addressLine1: extended.addressLine1 || addr.line1 || "",
      addressLine2: extended.addressLine2 || addr.line2 || "",
      landmark: extended.landmark || "",
      city: addr.city || "",
      state: addr.state || "Odisha",
      postalCode: addr.postalCode || "",
      country: addr.country || "India",
      isDefault: Boolean(addr.isDefault),
    });
  };

  const handleSaveAddressEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingAddressId || savingEditAddress) return;

    setSavingEditAddress(true);
    try {
      const res = await fetch(
        `/api/user/addresses/${encodeURIComponent(editingAddressId)}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(editAddressForm),
        },
      );
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        toast.error(data?.error || "Could not update address.");
        return;
      }

      if (Array.isArray(data?.addresses)) {
        setAddresses(data.addresses);
      } else {
        await loadAddresses();
      }
      toast.success("Delivery address updated.");
      setEditingAddressId(null);
    } catch {
      toast.error("Network error while updating address.");
    } finally {
      setSavingEditAddress(false);
    }
  };

  useEffect(() => {
    const tab = searchParams.get("tab");
    if (
      tab === "overview" ||
      tab === "orders" ||
      tab === "addresses" ||
      tab === "security"
    ) {
      setActiveTab(tab);
    }
  }, [searchParams]);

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

  const loadOrders = useCallback(async () => {
    setLoadingOrders(true);
    setOrdersError(null);
    try {
      const res = await fetch("/api/orders", { cache: "no-store" });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setOrdersError(data?.error || "Could not load orders.");
        return;
      }
      const list: LiveOrder[] = Array.isArray(data?.orders) ? data.orders : [];
      setOrders(list);
      if (list.length > 0) {
        setSelectedOrderId((prev) =>
          prev && list.some((o) => o._id === prev) ? prev : list[0]._id,
        );
      }
    } catch {
      setOrdersError("Network error while loading orders.");
    } finally {
      setLoadingOrders(false);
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
        await Promise.all([loadAddresses(), loadOrders()]);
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
  }, [loadAddresses, loadOrders, router]);

  const activeOrder = useMemo(
    () => orders.find((o) => o._id === selectedOrderId) ?? orders[0] ?? null,
    [orders, selectedOrderId],
  );

  const openSupportModal = (orderNumber?: string) => {
    setSupportOrderRef(orderNumber || activeOrder?.orderNumber || "");
    setSupportOpen(true);
  };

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
        { method: "DELETE" },
      );
      if (!res.ok) {
        toast.error("Could not remove address.");
        return;
      }
      setAddresses((prev) =>
        prev.filter((item) => (item._id || item.id) !== addressId),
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
      count: orders.length,
    },
    {
      id: "addresses",
      label: "Saved Addresses",
      icon: MapPin,
      count: addresses.length,
    },
    { id: "security", label: "Security & Session", icon: ShieldCheck },
  ];

  const supportMailHref = `mailto:support@trumategroup.com?subject=${encodeURIComponent(
    supportOrderRef
      ? `Order Support — ${supportOrderRef}`
      : "Trumate Customer Support",
  )}`;

  return (
    <div className="min-h-[calc(100vh-80px)] bg-[#FAF9F6] py-10 md:py-14">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Account Header Banner */}
        <section className="mb-8 flex flex-col gap-6 rounded-3xl border border-stone-200/80 bg-white p-6 shadow-2xs sm:p-8 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-4 sm:gap-5">
            <div className="flex size-16 shrink-0 items-center justify-center rounded-2xl bg-[#1C3516] text-2xl font-semibold text-amber-50 shadow-xs">
              {getInitial(user)}
            </div>
            <div>
              <div className="inline-flex items-center gap-1.5 rounded-full bg-[#1C3516]/8 px-3 py-0.5 text-[11px] font-semibold tracking-wider text-[#1C3516] uppercase">
                <Leaf className="size-3" />
                Trumate Account
              </div>
              <h1 className="mt-1.5 text-2xl font-semibold text-stone-900 sm:text-3xl">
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
              onClick={() => openSupportModal()}
              className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-xl border border-stone-300 bg-white px-4 text-sm font-semibold text-stone-800 transition hover:border-[#1C3516]/40 hover:text-[#1C3516]"
            >
              <HeadphonesIcon className="size-4 text-[#1C3516]" />
              Customer Support
            </button>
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
              <button
                type="button"
                onClick={() => openSupportModal()}
                className="mt-3 flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-stone-200 bg-[#FAF9F5] px-3 py-2 text-xs font-semibold text-[#1C3516] transition hover:border-[#1C3516]/40"
              >
                <HeadphonesIcon className="size-3.5" />
                Customer Support
              </button>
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
                    <p className="mt-2 text-2xl font-semibold text-stone-900">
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
                    <p className="mt-2 text-2xl font-semibold text-stone-900">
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
                      Total Orders
                    </p>
                    <p className="mt-2 text-2xl font-semibold text-[#1C3516]">
                      {orders.length}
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
                        Live orders synced directly from your Trumate account.
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => openSupportModal()}
                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-stone-300 bg-white px-3.5 py-2 text-xs font-semibold text-stone-800 hover:border-[#1C3516]/40 hover:text-[#1C3516]"
                      >
                        <HeadphonesIcon className="size-3.5 text-[#1C3516]" />
                        Customer Support
                      </button>
                      <Link
                        href="/products"
                        className="inline-flex items-center gap-1.5 rounded-xl bg-[#1C3516] px-4 py-2 text-xs font-semibold text-white hover:bg-[#244620]"
                      >
                        New Order
                        <ArrowRight className="size-3.5" />
                      </Link>
                    </div>
                  </div>

                  {loadingOrders ? (
                    <div className="flex items-center gap-2 py-12 text-sm text-stone-500">
                      <Loader2 className="size-4 animate-spin text-[#1C3516]" />
                      Loading your orders…
                    </div>
                  ) : ordersError ? (
                    <div className="mt-5 rounded-2xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">
                      <p className="font-semibold">{ordersError}</p>
                      <button
                        type="button"
                        onClick={loadOrders}
                        className="mt-3 cursor-pointer rounded-lg bg-red-700 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-red-800"
                      >
                        Retry
                      </button>
                    </div>
                  ) : orders.length === 0 ? (
                    <div className="mt-5 rounded-2xl border border-dashed border-stone-300 bg-[#FAF9F5] px-6 py-12 text-center">
                      <Package className="mx-auto size-8 text-stone-400" />
                      <p className="mt-3 text-base font-semibold text-stone-900">
                        No orders placed yet
                      </p>
                      <p className="mt-1 text-xs text-stone-500">
                        Once you place an order at checkout, live tracking will
                        appear here.
                      </p>
                      <Link
                        href="/products"
                        className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-[#1C3516] px-4 py-2 text-xs font-semibold text-white hover:bg-[#244620]"
                      >
                        Browse Products
                        <ArrowRight className="size-3.5" />
                      </Link>
                    </div>
                  ) : (
                    <>
                      {/* Active Shipment Stepper */}
                      {activeOrder && (
                        <div className="mt-5 rounded-2xl bg-[#FAF9F5] p-5">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div>
                              <p className="text-xs font-semibold tracking-wider text-[#1C3516] uppercase">
                                Tracking {activeOrder.orderNumber}
                              </p>
                              <p className="mt-0.5 text-sm font-semibold text-stone-900">
                                {activeOrder.tracking?.carrier ||
                                  "Trumate Dispatch"}
                                {activeOrder.tracking?.trackingCode
                                  ? ` · ${activeOrder.tracking.trackingCode}`
                                  : ` · ${activeOrder.paymentMethod}`}
                              </p>
                            </div>
                            <div className="flex flex-wrap items-center gap-2">
                              <Link
                                href={`/orders/${activeOrder._id}`}
                                className="inline-flex items-center gap-1 rounded-full border border-[#1C3516]/25 bg-white px-3 py-1 text-xs font-semibold text-[#1C3516] transition hover:border-[#1C3516]/50 hover:bg-[#1C3516]/5"
                              >
                                View Details
                                <ArrowRight className="size-3" />
                              </Link>
                              <button
                                type="button"
                                onClick={() =>
                                  openSupportModal(activeOrder.orderNumber)
                                }
                                className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-stone-300 bg-white px-3 py-1 text-xs font-semibold text-stone-700 hover:border-[#1C3516]/40 hover:text-[#1C3516]"
                              >
                                <HeadphonesIcon className="size-3" />
                                Support
                              </button>
                              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#1C3516] px-3 py-1 text-xs font-semibold text-amber-50">
                                <Clock className="size-3.5" />
                                {activeOrder.status}
                              </span>
                            </div>
                          </div>

                          <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-5">
                            {TRACKING_STAGES.map((stage, idx) => {
                              const currentIdx = getStageIndex(
                                activeOrder.status,
                              );
                              const done =
                                activeOrder.status !== "Cancelled" &&
                                idx <= currentIdx;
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
                                        done
                                          ? "text-[#1C3516]"
                                          : "text-stone-300"
                                      }`}
                                    />
                                    <span>{stage}</span>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      )}

                      {/* Order History List */}
                      <div className="mt-5 divide-y divide-stone-100">
                        {orders.map((order) => {
                          const selected = order._id === activeOrder?._id;
                          const itemSummary = order.items
                            .map(
                              (i) =>
                                `${i.name}${i.variantLabel ? ` (${i.variantLabel})` : ""} × ${i.quantity}`,
                            )
                            .join(", ");
                          return (
                            <div
                              key={order._id}
                              role="button"
                              tabIndex={0}
                              onClick={() => setSelectedOrderId(order._id)}
                              onKeyDown={(e) => {
                                if (e.key === "Enter" || e.key === " ") {
                                  e.preventDefault();
                                  setSelectedOrderId(order._id);
                                }
                              }}
                              className={`flex w-full cursor-pointer flex-col gap-2 py-4 text-left transition sm:flex-row sm:items-center sm:justify-between ${
                                selected
                                  ? "rounded-xl bg-[#FAF9F5]/70 px-3"
                                  : "px-1"
                              }`}
                            >
                              <div>
                                <p className="text-sm font-semibold text-stone-900">
                                  {order.orderNumber}{" "}
                                  <span className="ml-2 text-xs font-normal text-stone-500">
                                    {formatOrderDate(order.createdAt)}
                                  </span>
                                </p>
                                <p className="mt-0.5 line-clamp-1 text-xs text-stone-600">
                                  {itemSummary}
                                </p>
                              </div>
                              <div className="flex flex-wrap items-center gap-3 sm:text-right">
                                <div>
                                  <p className="text-sm font-semibold text-stone-900">
                                    {formatINR(order.totalAmount)}
                                  </p>
                                  <p className="text-xs text-stone-500">
                                    {order.shippingAddress?.city},{" "}
                                    {order.shippingAddress?.state}
                                  </p>
                                </div>
                                <span className="rounded-full border border-[#1C3516]/25 bg-[#1C3516]/8 px-2.5 py-1 text-xs font-semibold text-[#1C3516]">
                                  {order.status}
                                </span>
                                <Link
                                  href={`/orders/${order._id}`}
                                  onClick={(e) => e.stopPropagation()}
                                  className="inline-flex items-center gap-1 rounded-lg border border-stone-200 bg-white px-2.5 py-1 text-xs font-semibold text-[#1C3516] transition hover:border-[#1C3516]/40 hover:bg-[#FAF9F5]"
                                >
                                  Details
                                  <ArrowRight className="size-3" />
                                </Link>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </>
                  )}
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
                      const line1 = addr.addressLine1 ?? addr.line1 ?? "";
                      const line2 = addr.addressLine2 ?? addr.line2 ?? "";
                      const landmark = addr.landmark ?? "";
                      return (
                        <div
                          key={id}
                          className="group relative flex flex-col justify-between rounded-2xl border border-stone-200 p-4 transition hover:border-[#1C3516]/35 hover:bg-[#FAF9F5]/60"
                        >
                          <button
                            type="button"
                            onClick={() => openEditAddressModal(addr)}
                            aria-label={`Edit ${addr.label || "address"}`}
                            className="absolute top-3 right-3 inline-flex size-8 cursor-pointer items-center justify-center rounded-lg border border-stone-200 bg-white text-stone-600 opacity-0 shadow-2xs transition group-hover:opacity-100 hover:border-[#1C3516]/40 hover:text-[#1C3516] focus:opacity-100 focus-visible:outline-2 focus-visible:outline-[#1C3516]"
                          >
                            <Pencil className="size-3.5" />
                          </button>

                          <div className="pr-9">
                            <div className="flex items-center gap-2">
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
                              {line1}
                              {line2 ? `, ${line2}` : ""}
                              {landmark ? ` · ${landmark}` : ""}
                              <br />
                              {addr.city}, {addr.state} – {addr.postalCode}
                              {addr.country ? `, ${addr.country}` : ""}
                            </p>
                            <p className="mt-2 inline-flex items-center gap-1 text-xs text-stone-500">
                              <Phone className="size-3" />
                              {addr.phone}
                            </p>
                          </div>

                          <div className="mt-4 flex justify-end border-t border-stone-100 pt-3">
                            <button
                              type="button"
                              onClick={() =>
                                handleDeleteAddress(addr._id || addr.id)
                              }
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

      {/* Customer Support Modal */}
      {supportOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Customer support"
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
                    Customer Support
                  </h2>
                  <p className="text-xs text-stone-500">
                    {supportOrderRef
                      ? `Reference: ${supportOrderRef}`
                      : "Order, dispatch & GST invoice help"}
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

      {editingAddressId && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Edit delivery address"
          onClick={() => !savingEditAddress && setEditingAddressId(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/50 p-4 backdrop-blur-[2px]"
        >
          <form
            onSubmit={handleSaveAddressEdit}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl border border-stone-200 bg-white p-6 shadow-2xl"
          >
            <div className="flex items-start justify-between border-b border-stone-100 pb-4">
              <div>
                <h2 className="font-serif text-lg font-semibold text-stone-900">
                  Edit Delivery Address
                </h2>
                <p className="text-xs text-stone-500">
                  Update recipient, dispatch location, or default selection.
                </p>
              </div>
              <button
                type="button"
                disabled={savingEditAddress}
                onClick={() => setEditingAddressId(null)}
                aria-label="Close edit address dialog"
                className="cursor-pointer rounded-xl p-1.5 text-stone-500 hover:bg-stone-100 hover:text-stone-900"
              >
                <X className="size-5" />
              </button>
            </div>

            <div className="mt-4 grid gap-3.5 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-stone-700">
                  Label
                </label>
                <select
                  value={editAddressForm.label}
                  onChange={(e) =>
                    setEditAddressForm((prev) => ({
                      ...prev,
                      label: normalizeAddressLabel(e.target.value),
                    }))
                  }
                  className="h-10 w-full rounded-xl border border-stone-300 bg-white px-3 text-sm"
                >
                  <option value="Home">Home</option>
                  <option value="Work">Work</option>
                  <option value="Other">Other</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-stone-700">
                  Recipient Name
                </label>
                <input
                  type="text"
                  required
                  value={editAddressForm.fullName}
                  onChange={(e) =>
                    setEditAddressForm((prev) => ({
                      ...prev,
                      fullName: e.target.value,
                    }))
                  }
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
                  value={editAddressForm.phone}
                  onChange={(e) =>
                    setEditAddressForm((prev) => ({
                      ...prev,
                      phone: e.target.value,
                    }))
                  }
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
                  value={editAddressForm.postalCode}
                  onChange={(e) =>
                    setEditAddressForm((prev) => ({
                      ...prev,
                      postalCode: e.target.value,
                    }))
                  }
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
                  value={editAddressForm.addressLine1}
                  onChange={(e) =>
                    setEditAddressForm((prev) => ({
                      ...prev,
                      addressLine1: e.target.value,
                    }))
                  }
                  className="h-10 w-full rounded-xl border border-stone-300 bg-white px-3 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-stone-700">
                  Address Line 2
                </label>
                <input
                  type="text"
                  value={editAddressForm.addressLine2}
                  onChange={(e) =>
                    setEditAddressForm((prev) => ({
                      ...prev,
                      addressLine2: e.target.value,
                    }))
                  }
                  className="h-10 w-full rounded-xl border border-stone-300 bg-white px-3 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-stone-700">
                  Landmark
                </label>
                <input
                  type="text"
                  value={editAddressForm.landmark}
                  onChange={(e) =>
                    setEditAddressForm((prev) => ({
                      ...prev,
                      landmark: e.target.value,
                    }))
                  }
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
                  value={editAddressForm.city}
                  onChange={(e) =>
                    setEditAddressForm((prev) => ({
                      ...prev,
                      city: e.target.value,
                    }))
                  }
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
                  value={editAddressForm.state}
                  onChange={(e) =>
                    setEditAddressForm((prev) => ({
                      ...prev,
                      state: e.target.value,
                    }))
                  }
                  className="h-10 w-full rounded-xl border border-stone-300 bg-white px-3 text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold text-stone-700">
                  Country
                </label>
                <input
                  type="text"
                  required
                  value={editAddressForm.country}
                  onChange={(e) =>
                    setEditAddressForm((prev) => ({
                      ...prev,
                      country: e.target.value,
                    }))
                  }
                  className="h-10 w-full rounded-xl border border-stone-300 bg-white px-3 text-sm"
                />
              </div>
              <label className="flex items-center gap-2 text-xs font-medium text-stone-700 sm:col-span-2">
                <input
                  type="checkbox"
                  checked={editAddressForm.isDefault}
                  onChange={(e) =>
                    setEditAddressForm((prev) => ({
                      ...prev,
                      isDefault: e.target.checked,
                    }))
                  }
                  className="accent-[#1C3516]"
                />
                Set as default checkout address
              </label>
            </div>

            <div className="mt-6 flex justify-end gap-2 border-t border-stone-100 pt-4">
              <button
                type="button"
                disabled={savingEditAddress}
                onClick={() => setEditingAddressId(null)}
                className="cursor-pointer rounded-xl border border-stone-300 bg-white px-4 py-2 text-xs font-semibold text-stone-700"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={savingEditAddress}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#1C3516] px-5 py-2 text-xs font-semibold text-white hover:bg-[#244620] disabled:opacity-60"
              >
                {savingEditAddress && (
                  <Loader2 className="size-3.5 animate-spin" />
                )}
                Save Changes
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
