"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useSyncExternalStore,
} from "react";
import { useRouter } from "next/navigation";

export interface CartItem {
  productId: string;
  slug: string;
  name: string;
  price: number;
  image?: string;
  quantity: number;
}

interface CartContextValue {
  items: CartItem[];
  totalItems: number;
  subtotal: number;
  addItem: (item: Omit<CartItem, "quantity">, qty?: number) => void;
  updateQty: (productId: string, quantity: number) => void;
  removeItem: (productId: string) => void;
  clearCart: () => void;
  proceedToCheckout: () => Promise<void>;
}

const CART_STORAGE_KEY = "trumate_cart_v1";
const EMPTY_CART: CartItem[] = [];

let cachedRaw: string | null = null;
let cachedItems: CartItem[] = EMPTY_CART;
const listeners = new Set<() => void>();

function readCartFromStorage(): CartItem[] {
  if (typeof window === "undefined") return EMPTY_CART;
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (raw === cachedRaw) return cachedItems;
    cachedRaw = raw;
    if (!raw) {
      cachedItems = EMPTY_CART;
      return cachedItems;
    }
    const parsed = JSON.parse(raw) as CartItem[];
    cachedItems = Array.isArray(parsed) ? parsed : EMPTY_CART;
    return cachedItems;
  } catch {
    cachedItems = EMPTY_CART;
    return cachedItems;
  }
}

function writeCartToStorage(next: CartItem[]) {
  cachedItems = next;
  if (typeof window !== "undefined") {
    try {
      const serialized = JSON.stringify(next);
      cachedRaw = serialized;
      window.localStorage.setItem(CART_STORAGE_KEY, serialized);
    } catch {
      // Ignore storage quota issues
    }
  }
  listeners.forEach((listener) => listener());
}

function subscribeCart(listener: () => void) {
  listeners.add(listener);

  const onStorage = (e: StorageEvent) => {
    if (e.key === CART_STORAGE_KEY) {
      cachedRaw = null;
      listener();
    }
  };

  if (typeof window !== "undefined") {
    window.addEventListener("storage", onStorage);
  }

  return () => {
    listeners.delete(listener);
    if (typeof window !== "undefined") {
      window.removeEventListener("storage", onStorage);
    }
  };
}

function getServerSnapshot(): CartItem[] {
  return EMPTY_CART;
}

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const items = useSyncExternalStore(
    subscribeCart,
    readCartFromStorage,
    getServerSnapshot,
  );

  const addItem = useCallback((item: Omit<CartItem, "quantity">, qty = 1) => {
    const prev = readCartFromStorage();
    const idx = prev.findIndex((i) => i.productId === item.productId);
    const next =
      idx >= 0
        ? prev.map((entry, i) =>
            i === idx ? { ...entry, quantity: entry.quantity + qty } : entry,
          )
        : [...prev, { ...item, quantity: qty }];
    writeCartToStorage(next);
  }, []);

  const updateQty = useCallback((productId: string, quantity: number) => {
    const prev = readCartFromStorage();
    const next =
      quantity <= 0
        ? prev.filter((i) => i.productId !== productId)
        : prev.map((i) => (i.productId === productId ? { ...i, quantity } : i));
    writeCartToStorage(next);
  }, []);

  const removeItem = useCallback((productId: string) => {
    const prev = readCartFromStorage();
    writeCartToStorage(prev.filter((i) => i.productId !== productId));
  }, []);

  const clearCart = useCallback(() => {
    writeCartToStorage(EMPTY_CART);
  }, []);

  const proceedToCheckout = useCallback(async () => {
    const res = await fetch("/api/auth/me", { cache: "no-store" });
    const data = (await res.json()) as { user: unknown | null };
    if (!data.user) {
      router.push("/login?next=/checkout");
      return;
    }
    router.push("/checkout");
  }, [router]);

  const value = useMemo(() => {
    const totalItems = items.reduce((sum, i) => sum + i.quantity, 0);
    const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
    return {
      items,
      totalItems,
      subtotal,
      addItem,
      updateQty,
      removeItem,
      clearCart,
      proceedToCheckout,
    };
  }, [items, addItem, updateQty, removeItem, clearCart, proceedToCheckout]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside CartProvider");
  return ctx;
}
