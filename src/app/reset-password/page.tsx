"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Leaf,
  Loader2,
  Lock,
} from "lucide-react";
import { toast } from "sonner";

function ResetPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = (searchParams.get("token") || "").trim();

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading || done) return;

    setError("");

    if (!token) {
      setError("Reset token is missing. Please request a new reset link.");
      return;
    }

    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data?.error || "This reset link is invalid or has expired.");
        return;
      }

      setDone(true);
      toast.success("Password updated. Redirecting to sign in…");
      window.setTimeout(() => {
        router.push("/login");
        router.refresh();
      }, 1200);
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex min-h-screen flex-col justify-center bg-[#FAF9F6] px-4 py-12 sm:px-8">
      <div className="mx-auto w-full max-w-[420px] space-y-7 rounded-3xl border border-stone-200/80 bg-white p-7 shadow-sm sm:p-8">
        <div className="flex flex-col items-center text-center">
          <Link href="/" className="mb-4 inline-block">
            <Image
              src="/logo.png"
              alt="Trumate"
              width={150}
              height={65}
              unoptimized
              className="h-10 w-auto object-contain"
            />
          </Link>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#1C3516]/8 px-3 py-1 text-[11px] font-semibold tracking-wider text-[#1C3516] uppercase">
            <Leaf className="size-3" />
            Account Recovery
          </span>
          <h1 className="mt-3 font-serif text-2xl font-semibold tracking-tight text-stone-900">
            Set a new password
          </h1>
          <p className="mt-1.5 text-sm text-stone-600">
            Choose a strong password with at least 8 characters.
          </p>
        </div>

        {!token ? (
          <div className="space-y-4">
            <div
              role="alert"
              className="flex items-start gap-3 rounded-xl border border-red-100 bg-red-50/70 p-4 text-sm text-red-800"
            >
              <AlertCircle className="mt-0.5 size-4 shrink-0 text-red-600" />
              <p>
                Missing or invalid reset token. Request a fresh link from the
                sign-in screen.
              </p>
            </div>
            <Link
              href="/login"
              className="flex h-11 w-full items-center justify-center rounded-xl bg-[#1C3516] text-sm font-semibold text-white transition hover:bg-[#244620]"
            >
              Back to Sign in
            </Link>
          </div>
        ) : done ? (
          <div className="space-y-4">
            <div className="flex items-start gap-3 rounded-2xl border border-[#1C3516]/20 bg-[#1C3516]/5 p-4 text-sm text-stone-800">
              <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-[#1C3516]" />
              <div>
                <p className="font-semibold text-[#1C3516]">Password updated</p>
                <p className="mt-1 text-xs text-stone-600">
                  You can now sign in with your new password.
                </p>
              </div>
            </div>
            <Link
              href="/login"
              className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#1C3516] text-sm font-semibold text-white transition hover:bg-[#244620]"
            >
              Continue to Sign in
              <ArrowRight className="size-4" />
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div
                role="alert"
                className="flex items-start gap-3 rounded-xl border border-red-100 bg-red-50/70 p-3.5 text-sm text-red-800"
              >
                <AlertCircle className="mt-0.5 size-4 shrink-0 text-red-600" />
                <p className="leading-snug">{error}</p>
              </div>
            )}

            <div>
              <label
                htmlFor="new-password"
                className="mb-1.5 block text-xs font-bold tracking-wider text-stone-700 uppercase"
              >
                New Password
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-stone-400" />
                <input
                  id="new-password"
                  type={showPassword ? "text" : "password"}
                  required
                  minLength={8}
                  autoComplete="new-password"
                  disabled={loading}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 8 characters"
                  className="h-11.5 w-full rounded-xl border border-stone-200 bg-white pr-11 pl-10 text-sm text-stone-900 outline-none transition focus:border-[#1C3516]/60 focus:ring-2 focus:ring-[#1C3516]/12 disabled:bg-stone-50"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute top-1/2 right-3 flex size-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-lg text-stone-400 hover:bg-stone-100 hover:text-[#1C3516]"
                >
                  {showPassword ? (
                    <EyeOff className="size-4" />
                  ) : (
                    <Eye className="size-4" />
                  )}
                </button>
              </div>
            </div>

            <div>
              <label
                htmlFor="confirm-password"
                className="mb-1.5 block text-xs font-bold tracking-wider text-stone-700 uppercase"
              >
                Confirm New Password
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-stone-400" />
                <input
                  id="confirm-password"
                  type={showConfirm ? "text" : "password"}
                  required
                  minLength={8}
                  autoComplete="new-password"
                  disabled={loading}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter new password"
                  className="h-11.5 w-full rounded-xl border border-stone-200 bg-white pr-11 pl-10 text-sm text-stone-900 outline-none transition focus:border-[#1C3516]/60 focus:ring-2 focus:ring-[#1C3516]/12 disabled:bg-stone-50"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirm((s) => !s)}
                  aria-label={showConfirm ? "Hide password" : "Show password"}
                  className="absolute top-1/2 right-3 flex size-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-lg text-stone-400 hover:bg-stone-100 hover:text-[#1C3516]"
                >
                  {showConfirm ? (
                    <EyeOff className="size-4" />
                  ) : (
                    <Eye className="size-4" />
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="mt-2 flex h-11.5 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#1C3516] text-sm font-semibold text-white transition hover:bg-[#244620] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? (
                <>
                  <Loader2 className="size-4 animate-spin" />
                  Updating password…
                </>
              ) : (
                <>
                  Reset Password
                  <ArrowRight className="size-4" />
                </>
              )}
            </button>

            <p className="pt-1 text-center text-sm text-stone-600">
              Remembered it?{" "}
              <Link
                href="/login"
                className="font-semibold text-[#1C3516] underline underline-offset-4 hover:text-[#244620]"
              >
                Sign in
              </Link>
            </p>
          </form>
        )}
      </div>
    </main>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[60vh] items-center justify-center bg-[#FAF9F6] text-sm text-stone-500">
          <Loader2 className="mr-2 size-4 animate-spin text-[#1C3516]" />
          Loading…
        </div>
      }
    >
      <ResetPasswordForm />
    </Suspense>
  );
}