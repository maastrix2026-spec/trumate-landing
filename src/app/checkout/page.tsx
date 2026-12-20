"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  MapPin,
  Plus,
  ShoppingBag,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { useCart } from "@/components/cart/CartProvider";

type AddressLabel = "Home" | "Work" | "Other";

type Address = {
  _id: string;
  label: AddressLabel;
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

type User = {
  id: string;
  name: string;
  email: string;
  addresses: Address[];
};

const EMPTY_FORM = {
  label: "Home" as AddressLabel,
  fullName: "",
  phone: "",
  addressLine1: "",
  addressLine2: "",
  landmark: "",
  city: "Bhubaneswar",
  state: "Odisha",
  postalCode: "",
  country: "India",
  isDefault: false,
};

export default function CheckoutPage() {
  const router = useRouter();
  const { items, subtotal, totalItems, clearCart } = useCart();

  const [user, setUser] = useState<User | null>(null);
  const [loadingUser, setLoadingUser] = useState(true);
  const [selectedAddressId, setSelectedAddressId] = useState<string>("");
  const [showNewForm, setShowNewForm] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [savingAddr, setSavingAddr] = useState(false);
  const [placingOrder, setPlacingOrder] = useState(false);

  const loadSession = useCallback(async () => {
    try {
      const res = await fetch("/api/auth/me", { cache: "no-store" });
      const data = (await res.json()) as { user: User | null };
      if (!data.user) {
        router.replace("/login?next=/checkout");
        return;
      }
      setUser(data.user);
      const addrs = data.user.addresses ?? [];
      if (addrs.length === 0) {
        setShowNewForm(true);
      } else {
        const def = addrs.find((a) => a.isDefault) ?? addrs[0];
        setSelectedAddressId(String(def._id));
      }
    } finally {
      setLoadingUser(false);
    }
  }, [router]);

  useEffect(() => {
    loadSession();
  }, [loadSession]);

  const handleSaveAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingAddr(true);
    try {
      const res = await fetch("/api/user/addresses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data?.error || "Could not save address.");
        return;
      }

      const updated: Address[] = data.addresses ?? [];
      setUser((prev) => (prev ? { ...prev, addresses: updated } : prev));
      const newest = updated[updated.length - 1];
      if (newest?._id) setSelectedAddressId(String(newest._id));
      setForm(EMPTY_FORM);
      setShowNewForm(false);
      toast.success("Address saved");
    } finally {
      setSavingAddr(false);
    }
  };

  const handleDeleteAddress = async (id: string) => {
    const res = await fetch(`/api/user/addresses/${id}`, { method: "DELETE" });
    const data = await res.json();
    if (!res.ok) {
      toast.error(data?.error || "Could not delete address.");
      return;
    }
    const updated: Address[] = data.addresses ?? [];
    setUser((prev) => (prev ? { ...prev, addresses: updated } : prev));
    if (selectedAddressId === id) {
      setSelectedAddressId(updated[0]?._id ? String(updated[0]._id) : "");
    }
    toast.success("Address removed");
  };

  const handlePlaceOrder = async () => {
    if (!selectedAddressId) {
      toast.error("Please select or add a delivery address.");
      return;
    }
    if (items.length === 0) {
      toast.error("Your cart is empty.");
      return;
    }

    setPlacingOrder(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          addressId: selectedAddressId,
          items: items.map((i) => ({
            productId: i.productId,
            quantity: i.quantity,
          })),
        }),
      });

      if (res.status === 404) {
        toast.info(
          "Checkout UI is ready! Next step: add the /api/orders endpoint.",
        );
        return;
      }

      const data = await res.json();
      if (!res.ok) {
        toast.error(data?.error || "Failed to place order.");
        return;
      }

      clearCart();
      toast.success("Order placed successfully!");
      router.push("/orders");
    } finally {
      setPlacingOrder(false);
    }
  };

  if (loadingUser) {
    return (
      <main className="min-h-[60vh] bg-[#F3F4EF] flex items-center justify-center text-sm text-stone-500">
        Loading checkout...
      </main>
    );
  }

  if (items.length === 0) {
    return (
      <main className="min-h-[60vh] bg-[#F3F4EF] px-4 py-20 text-center">
        <ShoppingBag className="mx-auto size-10 text-stone-300" />
        <h1 className="mt-4 font-serif text-2xl font-semibold text-stone-900">
          Your cart is empty
        </h1>
        <p className="mt-2 text-sm text-stone-600">
          Add products to your cart before proceeding to checkout.
        </p>
        <Link
          href="/products"
          className="mt-6 inline-flex h-11 items-center justify-center rounded-xl bg-[#1C3516] px-6 text-sm font-semibold text-white hover:bg-[#244620]"
        >
          Browse Products
        </Link>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#F3F4EF] px-4 py-10 sm:px-6 lg:px-10">
      <div className="mx-auto max-w-6xl">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-serif text-3xl font-semibold text-[#1C3516]">
              Checkout
            </h1>
            <p className="mt-1 text-sm text-stone-600">
              Signed in as <span className="font-medium">{user?.email}</span>
            </p>
          </div>
          <Link
            href="/products"
            className="text-sm font-medium text-[#1C3516] hover:underline"
          >
            Continue shopping
          </Link>
        </div>

        <div className="grid gap-8 lg:grid-cols-12">
          {/* Left: Delivery Addresses */}
          <section className="lg:col-span-7 space-y-5">
            <div className="rounded-2xl border border-stone-200 bg-white p-5 sm:p-6">
              <div className="flex items-center justify-between gap-3">
                <h2 className="flex items-center gap-2 text-base font-semibold text-stone-900">
                  <MapPin className="size-4 text-[#1C3516]" />
                  Delivery Address
                </h2>
                <button
                  type="button"
                  onClick={() => setShowNewForm((s) => !s)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-stone-300 px-3 py-1.5 text-xs font-semibold text-[#1C3516] hover:bg-stone-50 cursor-pointer"
                >
                  <Plus className="size-3.5" />
                  Add New
                </button>
              </div>

              {user && user.addresses.length > 0 && (
                <div className="mt-4 space-y-3">
                  {user.addresses.map((addr) => {
                    const id = String(addr._id);
                    const active = selectedAddressId === id;
                    return (
                      <div
                        key={id}
                        onClick={() => setSelectedAddressId(id)}
                        className={`cursor-pointer rounded-xl border p-4 transition ${
                          active
                            ? "border-[#1C3516] bg-[#1C3516]/5 ring-1 ring-[#1C3516]"
                            : "border-stone-200 bg-white hover:border-stone-400"
                        }`}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-center gap-2">
                            <CheckCircle2
                              className={`size-4 shrink-0 ${
                                active ? "text-[#1C3516]" : "text-stone-300"
                              }`}
                            />
                            <span className="text-sm font-semibold text-stone-900">
                              {addr.fullName}
                            </span>
                            <span className="rounded bg-stone-100 px-2 py-0.5 text-[10px] font-semibold uppercase text-stone-600">
                              {addr.label}
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDeleteAddress(id);
                            }}
                            aria-label="Delete address"
                            className="p-1 text-stone-400 hover:text-red-600 cursor-pointer"
                          >
                            <Trash2 className="size-4" />
                          </button>
                        </div>
                        <p className="mt-1.5 pl-6 text-xs leading-relaxed text-stone-600">
                          {addr.addressLine1}
                          {addr.addressLine2 ? `, ${addr.addressLine2}` : ""}
                          {addr.landmark ? `, ${addr.landmark}` : ""}
                          <br />
                          {addr.city}, {addr.state} - {addr.postalCode}
                          <br />
                          Phone: {addr.phone}
                        </p>
                      </div>
                    );
                  })}
                </div>
              )}

              {showNewForm && (
                <form
                  onSubmit={handleSaveAddress}
                  className="mt-5 grid gap-3 border-t border-stone-200 pt-5 sm:grid-cols-2"
                >
                  <input
                    required
                    placeholder="Full Name"
                    value={form.fullName}
                    onChange={(e) =>
                      setForm({ ...form, fullName: e.target.value })
                    }
                    className="h-10 rounded-lg border border-stone-300 px-3 text-sm outline-none focus:border-[#1C3516]"
                  />
                  <input
                    required
                    placeholder="Phone Number"
                    value={form.phone}
                    onChange={(e) =>
                      setForm({ ...form, phone: e.target.value })
                    }
                    className="h-10 rounded-lg border border-stone-300 px-3 text-sm outline-none focus:border-[#1C3516]"
                  />
                  <input
                    required
                    placeholder="Address Line 1 (House / Flat / Street)"
                    value={form.addressLine1}
                    onChange={(e) =>
                      setForm({ ...form, addressLine1: e.target.value })
                    }
                    className="h-10 rounded-lg border border-stone-300 px-3 text-sm outline-none focus:border-[#1C3516] sm:col-span-2"
                  />
                  <input
                    placeholder="Area / Colony (Optional)"
                    value={form.addressLine2}
                    onChange={(e) =>
                      setForm({ ...form, addressLine2: e.target.value })
                    }
                    className="h-10 rounded-lg border border-stone-300 px-3 text-sm outline-none focus:border-[#1C3516]"
                  />
                  <input
                    placeholder="Landmark (Optional)"
                    value={form.landmark}
                    onChange={(e) =>
                      setForm({ ...form, landmark: e.target.value })
                    }
                    className="h-10 rounded-lg border border-stone-300 px-3 text-sm outline-none focus:border-[#1C3516]"
                  />
                  <input
                    required
                    placeholder="City"
                    value={form.city}
                    onChange={(e) => setForm({ ...form, city: e.target.value })}
                    className="h-10 rounded-lg border border-stone-300 px-3 text-sm outline-none focus:border-[#1C3516]"
                  />
                  <input
                    required
                    placeholder="State"
                    value={form.state}
                    onChange={(e) =>
                      setForm({ ...form, state: e.target.value })
                    }
                    className="h-10 rounded-lg border border-stone-300 px-3 text-sm outline-none focus:border-[#1C3516]"
                  />
                  <input
                    required
                    placeholder="PIN Code"
                    value={form.postalCode}
                    onChange={(e) =>
                      setForm({ ...form, postalCode: e.target.value })
                    }
                    className="h-10 rounded-lg border border-stone-300 px-3 text-sm outline-none focus:border-[#1C3516]"
                  />
                  <select
                    value={form.label}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        label: e.target.value as AddressLabel,
                      })
                    }
                    className="h-10 rounded-lg border border-stone-300 bg-white px-3 text-sm outline-none focus:border-[#1C3516]"
                  >
                    <option value="Home">Home</option>
                    <option value="Work">Work</option>
                    <option value="Other">Other</option>
                  </select>

                  <div className="flex items-center gap-3 pt-1 sm:col-span-2">
                    <button
                      type="submit"
                      disabled={savingAddr}
                      className="h-10 rounded-lg bg-[#1C3516] px-5 text-xs font-semibold text-white hover:bg-[#244620] disabled:opacity-60 cursor-pointer"
                    >
                      {savingAddr ? "Saving..." : "Save Address"}
                    </button>
                    {user && user.addresses.length > 0 && (
                      <button
                        type="button"
                        onClick={() => setShowNewForm(false)}
                        className="h-10 rounded-lg border border-stone-300 px-4 text-xs font-semibold text-stone-700 hover:bg-stone-50 cursor-pointer"
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                </form>
              )}
            </div>
          </section>

          {/* Right: Order Summary */}
          <aside className="lg:col-span-5">
            <div className="sticky top-24 rounded-2xl border border-stone-200 bg-white p-5 sm:p-6">
              <h2 className="text-base font-semibold text-stone-900">
                Order Summary ({totalItems}{" "}
                {totalItems === 1 ? "item" : "items"})
              </h2>

              <ul className="mt-4 divide-y divide-stone-100">
                {items.map((item) => (
                  <li
                    key={item.productId}
                    className="flex items-center justify-between gap-3 py-3 text-sm"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-medium text-stone-900">
                        {item.name}
                      </p>
                      <p className="text-xs text-stone-500">
                        Qty: {item.quantity}
                      </p>
                    </div>
                    <span className="shrink-0 font-medium text-stone-900">
                      ₹{(item.price * item.quantity).toLocaleString("en-IN")}
                    </span>
                  </li>
                ))}
              </ul>

              <div className="mt-4 space-y-2 border-t border-stone-200 pt-4 text-sm">
                <div className="flex justify-between text-stone-600">
                  <span>Subtotal</span>
                  <span>₹{subtotal.toLocaleString("en-IN")}</span>
                </div>
                <div className="flex justify-between text-stone-600">
                  <span>Delivery</span>
                  <span className="text-emerald-700 font-medium">
                    Calculated at confirmation
                  </span>
                </div>
                <div className="flex justify-between border-t border-stone-200 pt-3 text-base font-bold text-[#1C3516]">
                  <span>Total</span>
                  <span>₹{subtotal.toLocaleString("en-IN")}</span>
                </div>
              </div>

              <button
                type="button"
                disabled={placingOrder || !selectedAddressId}
                onClick={handlePlaceOrder}
                className="mt-6 flex h-12 w-full cursor-pointer items-center justify-center rounded-xl bg-[#1C3516] text-sm font-semibold text-white transition hover:bg-[#244620] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {placingOrder ? "Placing Order..." : "Confirm & Place Order"}
              </button>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}