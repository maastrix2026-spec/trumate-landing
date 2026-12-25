"use client";

import { useRef, type CSSProperties, type ReactNode } from "react";
import { Leaf, type LucideIcon } from "lucide-react";

/** Staggers an element's entrance: <div className="auth-rise" style={rise(200)}> */
export const rise = (delayMs: number) =>
  ({ "--d": `${delayMs}ms` }) as CSSProperties;

type AuthShellProps = {
  heading: string;
  subheading: string;
  points: { icon: LucideIcon; text: string }[];
  children: ReactNode;
};

const AUTH_CSS = `
@keyframes auth-rise {
  from { opacity: 0; transform: translate3d(0, 18px, 0); }
  to   { opacity: 1; transform: translate3d(0, 0, 0); }
}
@keyframes auth-drift-a {
  0%, 100% { transform: translate3d(0, 0, 0) scale(1); }
  50%      { transform: translate3d(60px, 40px, 0) scale(1.12); }
}
@keyframes auth-drift-b {
  0%, 100% { transform: translate3d(0, 0, 0) scale(1); }
  50%      { transform: translate3d(-50px, -30px, 0) scale(1.08); }
}
@keyframes auth-float {
  0%, 100% { transform: translate3d(0, 0, 0) rotate(var(--r, 0deg)); }
  50%      { transform: translate3d(0, -18px, 0) rotate(calc(var(--r, 0deg) + 8deg)); }
}
@keyframes auth-shake {
  10%, 90% { transform: translateX(-1px); }
  20%, 80% { transform: translateX(2px); }
  30%, 50%, 70% { transform: translateX(-4px); }
  40%, 60% { transform: translateX(4px); }
}
@keyframes auth-pop {
  0%   { transform: scale(0.4); opacity: 0; }
  60%  { transform: scale(1.15); opacity: 1; }
  100% { transform: scale(1); opacity: 1; }
}

.auth-rise  { animation: auth-rise 0.85s cubic-bezier(0.16, 1, 0.3, 1) var(--d, 0ms) both; }
.auth-card  { animation: auth-rise 1.05s cubic-bezier(0.16, 1, 0.3, 1) 0.05s both; }
.auth-blob-a { animation: auth-drift-a 16s ease-in-out infinite; }
.auth-blob-b { animation: auth-drift-b 20s ease-in-out infinite; }
.auth-leaf  { animation: auth-float var(--t, 9s) ease-in-out var(--ld, 0s) infinite; }
.auth-shake { animation: auth-shake 0.5s cubic-bezier(0.36, 0.07, 0.19, 0.97) both; }
.auth-pop   { animation: auth-pop 0.45s cubic-bezier(0.34, 1.56, 0.64, 1) both; }

.auth-shine {
  position: absolute;
  inset: 0;
  background: linear-gradient(110deg, transparent 30%, rgba(255, 255, 255, 0.24) 50%, transparent 70%);
  transform: translateX(-120%);
  pointer-events: none;
}
.auth-btn:hover:not(:disabled) .auth-shine {
  transform: translateX(120%);
  transition: transform 0.9s cubic-bezier(0.16, 1, 0.3, 1);
}

@media (prefers-reduced-motion: reduce) {
  .auth-rise, .auth-card, .auth-blob-a, .auth-blob-b, .auth-leaf, .auth-shake, .auth-pop {
    animation: none !important;
  }
  .auth-spotlight { display: none; }
  .auth-btn:hover:not(:disabled) .auth-shine { transition: none; }
}
`;

const LEAVES = [
  { top: "12%", left: "62%", size: 64, rotate: "18deg", duration: "10s", delay: "0s" },
  { top: "58%", left: "8%", size: 96, rotate: "-24deg", duration: "13s", delay: "1.5s" },
  { top: "78%", left: "70%", size: 52, rotate: "40deg", duration: "9s", delay: "0.8s" },
  { top: "34%", left: "86%", size: 38, rotate: "-12deg", duration: "11s", delay: "2.2s" },
];

export default function AuthShell({
  heading,
  subheading,
  points,
  children,
}: AuthShellProps) {
  const panelRef = useRef<HTMLElement>(null);

  /* Moves a soft light under the cursor by updating CSS variables directly, with no re-render */
  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    const el = panelRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty("--mx", `${e.clientX - rect.left}px`);
    el.style.setProperty("--my", `${e.clientY - rect.top}px`);
  };

  return (
    <main className="grid min-h-[calc(100vh-80px)] bg-[#F3F4EF] lg:grid-cols-[1.05fr_1fr]">
      <style>{AUTH_CSS}</style>

      {/* Brand panel (desktop) */}
      <aside
        ref={panelRef}
        onPointerMove={handlePointerMove}
        className="group/panel relative hidden overflow-hidden bg-[#0e1f0a] lg:flex lg:flex-col lg:justify-between lg:p-14 xl:p-20"
      >
        <div
          aria-hidden
          className="absolute inset-0 bg-gradient-to-br from-[#244620] via-[#1C3516] to-[#0e1f0a]"
        />
        <div
          aria-hidden
          className="auth-blob-a absolute -left-24 top-10 size-[28rem] rounded-full bg-[#2F5A24]/70 blur-3xl"
        />
        <div
          aria-hidden
          className="auth-blob-b absolute -bottom-32 right-[-6rem] size-[30rem] rounded-full bg-[#D9822B]/25 blur-3xl"
        />
        <div
          aria-hidden
          className="absolute inset-0 opacity-[0.08] [background-image:radial-gradient(circle_at_1px_1px,white_1px,transparent_0)] [background-size:26px_26px] [mask-image:radial-gradient(ellipse_at_center,black,transparent_75%)]"
        />

        {LEAVES.map((leaf, i) => (
          <Leaf
            key={i}
            aria-hidden
            strokeWidth={1}
            className="auth-leaf absolute text-amber-100/15"
            style={
              {
                top: leaf.top,
                left: leaf.left,
                width: leaf.size,
                height: leaf.size,
                "--r": leaf.rotate,
                "--t": leaf.duration,
                "--ld": leaf.delay,
              } as CSSProperties
            }
          />
        ))}

        <div
          aria-hidden
          className="auth-spotlight pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover/panel:opacity-100 [background:radial-gradient(520px_circle_at_var(--mx,50%)_var(--my,30%),rgba(242,178,76,0.14),transparent_60%)]"
        />

        <div className="relative z-10 auth-rise flex items-center gap-2 font-serif text-xl tracking-wide text-amber-100">
          <Leaf className="size-5 text-[#F2B24C]" />
          Trumate
        </div>

        <div className="relative z-10 max-w-lg">
          <h2
            className="auth-rise font-serif text-4xl leading-[1.08] tracking-tight text-amber-50 xl:text-5xl"
            style={rise(150)}
          >
            {heading}
          </h2>
          <p
            className="auth-rise mt-5 text-base leading-7 text-stone-300"
            style={rise(280)}
          >
            {subheading}
          </p>

          <ul className="mt-9 space-y-4">
            {points.map(({ icon: Icon, text }, i) => (
              <li
                key={text}
                className="auth-rise flex items-center gap-3.5 text-[15px] text-amber-50/90"
                style={rise(420 + i * 120)}
              >
                <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-white/10 text-[#F2B24C] ring-1 ring-white/10">
                  <Icon className="size-4" />
                </span>
                {text}
              </li>
            ))}
          </ul>
        </div>

        <p
          className="auth-rise relative z-10 text-sm text-stone-400"
          style={rise(800)}
        >
          Trumate Enterprises, Bhubaneswar, Odisha
        </p>
      </aside>

      {/* Form side */}
      <div className="relative flex items-center justify-center overflow-hidden px-4 py-12 sm:px-6 lg:px-12">
        <div
          aria-hidden
          className="absolute inset-0 opacity-70 [background-image:radial-gradient(circle_at_1px_1px,rgba(28,53,22,0.12)_1px,transparent_0)] [background-size:22px_22px] [mask-image:radial-gradient(ellipse_at_center,black,transparent_80%)]"
        />
        <div
          aria-hidden
          className="auth-blob-a absolute -right-24 -top-24 size-96 rounded-full bg-[#D9822B]/15 blur-3xl"
        />
        <div
          aria-hidden
          className="auth-blob-b absolute -bottom-32 -left-20 size-96 rounded-full bg-[#2F5A24]/15 blur-3xl"
        />

        <div className="auth-card relative z-10 w-full max-w-md rounded-3xl bg-white/80 p-7 shadow-[0_30px_80px_-30px_rgba(28,53,22,0.35)] ring-1 ring-stone-200/80 backdrop-blur-xl sm:p-9">
          {children}
        </div>
      </div>
    </main>
  );
}