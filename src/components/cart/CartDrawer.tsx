"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import { useCart } from "@/components/cart/CartProvider";

export const OPEN_CART_EVENT = "trumate:open-cart";

export function openCartDrawer() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(OPEN_CART_EVENT));
  }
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

  const handlePlaceOrder = async () => {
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
          className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2.5 rounded-full bg-[#1C3516] px-5 py-3 text-sm font-semibold text-white shadow-xl transition hover:bg-[#244620] cursor-pointer"
        >
          <ShoppingBag className="size-4" />
          <span>Cart ({totalItems})</span>
          <span className="rounded-full bg-white/15 px-2 py-0.5 text-xs">
            ₹{subtotal.toLocaleString("en-IN")}
          </span>
        </button>
      )}

      {open && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/45 backdrop-blur-[1px]">
          <div className="flex h-full w-full max-w-md flex-col bg-[#FAF9F5] shadow-2xl">
            <div className="flex items-center justify-between border-b border-stone-200 px-5 py-4">
              <div className="flex items-center gap-2.5">
                <ShoppingBag className="size-5 text-[#1C3516]" />
                <h2 className="font-serif text-lg font-semibold text-stone-900">
                  Your Cart ({totalItems})
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close cart"
                className="rounded-lg p-1.5 text-stone-600 hover:bg-stone-200/70 cursor-pointer"
              >
                <X className="size-5" />
              </button>
            </div>

            <div className="flex-1 space-y-3 overflow-y-auto px-5 py-4">
              {items.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center text-center">
                  <ShoppingBag className="size-10 text-stone-300" />
                  <p className="mt-3 text-sm font-medium text-stone-700">
                    Your cart is empty
                  </p>
                  <Link
                    href="/products"
                    onClick={() => setOpen(false)}
                    className="mt-4 rounded-lg bg-[#1C3516] px-4 py-2 text-xs font-semibold text-white hover:bg-[#244620]"
                  >
                    Browse Products
                  </Link>
                </div>
              ) : (
                items.map((item) => (
                  <div
                    key={item.productId}
                    className="flex gap-3.5 rounded-xl border border-stone-200 bg-white p-3"
                  >
                    {item.image ? (
                      <img
                        src={item.image}
                        alt={item.name}
                        className="size-16 shrink-0 rounded-lg object-cover bg-stone-100"
                      />
                    ) : (
                      <div className="flex size-16 shrink-0 items-center justify-center rounded-lg bg-stone-100 text-xs text-stone-400">
                        No img
                      </div>
                    )}

                    <div className="min-w-0 flex-1">
                      <Link
                        href={`/products/${item.slug}`}
                        onClick={() => setOpen(false)}
                        className="line-clamp-1 text-sm font-semibold text-stone-900 hover:text-[#1C3516]"
                      >
                        {item.name}
                      </Link>
                      <p className="mt-0.5 text-xs font-medium text-stone-600">
                        ₹{(item.price * item.quantity).toLocaleString("en-IN")}
                      </p>

                      <div className="mt-2.5 flex items-center justify-between">
                        <div className="inline-flex items-center rounded-lg border border-stone-200">
                          <button
                            type="button"
                            onClick={() =>
                              updateQty(item.productId, item.quantity - 1)
                            }
                            aria-label="Decrease quantity"
                            className="p-1.5 text-stone-700 hover:bg-stone-100 cursor-pointer"
                          >
                            <Minus className="size-3.5" />
                          </button>
                          <span className="px-2.5 text-xs font-semibold">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              updateQty(item.productId, item.quantity + 1)
                            }
                            aria-label="Increase quantity"
                            className="p-1.5 text-stone-700 hover:bg-stone-100 cursor-pointer"
                          >
                            <Plus className="size-3.5" />
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => removeItem(item.productId)}
                          aria-label={`Remove ${item.name}`}
                          className="p-1.5 text-stone-400 hover:text-red-600 cursor-pointer"
                        >
                          <Trash2 className="size-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {items.length > 0 && (
              <div className="border-t border-stone-200 bg-white px-5 py-4">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-stone-600">Subtotal</span>
                  <span className="text-base font-bold text-[#1C3516]">
                    ₹{subtotal.toLocaleString("en-IN")}
                  </span>
                </div>
                <p className="mt-1 text-[11px] text-stone-500">
                  You can add items while logged out; sign-in is required to
                  place an order.
                </p>
                <button
                  type="button"
                  disabled={checkingAuth}
                  onClick={handlePlaceOrder}
                  className="mt-3 flex h-11 w-full items-center justify-center rounded-lg bg-[#1C3516] text-sm font-semibold text-white transition hover:bg-[#244620] disabled:opacity-60 cursor-pointer"
                >
                  {checkingAuth ? "Checking session..." : "Place Order"}
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
