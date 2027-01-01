"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Leaf,
  Loader2,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Trash2,
  X,
} from "lucide-react";
import { useCart } from "@/components/cart/CartProvider";
import Image from "next/image";

export const OPEN_CART_EVENT = "trumate:open-cart";

export function openCartDrawer() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(OPEN_CART_EVENT));
  }
}

function formatINR(amount: number): string {
  return `₹${amount.toLocaleString("en-IN")}`;
}

export default function CartDrawer() {
  const {
    items,
    totalItems,
    subtotal,
    updateQty,
    removeItem,
    proceedToCheckout,
  } = useCart();

  const [open, setOpen] = useState(false);
  const [checkingAuth, setCheckingAuth] = useState(false);

  useEffect(() => {
    const handler = () => setOpen(true);
    window.addEventListener(OPEN_CART_EVENT, handler);
    return () => window.removeEventListener(OPEN_CART_EVENT, handler);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  const handlePlaceOrder = async () => {
    if (checkingAuth) return;
    setCheckingAuth(true);
    try {
      setOpen(false);
      await proceedToCheckout();
    } finally {
      setCheckingAuth(false);
    }
  };

  return (
    <>
      {totalItems > 0 && !open && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Open shopping cart"
          className="fixed bottom-5 right-5 z-40 inline-flex cursor-pointer items-center gap-3 rounded-full border border-white/15 bg-[#1C3516] py-2.5 pl-4 pr-3 text-sm font-semibold text-white shadow-2xl transition duration-200 hover:-translate-y-0.5 hover:bg-[#244620] active:translate-y-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1C3516]"
        >
          <span className="inline-flex items-center gap-2">
            <ShoppingBag className="size-4 text-amber-100" strokeWidth={1.85} />
            <span>Cart</span>
          </span>
          <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-xs font-semibold tabular-nums text-amber-50">
            {totalItems} · {formatINR(subtotal)}
          </span>
        </button>
      )}

      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Shopping cart"
          onClick={() => setOpen(false)}
          className="fixed inset-0 z-50 flex justify-end bg-stone-950/50 backdrop-blur-[2px] animate-in fade-in duration-150"
        >
          <aside
            onClick={(e) => e.stopPropagation()}
            className="flex h-full w-full max-w-md flex-col border-l border-stone-200/80 bg-[#FAF9F5] shadow-2xl animate-in slide-in-from-right duration-200"
          >
            {/* Header */}
            <div className="border-b border-stone-200/80 bg-white px-6 py-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex size-9 items-center justify-center rounded-xl bg-[#1C3516]/10 text-[#1C3516]">
                    <ShoppingBag className="size-4.5" strokeWidth={1.85} />
                  </div>
                  <div>
                    <h2 className="font-serif text-lg font-semibold leading-tight text-stone-900">
                      Your Cart
                    </h2>
                    <p className="text-xs text-stone-500 tabular-nums">
                      {totalItems} {totalItems === 1 ? "item" : "items"} selected
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Close cart"
                  className="flex size-9 cursor-pointer items-center justify-center rounded-xl text-stone-500 transition hover:bg-stone-100 hover:text-stone-900"
                >
                  <X className="size-5" />
                </button>
              </div>

              <div className="mt-3 flex items-center gap-1.5 rounded-lg bg-[#1C3516]/6 px-3 py-1.5 text-[11px] font-medium text-[#1C3516]">
                <Leaf className="size-3.5 shrink-0" />
                <span>100% biodegradable dispatch · GST-ready enterprise billing</span>
              </div>
            </div>

            {/* Items */}
            <div className="flex-1 space-y-3 overflow-y-auto px-5 py-4">
              {items.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center rounded-2xl border border-dashed border-stone-300/80 bg-white/60 px-6 py-12 text-center">
                  <div className="flex size-12 items-center justify-center rounded-2xl bg-stone-100 text-stone-400">
                    <ShoppingBag className="size-6" strokeWidth={1.6} />
                  </div>
                  <p className="mt-3.5 text-base font-semibold text-stone-900">
                    Your cart is empty
                  </p>
                  <p className="mt-1 max-w-[240px] text-xs leading-relaxed text-stone-500">
                    Explore plates, carrybags, diaries, straws, and sustainable gift kits.
                  </p>
                  <Link
                    href="/products"
                    onClick={() => setOpen(false)}
                    className="mt-5 inline-flex items-center gap-1.5 rounded-xl bg-[#1C3516] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#244620]"
                  >
                    Browse Products
                    <ArrowRight className="size-3.5" />
                  </Link>
                </div>
              ) : (
                items.map((item) => (
                  <div
                    key={item.productId}
                    className="group flex gap-3.5 rounded-2xl border border-stone-200/80 bg-white p-3.5 shadow-2xs transition hover:border-stone-300"
                  >
                    {item.image ? (
                      <Image
                        src={item.image}
                        alt={item.name}
                        height={80}
                        width={80}
                        className="size-20 shrink-0 rounded-xl border border-stone-100 bg-stone-100 object-cover"
                      />
                    ) : (
                      <div className="flex size-20 shrink-0 items-center justify-center rounded-xl border border-stone-200/70 bg-stone-100 text-[11px] font-medium text-stone-400">
                        No img
                      </div>
                    )}

                    <div className="min-w-0 flex-1 flex flex-col justify-between">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <Link
                            href={`/products/${item.slug}`}
                            onClick={() => setOpen(false)}
                            className="line-clamp-1 text-sm font-semibold text-stone-900 transition hover:text-[#1C3516]"
                          >
                            {item.name}
                          </Link>
                          <p className="mt-0.5 text-[11px] text-stone-500 tabular-nums">
                            {formatINR(item.price)} each
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeItem(item.productId)}
                          aria-label={`Remove ${item.name}`}
                          className="rounded-lg p-1 text-stone-400 transition hover:bg-red-50 hover:text-red-600 cursor-pointer"
                        >
                          <Trash2 className="size-4" />
                        </button>
                      </div>

                      <div className="mt-3 flex items-center justify-between">
                        <div className="inline-flex items-center rounded-xl border border-stone-200 bg-[#FAF9F5]">
                          <button
                            type="button"
                            onClick={() =>
                              updateQty(item.productId, item.quantity - 1)
                            }
                            aria-label="Decrease quantity"
                            className="flex size-7.5 cursor-pointer items-center justify-center rounded-l-xl text-stone-700 transition hover:bg-stone-200/70"
                          >
                            <Minus className="size-3.5" />
                          </button>
                          <span className="min-w-8 text-center text-xs font-semibold tabular-nums text-stone-900">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              updateQty(item.productId, item.quantity + 1)
                            }
                            aria-label="Increase quantity"
                            className="flex size-7.5 cursor-pointer items-center justify-center rounded-r-xl text-stone-700 transition hover:bg-stone-200/70"
                          >
                            <Plus className="size-3.5" />
                          </button>
                        </div>

                        <span className="text-sm font-bold tabular-nums text-stone-900">
                          {formatINR(item.price * item.quantity)}
                        </span>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Footer */}
            {items.length > 0 && (
              <div className="border-t border-stone-200/90 bg-white px-6 py-4">
                <div className="space-y-1.5 text-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-stone-600">Subtotal</span>
                    <span className=" text-lg font-semibold tabular-nums text-[#1C3516]">
                      {formatINR(subtotal)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-xs text-stone-500">
                    <span>Shipping &amp; taxes</span>
                    <span>Calculated at checkout</span>
                  </div>
                </div>

                <button
                  type="button"
                  disabled={checkingAuth}
                  onClick={handlePlaceOrder}
                  className="mt-4 flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#1C3516] text-sm font-semibold text-white shadow-sm transition hover:bg-[#244620] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {checkingAuth ? (
                    <>
                      <Loader2 className="size-4 animate-spin" />
                      Checking session…
                    </>
                  ) : (
                    <>
                      Place Order
                      <ArrowRight className="size-4" />
                    </>
                  )}
                </button>

                <div className="mt-2.5 flex items-center justify-center gap-1.5 text-[11px] text-stone-500">
                  <ShieldCheck className="size-3.5 text-[#1C3516]" />
                  <span>Guest cart supported · Sign-in verified at checkout</span>
                </div>
              </div>
            )}
          </aside>
        </div>
      )}
    </>
  );
}