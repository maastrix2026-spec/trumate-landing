/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Mail,
  Phone,
  MapPin,
  ArrowRight,
  Loader2,
  CheckCircle2,
} from "lucide-react";

export default function Footer() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<{
    submitting: boolean;
    success: boolean;
    message: string | null;
  }>({
    submitting: false,
    success: false,
    message: null,
  });

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;

    setStatus({ submitting: true, success: false, message: null });

    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Something went wrong.");
      }

      setStatus({
        submitting: false,
        success: true,
        message: data.message || "Thanks for subscribing!",
      });
      setEmail("");
    } catch (err: any) {
      setStatus({
        submitting: false,
        success: false,
        message: err.message || "Failed to subscribe. Try again.",
      });
    }
  };

  return (
    <footer className="w-full bg-[#FAF9F5] border-t border-stone-200 text-stone-800">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 md:px-12 lg:px-20 py-12 sm:py-16">
        {/* Top Grid Container */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-10 lg:gap-12 pb-12 sm:pb-14 border-b border-stone-200/80">
          {/* Brand Info & Mission (Spans 2 columns on large screens) */}
          <div className="sm:col-span-2 flex flex-col justify-start">
            <Link href="/" className="inline-block mb-4">
              <Image
                src="/logo.png"
                alt="Trumate"
                width={180}
                height={90}
                unoptimized
                className="h-12 sm:h-14 w-auto object-contain"
              />
            </Link>
            <p className="text-xs sm:text-sm text-stone-600 max-w-sm leading-relaxed mb-6 font-sans">
              Bringing quality to every kitchen with sustainable, 100%
              biodegradable food-service packaging for a greener tomorrow.
            </p>

            {/* Newsletter Mini Form */}
            <div className="w-full max-w-sm">
              <span className="block text-xs font-semibold tracking-wider uppercase text-[#1C3516] mb-2">
                Stay updated on new eco-arrivals
              </span>

              {status.success ? (
                <div className="flex items-center gap-2 text-emerald-700 text-xs bg-emerald-50 border border-emerald-200 p-3 rounded-lg">
                  <CheckCircle2 className="size-4 shrink-0 text-emerald-600" />
                  <span>{status.message}</span>
                </div>
              ) : (
                <form onSubmit={handleSubscribe} className="space-y-2">
                  <div className="flex items-center rounded-lg border border-stone-300 bg-white overflow-hidden shadow-2xs focus-within:border-[#1C3516] transition-all">
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="Enter your email"
                      className="w-full bg-transparent px-3 py-2.5 text-xs text-stone-800 outline-none placeholder:text-stone-400"
                    />
                    <button
                      type="submit"
                      disabled={status.submitting}
                      className="bg-[#1C3516] text-amber-50 px-4 py-2.5 text-xs font-medium transition-colors hover:bg-[#274a20] flex items-center justify-center shrink-0 cursor-pointer disabled:opacity-50"
                      aria-label="Subscribe"
                    >
                      {status.submitting ? (
                        <Loader2 className="size-4 animate-spin" />
                      ) : (
                        <ArrowRight className="size-4" />
                      )}
                    </button>
                  </div>
                  {status.message && !status.success && (
                    <p className="text-[11px] text-red-600">{status.message}</p>
                  )}
                </form>
              )}
            </div>
          </div>

          {/* Quick Links */}
          <div className="flex flex-col">
            <h4 className="text-xs font-bold tracking-[0.2em] uppercase text-[#1C3516] mb-3 sm:mb-4">
              Shop Categories
            </h4>
            <ul className="space-y-2.5 sm:space-y-3 text-xs sm:text-sm">
              <li>
                <Link
                  href="/products"
                  className="text-stone-600 hover:text-[#1C3516] transition-colors"
                >
                  Eco friendly products
                </Link>
              </li>
              <li>
                <Link
                  href="/products"
                  className="text-stone-600 hover:text-[#1C3516] transition-colors"
                >
                  Biodegradable Tableware
                </Link>
              </li>
              <li>
                <Link
                  href="/bulk-orders"
                  className="text-stone-600 hover:text-[#1C3516] transition-colors"
                >
                  Bulk & Event Orders
                </Link>
              </li>
              <li>
                <Link
                  href="/products"
                  className="text-stone-600 hover:text-[#1C3516] transition-colors"
                >
                  All Products
                </Link>
              </li>
            </ul>
          </div>

          {/* Company Links */}
          <div className="flex flex-col">
            <h4 className="text-xs font-bold tracking-[0.2em] uppercase text-[#1C3516] mb-3 sm:mb-4">
              Company
            </h4>
            <ul className="space-y-2.5 sm:space-y-3 text-xs sm:text-sm">
              <li>
                <Link
                  href="/about"
                  className="text-stone-600 hover:text-[#1C3516] transition-colors"
                >
                  About Us
                </Link>
              </li>
              <li>
                <Link
                  href="/"
                  className="text-stone-600 hover:text-[#1C3516] transition-colors"
                >
                  Sustainability
                </Link>
              </li>
              <li>
                <Link
                  href="/contact"
                  className="text-stone-600 hover:text-[#1C3516] transition-colors"
                >
                  Contact Support
                </Link>
              </li>
              <li>
                <Link
                  href="/privacy-policy"
                  className="text-stone-600 hover:text-[#1C3516] transition-colors"
                >
                  Privacy Policy
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact Details */}
          <div className="flex flex-col sm:col-span-2 lg:col-span-1">
            <h4 className="text-xs font-bold tracking-[0.2em] uppercase text-[#1C3516] mb-3 sm:mb-4">
              Get in Touch
            </h4>
            <ul className="space-y-2.5 sm:space-y-3 text-xs sm:text-sm text-stone-600">
              <li className="flex items-start gap-2.5">
                <MapPin className="size-4 text-[#1C3516] shrink-0 mt-0.5" />
                <span>Bhubaneswar, India</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="size-4 text-[#1C3516] shrink-0" />
                <a
                  href="tel:+919437058654"
                  className="transition-colors hover:text-[#1C3516]"
                >
                  +91 9437058654
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="size-4 text-[#1C3516] shrink-0" />
                <a
                  href="mailto:trumate.enterprises@gmail.com"
                  className="transition-colors hover:text-[#1C3516]"
                >
                  trumate.enterprises@gmail.com
                </a>
              </li>
              <li className="flex items-center gap-3 pt-1">
                <a
                  href="https://www.facebook.com/people/Trumate-Enterprises/61595289639693/"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Trumate Enterprises on Facebook"
                  className="inline-flex items-center gap-1.5 text-stone-600 transition-colors hover:text-[#1C3516]"
                >
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 24 24"
                    className="size-4 fill-current shrink-0"
                  >
                    <path d="M13.5 22v-8.2h2.7l.4-3.2h-3.1V8.6c0-.9.3-1.6 1.6-1.6h1.7V4.1c-.3 0-1.3-.1-2.5-.1-2.5 0-4.2 1.5-4.2 4.3v2.3H7.7v3.2h2.8V22h3Z" />
                  </svg>
                  <span>Facebook</span>
                </a>
                <span className="text-stone-300" aria-hidden="true">
                  •
                </span>
                <a
                  href="https://www.instagram.com/trumateenterprises/"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Trumate Enterprises on Instagram"
                  className="inline-flex items-center gap-1.5 text-stone-600 transition-colors hover:text-[#1C3516]"
                >
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 24 24"
                    className="size-4 fill-none stroke-current shrink-0"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                    <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                  </svg>
                  <span>Instagram</span>
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Copyright & Legal Bar */}
        <div className="mt-8 flex flex-col md:flex-row items-center justify-between gap-4 text-center md:text-left text-xs text-stone-500">
          <p>© {new Date().getFullYear()} Trumate. All rights reserved.</p>
          <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-6">
            <Link
              href="/terms"
              className="hover:text-[#1C3516] transition-colors"
            >
              Terms of Service
            </Link>
            <Link
              href="/privacy"
              className="hover:text-[#1C3516] transition-colors"
            >
              Privacy Policy
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
