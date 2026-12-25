"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import {
  AlertCircle,
  ArrowRight,
  Check,
  CheckCircle2,
  Eye,
  EyeOff,
  Leaf,
  Loader2,
  Lock,
  Mail,
  MapPin,
  PackageCheck,
  ShieldCheck,
  X,
} from "lucide-react";
import { toast } from "sonner";

function getSafeNext(raw: string | null): string {
  if (!raw || !raw.startsWith("/") || raw.startsWith("//")) return "/";
  return raw;
}

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextUrl = getSafeNext(searchParams.get("next"));

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [capsLockOn, setCapsLockOn] = useState(false);
  const [loading, setLoading] = useState(false);
  const [signedIn, setSignedIn] = useState(false);
  const [error, setError] = useState("");
  const [errorKey, setErrorKey] = useState(0);

  // Forgot password modal state
  const [forgotOpen, setForgotOpen] = useState(false);
  const [resetEmail, setResetEmail] = useState("");
  const [resetLoading, setResetLoading] = useState(false);
  const [resetSent, setResetSent] = useState(false);
  const [resetError, setResetError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading || signedIn) return;

    setError("");
    setLoading(true);
    let success = false;

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data?.error || "Invalid email or password.");
        setErrorKey((k) => k + 1);
        return;
      }

      success = true;
      setSignedIn(true);
      toast.success(`Welcome back, ${data.user?.name || "Customer"}!`);
      router.push(nextUrl);
      router.refresh();
    } catch {
      setError("Something went wrong. Please try again.");
      setErrorKey((k) => k + 1);
    } finally {
      if (!success) setLoading(false);
    }
  };

  const openForgotModal = () => {
    setResetEmail(email.trim());
    setResetError("");
    setResetSent(false);
    setForgotOpen(true);
  };

  const closeForgotModal = () => {
    if (resetLoading) return;
    setForgotOpen(false);
  };

  const handleForgotSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (resetLoading) return;

    const targetEmail = resetEmail.trim().toLowerCase();
    if (!targetEmail) {
      setResetError("Please enter your email address.");
      return;
    }

    setResetError("");
    setResetLoading(true);

    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: targetEmail }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setResetError(
          data?.error || "Unable to send reset link. Please try again.",
        );
        return;
      }

      setResetSent(true);
      toast.success("Password reset instructions sent if the account exists.");
    } catch {
      setResetError("Something went wrong. Please try again.");
    } finally {
      setResetLoading(false);
    }
  };

  const registerHref =
    nextUrl !== "/"
      ? `/register?next=${encodeURIComponent(nextUrl)}`
      : "/register";

  const busy = loading || signedIn;

  return (
    <main className="min-h-screen flex bg-[#FAF9F6]">
      {/* Left Column: Visual Enterprise Showcase (Hidden on Mobile) */}
      <section className="hidden lg:flex lg:w-[48%] xl:w-[52%] relative bg-stone-900 overflow-hidden flex-col justify-between p-12">
        {/* Background Image with warm muted overlay */}
        <div className="absolute inset-0">
          <Image
            src="/login.png"
            alt="Trumate Sustainable Enterprise Solutions"
            fill
            priority
            sizes="(min-width: 1280px) 52vw, (min-width: 1024px) 48vw, 100vw"
            className="object-cover opacity-55 mix-blend-luminosity brightness-[0.75]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-stone-950 via-stone-900/60 to-transparent" />
        </div>

        {/* Top Branding */}
        <div className="relative z-10">
          <Link href="/" className="inline-block">
            <Image
              src="/logo.png"
              alt="Trumate"
              width={150}
              height={65}
              unoptimized
              className="h-10 w-auto object-contain brightness-0 invert"
            />
          </Link>
        </div>

        {/* Story & Features */}
        <div className="relative z-10 max-w-lg space-y-8 mb-4 text-white">
          <div className="space-y-3">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/25 bg-[#1C3516]/60 px-3.5 py-1 text-xs font-semibold tracking-wider uppercase text-amber-100 backdrop-blur-md">
              <Leaf className="size-3.5 text-emerald-300" />
              Enterprise Sustainable Solutions
            </span>
            <h2 className="font-serif text-3xl xl:text-4xl font-semibold leading-tight tracking-tight">
              One account. Complete sustainable packaging.
            </h2>
            <p className="text-stone-300 text-sm leading-relaxed">
              Serving hotels, restaurants, caterers, and corporate partners
              across India with certified eco-friendly tableware, customized
              packaging, and bulk fulfillment.
            </p>
          </div>

          <div className="space-y-4 pt-4 border-t border-white/10">
            <div className="flex gap-3.5">
              <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-white/10 backdrop-blur-md text-amber-100">
                <PackageCheck className="size-5" />
              </div>
              <div>
                <h4 className="text-sm font-semibold">Consolidated Orders</h4>
                <p className="text-xs text-stone-400 mt-0.5">
                  Track bulk purchases, custom packing, and active delivery
                  pipelines.
                </p>
              </div>
            </div>

            <div className="flex gap-3.5">
              <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-white/10 backdrop-blur-md text-amber-100">
                <MapPin className="size-5" />
              </div>
              <div>
                <h4 className="text-sm font-semibold">Saved Locations</h4>
                <p className="text-xs text-stone-400 mt-0.5">
                  Save multiple dispatch addresses for rapid checkout.
                </p>
              </div>
            </div>

            <div className="flex gap-3.5">
              <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-white/10 backdrop-blur-md text-amber-100">
                <ShieldCheck className="size-5" />
              </div>
              <div>
                <h4 className="text-sm font-semibold">
                  Verified Quality Standards
                </h4>
                <p className="text-xs text-stone-400 mt-0.5">
                  100% biodegradable, certified food-grade, robust packaging.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="relative z-10 text-xs text-stone-400">
          © {new Date().getFullYear()} Trumate Enterprises. All rights reserved.
        </div>
      </section>

      {/* Right Column: Authentication Form */}
      <section className="flex-1 flex flex-col justify-center px-4 sm:px-8 md:px-16 lg:px-12 xl:px-20 py-12">
        <div className="mx-auto w-full max-w-[420px] space-y-7">
          {/* Mobile logo only */}
          <div className="lg:hidden flex justify-center mb-4">
            <Link href="/">
              <Image
                src="/logo.png"
                alt="Trumate"
                width={150}
                height={65}
                unoptimized
                className="h-10 w-auto object-contain"
              />
            </Link>
          </div>

          <div className="text-center lg:text-left">
            <h1 className="font-serif text-3xl font-semibold tracking-tight text-stone-900">
              Welcome back
            </h1>
            <p className="mt-2 text-sm text-stone-600 leading-relaxed">
              {nextUrl === "/checkout" ? (
                <>
                  Sign in to complete your{" "}
                  <span className="font-medium text-[#1C3516]">checkout</span>{" "}
                  and manage delivery addresses.
                </>
              ) : (
                "Sign in to manage your Trumate orders and account."
              )}
            </p>
          </div>

          {error && (
            <div
              key={errorKey}
              role="alert"
              className="flex items-start gap-3 rounded-xl border border-red-100 bg-red-50/70 p-4 text-sm text-red-800 animate-in fade-in slide-in-from-top-1 duration-200"
            >
              <AlertCircle className="mt-0.5 size-4 shrink-0 text-red-600" />
              <p className="leading-snug">{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4.5">
            <div>
              <label
                htmlFor="login-email"
                className="mb-1.5 block text-xs font-bold tracking-wider text-stone-700 uppercase"
              >
                Email Address
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 size-4.5 -translate-y-1/2 text-stone-400" />
                <input
                  id="login-email"
                  type="email"
                  required
                  autoComplete="email"
                  disabled={busy}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@company.com"
                  className="h-11.5 w-full rounded-xl border border-stone-200 bg-white pl-10.5 pr-4 text-sm text-stone-900 placeholder:text-stone-400 outline-none transition focus:border-[#1C3516]/60 focus:ring-2 focus:ring-[#1C3516]/12 disabled:bg-stone-50 disabled:opacity-70"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label
                  htmlFor="login-password"
                  className="block text-xs font-bold tracking-wider text-stone-700 uppercase"
                >
                  Password
                </label>
                <button
                  type="button"
                  onClick={openForgotModal}
                  className="cursor-pointer text-xs font-semibold text-[#1C3516] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1C3516]"
                >
                  Forgot password?
                </button>
              </div>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 size-4.5 -translate-y-1/2 text-stone-400" />
                <input
                  id="login-password"
                  type={showPassword ? "text" : "password"}
                  required
                  autoComplete="current-password"
                  disabled={busy}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  onKeyDown={(e) =>
                    setCapsLockOn(e.getModifierState("CapsLock"))
                  }
                  onKeyUp={(e) => setCapsLockOn(e.getModifierState("CapsLock"))}
                  onBlur={() => setCapsLockOn(false)}
                  placeholder="Enter your password"
                  className="h-11.5 w-full rounded-xl border border-stone-200 bg-white pl-10.5 pr-11 text-sm text-stone-900 placeholder:text-stone-400 outline-none transition focus:border-[#1C3516]/60 focus:ring-2 focus:ring-[#1C3516]/12 disabled:bg-stone-50 disabled:opacity-70"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  aria-pressed={showPassword}
                  className="absolute right-3 top-1/2 -translate-y-1/2 flex size-8 cursor-pointer items-center justify-center rounded-lg text-stone-400 transition hover:bg-stone-100 hover:text-[#1C3516] focus-visible:outline-2 focus-visible:outline-[#1C3516]"
                >
                  {showPassword ? (
                    <EyeOff className="size-4" />
                  ) : (
                    <Eye className="size-4" />
                  )}
                </button>
              </div>
              {capsLockOn && (
                <p
                  role="status"
                  className="mt-1.5 text-xs font-medium text-amber-700"
                >
                  Caps Lock is on
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={busy}
              className="mt-2.5 flex h-11.5 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#1C3516] text-sm font-semibold text-white shadow-sm transition duration-200 hover:bg-[#244620] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1C3516] active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {signedIn ? (
                <>
                  <Check className="size-4.5" />
                  Signed in
                </>
              ) : loading ? (
                <>
                  <Loader2 className="size-4.5 animate-spin" />
                  Signing in…
                </>
              ) : (
                <>
                  Sign in
                  <ArrowRight className="size-4.5" />
                </>
              )}
            </button>

            <p className="pt-2 text-center text-sm text-stone-600">
              New to Trumate?{" "}
              <Link
                href={registerHref}
                className="font-semibold text-[#1C3516] underline underline-offset-4 hover:text-[#244620]"
              >
                Create an account
              </Link>
            </p>
          </form>
        </div>
      </section>

      {/* Forgot Password Modal */}
      {forgotOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Reset password"
          onClick={closeForgotModal}
          className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/50 p-4 backdrop-blur-[2px]"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-3xl border border-stone-200 bg-white p-6 shadow-2xl"
          >
            <div className="flex items-start justify-between gap-3 border-b border-stone-100 pb-4">
              <div>
                <h2 className="font-serif text-xl font-semibold text-stone-900">
                  Reset your password
                </h2>
                <p className="mt-1 text-xs text-stone-500">
                  Enter your account email and we&apos;ll send a secure reset
                  link.
                </p>
              </div>
              <button
                type="button"
                disabled={resetLoading}
                onClick={closeForgotModal}
                aria-label="Close reset password dialog"
                className="cursor-pointer rounded-xl p-1.5 text-stone-400 transition hover:bg-stone-100 hover:text-stone-800 disabled:opacity-50"
              >
                <X className="size-4" />
              </button>
            </div>

            {resetSent ? (
              <div className="mt-5 space-y-4">
                <div className="flex items-start gap-3 rounded-2xl border border-[#1C3516]/20 bg-[#1C3516]/5 p-4 text-sm text-stone-800">
                  <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-[#1C3516]" />
                  <div>
                    <p className="font-semibold text-[#1C3516]">
                      Check your inbox
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-stone-600">
                      If an account exists for{" "}
                      <span className="font-medium text-stone-900">
                        {resetEmail.trim()}
                      </span>
                      , we&apos;ve sent a password reset link. It expires in 15
                      minutes.
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={closeForgotModal}
                  className="flex h-11 w-full cursor-pointer items-center justify-center rounded-xl bg-[#1C3516] text-sm font-semibold text-white transition hover:bg-[#244620]"
                >
                  Back to sign in
                </button>
              </div>
            ) : (
              <form onSubmit={handleForgotSubmit} className="mt-5 space-y-4">
                {resetError && (
                  <div
                    role="alert"
                    className="flex items-start gap-2.5 rounded-xl border border-red-100 bg-red-50/70 p-3 text-xs text-red-800"
                  >
                    <AlertCircle className="mt-0.5 size-4 shrink-0 text-red-600" />
                    <p>{resetError}</p>
                  </div>
                )}

                <div>
                  <label
                    htmlFor="forgot-email"
                    className="mb-1.5 block text-xs font-bold tracking-wider text-stone-700 uppercase"
                  >
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-stone-400" />
                    <input
                      id="forgot-email"
                      type="email"
                      required
                      autoFocus
                      autoComplete="email"
                      disabled={resetLoading}
                      value={resetEmail}
                      onChange={(e) => setResetEmail(e.target.value)}
                      placeholder="you@company.com"
                      className="h-11 w-full rounded-xl border border-stone-200 bg-white pl-10 pr-4 text-sm text-stone-900 placeholder:text-stone-400 outline-none transition focus:border-[#1C3516]/60 focus:ring-2 focus:ring-[#1C3516]/12 disabled:bg-stone-50"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-end gap-2 pt-1">
                  <button
                    type="button"
                    disabled={resetLoading}
                    onClick={closeForgotModal}
                    className="cursor-pointer rounded-xl border border-stone-300 bg-white px-4 py-2.5 text-xs font-semibold text-stone-700 hover:bg-stone-50 disabled:opacity-60"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={resetLoading}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#1C3516] px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-[#244620] disabled:opacity-60"
                  >
                    {resetLoading ? (
                      <>
                        <Loader2 className="size-3.5 animate-spin" />
                        Sending…
                      </>
                    ) : (
                      "Send reset link"
                    )}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </main>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[60vh] items-center justify-center bg-[#F3F4EF] text-sm text-stone-500">
          <Loader2 className="mr-2 size-4 animate-spin text-[#1C3516]" />
          Loading…
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  );
}