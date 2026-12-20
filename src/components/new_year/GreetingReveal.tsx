"use client";

import Link from "next/link";
import { ArrowRight, X } from "lucide-react";
import type { GreetingConfig, Origin } from "@/config/newYearPlugin";

type GreetingRevealProps = {
  greeting: Required<GreetingConfig>;
  year: number;
  phase: "in" | "out";
  onClose: () => void;
};

type Layout = {
  /** Positions the text block on the screen */
  wrap: string;
  /** Aligns heading, subtitle and button inside the block */
  align: string;
  justify: string;
  /** Where the block starts from and returns to, relative to its resting place */
  gx: string;
  gy: string;
  gs: number;
  transformOrigin: string;
  size: string;
};

const CENTER_SIZE = "text-[clamp(2.75rem,10.5vw,8rem)]";
const CORNER_SIZE = "text-[clamp(2.25rem,6.5vw,5rem)]";
const CORNER_EDGE = "px-5 sm:px-12 lg:px-20";

const LAYOUTS: Record<Origin, Layout> = {
  center: {
    wrap: "items-center justify-center px-5",
    align: "items-center text-center",
    justify: "justify-center",
    gx: "0px",
    gy: "0px",
    gs: 0.88,
    transformOrigin: "center",
    size: CENTER_SIZE,
  },
  "top-left": {
    wrap: `items-start justify-start pt-28 ${CORNER_EDGE}`,
    align: "items-start text-left",
    justify: "justify-start",
    gx: "-28vw",
    gy: "-22vh",
    gs: 0.5,
    transformOrigin: "top left",
    size: CORNER_SIZE,
  },
  "top-right": {
    wrap: `items-start justify-end pt-28 ${CORNER_EDGE}`,
    align: "items-end text-right",
    justify: "justify-end",
    gx: "28vw",
    gy: "-22vh",
    gs: 0.5,
    transformOrigin: "top right",
    size: CORNER_SIZE,
  },
  "bottom-left": {
    wrap: `items-end justify-start pb-24 ${CORNER_EDGE}`,
    align: "items-start text-left",
    justify: "justify-start",
    gx: "-28vw",
    gy: "22vh",
    gs: 0.5,
    transformOrigin: "bottom left",
    size: CORNER_SIZE,
  },
  "bottom-right": {
    // Extra bottom space keeps clear of the WhatsApp button
    wrap: `items-end justify-end pb-28 ${CORNER_EDGE}`,
    align: "items-end text-right",
    justify: "justify-end",
    gx: "28vw",
    gy: "22vh",
    gs: 0.5,
    transformOrigin: "bottom right",
    size: CORNER_SIZE,
  },
};

/** Seconds before the first letter starts, leaving room for the glow to appear */
const BASE_DELAY_S = 0.45;
const LETTER_STAGGER_S = 0.048;

const SPARKS = [
  { top: "-10%", left: "4%", size: 18, delay: 0, color: "#D9822B" },
  { top: "14%", left: "-5%", size: 12, delay: 0.6, color: "#2F5A24" },
  { top: "-6%", left: "50%", size: 14, delay: 1.1, color: "#F2B24C" },
  { top: "6%", left: "97%", size: 20, delay: 0.3, color: "#D9822B" },
  { top: "58%", left: "103%", size: 12, delay: 0.9, color: "#1C3516" },
  { top: "94%", left: "-3%", size: 16, delay: 1.4, color: "#F2B24C" },
  { top: "102%", left: "42%", size: 12, delay: 0.2, color: "#D9822B" },
  { top: "72%", left: "90%", size: 10, delay: 1.7, color: "#2F5A24" },
];

type Char = { ch: string; i: number };

export default function GreetingReveal({
  greeting,
  year,
  phase,
  onClose,
}: GreetingRevealProps) {
  const layout = LAYOUTS[greeting.origin];

  /* Number every letter once, so the stagger runs across both lines */
  const words = greeting.title
    .trim()
    .split(/\s+/)
    .map((word) => Array.from(word));
  const wordStarts: number[] = [];
  const titleLength = words.reduce((sum, word) => {
    wordStarts.push(sum);
    return sum + word.length;
  }, 0);

  const titleWords: Char[][] = words.map((word, wi) =>
    word.map((ch, ci) => ({ ch, i: wordStarts[wi] + ci })),
  );
  const yearChars: Char[] = greeting.showYear
    ? Array.from(String(year)).map((ch, k) => ({ ch, i: titleLength + k }))
    : [];
  const totalChars = titleLength + yearChars.length;

  const subtitleDelay = BASE_DELAY_S + totalChars * LETTER_STAGGER_S + 0.25;
  const fullTitle = `${greeting.title}${greeting.showYear ? ` ${year}` : ""}`;

  const groupVars = {
    "--ny-gx": layout.gx,
    "--ny-gy": layout.gy,
    "--ny-gs": layout.gs,
    "--ny-base": `${BASE_DELAY_S}s`,
    "--ny-sub-delay": `${subtitleDelay}s`,
    transformOrigin: layout.transformOrigin,
  } as React.CSSProperties;

  return (
    <div
      data-ny-phase={phase}
      aria-live="polite"
      className={`pointer-events-none fixed inset-0 z-[9995] flex select-none ${layout.wrap}`}
    >
      <div
        style={groupVars}
        className="ny-group relative isolate flex max-w-full flex-col"
      >
        {/* Soft light behind the text so it reads on any section of the page */}
        <div className="ny-glow" aria-hidden />

        {/* Sparkles that twinkle around the text */}
        {SPARKS.map((s, i) => (
          <svg
            key={i}
            aria-hidden
            viewBox="0 0 24 24"
            className="ny-spark"
            style={
              {
                top: s.top,
                left: s.left,
                width: s.size,
                height: s.size,
                color: s.color,
                "--d": `${s.delay}s`,
              } as React.CSSProperties
            }
          >
            <path
              fill="currentColor"
              d="M12 0l2.4 9.6L24 12l-9.6 2.4L12 24l-2.4-9.6L0 12l9.6-2.4z"
            />
          </svg>
        ))}

        <div className={`ny-float relative flex flex-col ${layout.align}`}>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close greeting"
            className="ny-close pointer-events-auto absolute -top-11 right-0 flex size-9 cursor-pointer items-center justify-center rounded-full bg-white/70 text-[#1C3516] ring-1 ring-[#1C3516]/15 backdrop-blur hover:scale-105 hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1C3516]"
          >
            <X className="size-4" />
          </button>

          <h2
            aria-label={fullTitle}
            className={`font-serif font-semibold leading-[0.95] tracking-tight text-[#1C3516] [perspective:800px] [text-shadow:0_1px_0_rgba(255,255,255,0.6)] ${layout.size}`}
          >
            <span
              aria-hidden
              className={`flex flex-wrap gap-x-[0.26em] ${layout.justify}`}
            >
              {titleWords.map((word, wi) => (
                <span key={wi} className="inline-flex whitespace-nowrap">
                  {word.map(({ ch, i }) => (
                    <span
                      key={i}
                      className="ny-char"
                      style={{ "--i": i } as React.CSSProperties}
                    >
                      {ch}
                    </span>
                  ))}
                </span>
              ))}
            </span>

            {yearChars.length > 0 && (
              <span
                aria-hidden
                className={`mt-[0.04em] flex text-[1.18em] ${layout.justify}`}
              >
                {yearChars.map(({ ch, i }) => (
                  <span
                    key={i}
                    className="ny-year"
                    style={{ "--i": i } as React.CSSProperties}
                  >
                    {ch}
                  </span>
                ))}
              </span>
            )}
          </h2>

          {greeting.subtitle && (
            <p className="ny-sub mt-5 max-w-[30ch] text-base font-medium text-[#18230F]/80 sm:max-w-[42ch] sm:text-lg">
              {greeting.subtitle}
            </p>
          )}

          {greeting.ctaLabel && greeting.ctaHref && (
            <Link
              href={greeting.ctaHref}
              onClick={onClose}
              className="ny-cta group pointer-events-auto mt-6 inline-flex h-11 items-center gap-2 rounded-full bg-[#1C3516] px-5 text-sm font-medium text-white shadow-lg shadow-[#1C3516]/25 transition-[background-color,translate,box-shadow] duration-300 hover:-translate-y-0.5 hover:bg-[#244620] hover:shadow-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1C3516]"
            >
              {greeting.ctaLabel}
              <ArrowRight className="size-4 transition-transform duration-300 group-hover:translate-x-1" />
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
