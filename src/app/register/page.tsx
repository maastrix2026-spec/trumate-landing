"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import {
  AlertCircle,
  ArrowRight,
  Check,
  Eye,
  EyeOff,
  Leaf,
  Loader2,
  Lock,
  Mail,
  MapPin,
  PackageCheck,
  Phone,
  ShieldCheck,
  User,
} from "lucide-react";
import { toast } from "sonner";

function getSafeNext(raw: string | null): string {
  if (!raw || !raw.startsWith("/") || raw.startsWith("//")) return "/";
  return raw;
}

function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextUrl = getSafeNext(searchParams.get("next"));

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [capsLockOn, setCapsLockOn] = useState(false);
  const [loading, setLoading] = useState(false);
  const [created, setCreated] = useState(false);
  const [error, setError] = useState("");
  const [errorKey, setErrorKey] = useState(0);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading || created) return;

    setError("");

    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      setErrorKey((k) => k + 1);
      return;
    }

    setLoading(true);
    let success = false;

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, phone, password }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data?.error || "Could not create account.");
        setErrorKey((k) => k + 1);
        return;
      }

      success = true;
      setCreated(true);
      toast.success("Account created! Continuing...");
      router.push(nextUrl);
      router.refresh();
    } catch {
      setError("Something went wrong. Please try again.");
      setErrorKey((k) => k + 1);
    } finally {
      if (!success) setLoading(false);
    }
  };

  const loginHref =
    nextUrl !== "/" ? `/login?next=${encodeURIComponent(nextUrl)}` : "/login";

  const busy = loading || created;

  return (
    <main className="min-h-screen flex bg-[#FAF9F6]">
      {/* Left Column: Visual Enterprise Showcase (Hidden on Mobile) */}
      <section className="hidden lg:flex lg:w-[48%] xl:w-[52%] relative bg-stone-900 overflow-hidden flex-col justify-between p-12">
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
              Built for hospitality, retail, and bulk dispatch.
            </h2>
            <p className="text-stone-300 text-sm leading-relaxed">
              Create your Trumate account to manage recurring orders, custom packaging specs, and multiple delivery locations without friction.
            </p>
          </div>

          <div className="space-y-4 pt-4 border-t border-white/10">
            <div className="flex gap-3.5">
              <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-white/10 backdrop-blur-md text-amber-100">
                <PackageCheck className="size-5" />
              </div>
              <div>
                <h4 className="text-sm font-semibold">Instant Order History</h4>
                <p className="text-xs text-stone-400 mt-0.5">
                  Re-order tableware, packaging, and supplies in a single click.
                </p>
              </div>
            </div>

            <div className="flex gap-3.5">
              <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-white/10 backdrop-blur-md text-amber-100">
                <MapPin className="size-5" />
              </div>
              <div>
                <h4 className="text-sm font-semibold">Multi-Address Book</h4>
                <p className="text-xs text-stone-400 mt-0.5">
                  Store kitchen, warehouse, and branch addresses for checkout.
                </p>
              </div>
            </div>

            <div className="flex gap-3.5">
              <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-white/10 backdrop-blur-md text-amber-100">
                <ShieldCheck className="size-5" />
              </div>
              <div>
                <h4 className="text-sm font-semibold">Verified Quality Standards</h4>
                <p className="text-xs text-stone-400 mt-0.5">
                  100% biodegradable, certified food-grade, enterprise-ready.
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

      {/* Right Column: Registration Form */}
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
              Create your account
            </h1>
            <p className="mt-2 text-sm text-stone-600 leading-relaxed">
              {nextUrl === "/checkout" ? (
                <>
                  Register to continue straight to{" "}
                  <span className="font-medium text-[#1C3516]">checkout</span>{" "}
                  and save your delivery address.
                </>
              ) : (
                "Save multiple delivery addresses and track your Trumate orders."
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

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="reg-name"
                className="mb-1.5 block text-xs font-bold tracking-wider text-stone-700 uppercase"
              >
                Full Name
              </label>
              <div className="relative">
                <User className="pointer-events-none absolute left-3.5 top-1/2 size-4.5 -translate-y-1/2 text-stone-400" />
                <input
                  id="reg-name"
                  type="text"
                  required
                  autoComplete="name"
                  disabled={busy}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your full name"
                  className="h-11.5 w-full rounded-xl border border-stone-200 bg-white pl-10.5 pr-4 text-sm text-stone-900 placeholder:text-stone-400 outline-none transition focus:border-[#1C3516]/60 focus:ring-2 focus:ring-[#1C3516]/12 disabled:bg-stone-50 disabled:opacity-70"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="reg-email"
                className="mb-1.5 block text-xs font-bold tracking-wider text-stone-700 uppercase"
              >
                Email Address
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 size-4.5 -translate-y-1/2 text-stone-400" />
                <input
                  id="reg-email"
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
              <label
                htmlFor="reg-phone"
                className="mb-1.5 block text-xs font-bold tracking-wider text-stone-700 uppercase"
              >
                Phone Number
              </label>
              <div className="relative">
                <Phone className="pointer-events-none absolute left-3.5 top-1/2 size-4.5 -translate-y-1/2 text-stone-400" />
                <input
                  id="reg-phone"
                  type="tel"
                  autoComplete="tel"
                  disabled={busy}
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 9876543210"
                  className="h-11.5 w-full rounded-xl border border-stone-200 bg-white pl-10.5 pr-4 text-sm text-stone-900 placeholder:text-stone-400 outline-none transition focus:border-[#1C3516]/60 focus:ring-2 focus:ring-[#1C3516]/12 disabled:bg-stone-50 disabled:opacity-70"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="reg-password"
                className="mb-1.5 block text-xs font-bold tracking-wider text-stone-700 uppercase"
              >
                Password
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 size-4.5 -translate-y-1/2 text-stone-400" />
                <input
                  id="reg-password"
                  type={showPassword ? "text" : "password"}
                  required
                  minLength={8}
                  autoComplete="new-password"
                  disabled={busy}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  onKeyDown={(e) => setCapsLockOn(e.getModifierState("CapsLock"))}
                  onKeyUp={(e) => setCapsLockOn(e.getModifierState("CapsLock"))}
                  onBlur={() => setCapsLockOn(false)}
                  placeholder="Minimum 8 characters"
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
              {created ? (
                <>
                  <Check className="size-4.5" />
                  Account created
                </>
              ) : loading ? (
                <>
                  <Loader2 className="size-4.5 animate-spin" />
                  Creating account…
                </>
              ) : (
                <>
                  Create Account
                  <ArrowRight className="size-4.5" />
                </>
              )}
            </button>

            <p className="pt-2 text-center text-sm text-stone-600">
              Already have an account?{" "}
              <Link
                href={loginHref}
                className="font-semibold text-[#1C3516] underline underline-offset-4 hover:text-[#244620]"
              >
                Sign in
              </Link>
            </p>
          </form>
        </div>
      </section>
    </main>
  );
}

export default function RegisterPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[60vh] items-center justify-center bg-[#F3F4EF] text-sm text-stone-500">
          <Loader2 className="mr-2 size-4 animate-spin text-[#1C3516]" />
          Loading…
        </div>
      }
    >
      <RegisterForm />
    </Suspense>
  );
}