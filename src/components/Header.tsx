"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X, ArrowRight, ShoppingBag, User } from "lucide-react";
import Image from "next/image";
import { useCart } from "@/components/cart/CartProvider";
import { openCartDrawer } from "./cart/CartDrawer";

export type SessionUser = {
    id?: string;
    name?: string;
    email?: string;
};

type AuthSnapshot = {
    user: SessionUser | null;
    resolved: boolean;
};

const USER_CACHE_KEY = "trumate_user_cache_v1";
const AUTH_CACHE_EVENT = "trumate:auth-cache";

const SERVER_SNAPSHOT: AuthSnapshot = {
    user: null,
    resolved: false,
};

let clientSnapshot: AuthSnapshot | null = null;
const listeners = new Set<() => void>();

function emitAuthChange() {
    listeners.forEach((listener) => listener());
}

function readPersistedUser(): SessionUser | null | undefined {
    if (typeof window === "undefined") return undefined;
    try {
        const raw = window.localStorage.getItem(USER_CACHE_KEY);
        if (!raw) return undefined;
        return JSON.parse(raw) as SessionUser | null;
    } catch {
        return undefined;
    }
}

function getClientSnapshot(): AuthSnapshot {
    if (clientSnapshot !== null) return clientSnapshot;
    const cached = readPersistedUser();
    clientSnapshot =
        cached !== undefined
            ? { user: cached, resolved: true }
            : { user: null, resolved: false };
    return clientSnapshot;
}

function subscribeAuth(listener: () => void) {
    listeners.add(listener);

    const handleStorage = (e: StorageEvent) => {
        if (e.key && e.key !== USER_CACHE_KEY) return;
        const cached = readPersistedUser();
        clientSnapshot =
            cached !== undefined
                ? { user: cached, resolved: true }
                : { user: null, resolved: true };
        listener();
    };

    if (typeof window !== "undefined") {
        window.addEventListener(AUTH_CACHE_EVENT, listener);
        window.addEventListener("storage", handleStorage);
    }

    return () => {
        listeners.delete(listener);
        if (typeof window !== "undefined") {
            window.removeEventListener(AUTH_CACHE_EVENT, listener);
            window.removeEventListener("storage", handleStorage);
        }
    };
}

export function setCachedSessionUser(user: SessionUser | null) {
    clientSnapshot = { user, resolved: true };
    if (typeof window !== "undefined") {
        try {
            if (user) {
                window.localStorage.setItem(USER_CACHE_KEY, JSON.stringify(user));
            } else {
                window.localStorage.removeItem(USER_CACHE_KEY);
            }
            window.dispatchEvent(new Event(AUTH_CACHE_EVENT));
        } catch {
            // Ignore storage quota/privacy errors
        }
    }
    emitAuthChange();
}

function getInitial(user: SessionUser | null): string {
    const source = user?.name?.trim() || user?.email?.trim() || "";
    return source ? source[0].toUpperCase() : "U";
}

export default function Header() {
    const pathname = usePathname();
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const { user, resolved: authResolved } = useSyncExternalStore(
        subscribeAuth,
        getClientSnapshot,
        () => SERVER_SNAPSHOT
    );
    const { totalItems } = useCart();

    const navLinks = [
        { name: "PRODUCTS", href: "/products" },
        { name: "BULK ORDERS", href: "/bulk-orders" },
        { name: "CUSTOMISATION", href: "/customisation" },
        { name: "ABOUT US", href: "/about" },
        { name: "CONTACT", href: "/contact" },
    ];

    useEffect(() => {
        const controller = new AbortController();

        fetch("/api/auth/me", {
            cache: "no-store",
            signal: controller.signal,
        })
            .then(async (res) => {
                if (res.status === 401 || res.status === 403) {
                    return { user: null, authoritative: true };
                }
                if (!res.ok) {
                    return {
                        user: getClientSnapshot().user,
                        authoritative: false,
                    };
                }
                const data = (await res.json()) as { user?: SessionUser | null };
                return { user: data?.user ?? null, authoritative: true };
            })
            .then(({ user: nextUser, authoritative }) => {
                if (controller.signal.aborted) return;
                if (authoritative) {
                    setCachedSessionUser(nextUser);
                } else {
                    clientSnapshot = { user: nextUser, resolved: true };
                    emitAuthChange();
                }
            })
            .catch((err: unknown) => {
                if ((err as { name?: string })?.name !== "AbortError") {
                    clientSnapshot = {
                        user: getClientSnapshot().user,
                        resolved: true,
                    };
                    emitAuthChange();
                }
            });

        return () => controller.abort();
    }, [pathname]);

    const badgeLabel = totalItems > 99 ? "99+" : String(totalItems);
    const initial = getInitial(user);
    const loginHref =
        pathname && pathname !== "/login" && pathname !== "/register"
            ? `/login?next=${encodeURIComponent(pathname)}`
            : "/login";

    return (
        <header className="w-full bg-[#FAF9F5] border-b border-stone-200/60 sticky top-0 z-50 shadow-xs">
            <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-4 px-4 py-3 md:px-8">
                {/* Logo */}
                <Link href="/" className="flex shrink-0 items-center py-1">
                    <Image
                        src="/logo.png"
                        alt="Trumate"
                        width={220}
                        height={110}
                        priority
                        unoptimized
                        className="h-10 w-auto object-contain md:h-14 lg:h-16"
                    />
                </Link>

                {/* Desktop Navigation Links */}
                <nav className="hidden lg:flex items-center gap-6 xl:gap-9">
                    {navLinks.map((link) => (
                        <Link
                            key={link.name}
                            href={link.href}
                            className="whitespace-nowrap text-xs font-semibold tracking-[0.16em] xl:tracking-[0.2em] text-stone-700 hover:text-[#1C3516] transition-colors relative py-1 after:absolute after:bottom-0 after:left-0 after:h-[2px] after:w-0 after:bg-[#1C3516] hover:after:w-full after:transition-all"
                        >
                            {link.name}
                        </Link>
                    ))}
                </nav>

                {/* Right Actions (Account + Cart + Mobile Menu Toggle) */}
                <div className="flex shrink-0 items-center gap-2 sm:gap-2.5">
                    {user ? (
                        <Link
                            href="/profile"
                            onClick={() => setMobileMenuOpen(false)}
                            aria-label={`Open profile for ${user.name || user.email || "account"}`}
                            title={user.name || user.email || "Profile"}
                            className="group inline-flex h-10.5 items-center gap-2 rounded-full border border-stone-300/80 bg-white pl-1.5 pr-3 text-stone-800 shadow-2xs transition-all hover:-translate-y-0.5 hover:border-[#1C3516]/40 hover:bg-[#1C3516] hover:text-[#FAF9F5] active:translate-y-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1C3516]"
                        >
                            <span className="flex size-7.5 items-center justify-center rounded-full bg-[#1C3516] text-xs font-semibold text-amber-50 transition-colors group-hover:bg-amber-100 group-hover:text-[#1C3516]">
                                {initial}
                            </span>
                            <span className="hidden md:inline max-w-24 truncate text-[11px] font-semibold tracking-[0.12em]">
                                {user.name?.split(" ")[0] || "Account"}
                            </span>
                        </Link>
                    ) : !authResolved ? (
                        <div
                            aria-hidden="true"
                            className="h-10.5 w-20 rounded-full border border-stone-200 bg-stone-100/80 animate-pulse"
                        />
                    ) : (
                        <Link
                            href={loginHref}
                            onClick={() => setMobileMenuOpen(false)}
                            aria-label="Log in"
                            className="inline-flex h-10.5 items-center gap-1.5 rounded-full border border-stone-300/80 bg-white px-3.5 text-[11px] font-semibold tracking-[0.14em] uppercase text-stone-800 shadow-2xs transition-all hover:-translate-y-0.5 hover:border-[#1C3516]/40 hover:bg-[#1C3516] hover:text-[#FAF9F5] active:translate-y-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1C3516]"
                        >
                            <User className="size-4" strokeWidth={1.75} />
                            <span>Login</span>
                        </Link>
                    )}

                    <button
                        type="button"
                        onClick={() => {
                            setMobileMenuOpen(false);
                            openCartDrawer();
                        }}
                        aria-label={
                            totalItems > 0
                                ? `Open cart, ${totalItems} items`
                                : "Open cart"
                        }
                        className="group relative inline-flex h-10.5 items-center gap-2 rounded-full border border-stone-300/80 bg-white px-3.5 text-stone-800 shadow-2xs transition-all hover:-translate-y-0.5 hover:border-[#1C3516]/40 hover:bg-[#1C3516] hover:text-[#FAF9F5] active:translate-y-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1C3516]"
                    >
                        <ShoppingBag
                            className="size-4.5 transition-transform duration-200 group-hover:scale-105"
                            strokeWidth={1.75}
                        />
                        <span className="hidden sm:inline text-[11px] font-semibold tracking-[0.16em] uppercase">
                            Cart
                        </span>
                        {totalItems > 0 && (
                            <span className="inline-flex min-w-5 h-5 items-center justify-center rounded-full bg-[#1C3516] px-1.5 text-[10px] font-bold tabular-nums text-amber-50 transition-colors group-hover:bg-amber-100 group-hover:text-[#1C3516]">
                                {badgeLabel}
                            </span>
                        )}
                    </button>

                    <button
                        type="button"
                        onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                        className="lg:hidden p-2.5 rounded-xl bg-stone-100 text-stone-800 hover:bg-stone-200 transition-colors cursor-pointer"
                        aria-label="Toggle Mobile Menu"
                        aria-expanded={mobileMenuOpen}
                    >
                        {mobileMenuOpen ? <X className="size-5" /> : <Menu className="size-5" />}
                    </button>
                </div>
            </div>

            {/* Mobile Navigation Drawer */}
            {mobileMenuOpen && (
                <div className="absolute top-full left-0 w-full bg-[#FAF9F5] border-b border-stone-200 shadow-xl lg:hidden transition-all animate-in fade-in slide-in-from-top-2 duration-200">
                    <div className="flex flex-col px-6 py-6 gap-4 sm:py-8 sm:gap-5">
                        {navLinks.map((link) => (
                            <Link
                                key={link.name}
                                href={link.href}
                                onClick={() => setMobileMenuOpen(false)}
                                className="flex items-center justify-between text-sm font-semibold tracking-[0.18em] text-stone-800 hover:text-[#1C3516] border-b border-stone-200/60 pb-3.5 last:border-b-0 last:pb-0 transition-colors"
                            >
                                <span>{link.name}</span>
                                <ArrowRight className="size-4 text-stone-400" />
                            </Link>
                        ))}
                    </div>
                </div>
            )}
        </header>
    );
}