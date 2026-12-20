"use client";

import { useState } from "react";
import Link from "next/link";
import { Menu, X, ArrowRight, ShoppingBag } from "lucide-react";
import Image from "next/image";
import { useCart } from "@/components/cart/CartProvider";
import { openCartDrawer } from "./cart/CartDrawer";

export default function Header() {
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const { totalItems } = useCart();

    const navLinks = [
        { name: "PRODUCTS", href: "/products" },
        { name: "BULK ORDERS", href: "/bulk-orders" },
        { name: "CUSTOMISATION", href: "/customisation" },
        { name: "ABOUT US", href: "/about" },
        { name: "CONTACT", href: "/contact" },
    ];

    const badgeLabel = totalItems > 99 ? "99+" : String(totalItems);

    return (
        <header className="w-full bg-[#FAF9F5] border-b border-stone-200/60 sticky top-0 z-50 shadow-xs">
            {/* Top Announcement Bar */}
            {/* <div className="bg-[#1C3516] py-2 text-center text-[10px] md:text-xs font-medium tracking-[0.2em] text-amber-100 px-4">
                FREE SHIPPING ABOVE ₹499 &nbsp;|&nbsp; USE CODE <span className="underline font-semibold">WELCOME10</span> FOR 10% OFF
            </div> */}

            {/* Main Header Container */}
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

                {/* Right Actions (Cart + Mobile Menu Toggle) */}
                <div className="flex shrink-0 items-center gap-2.5 sm:gap-3">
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