/* eslint-disable react-hooks/set-state-in-effect */
"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useState } from "react";
import { X } from "lucide-react";
import type {
  AnimationSize,
  CenterCrackersConfig,
  GreetingConfig,
  NewYearPluginConfig,
  OverlayPosition,
} from "@/config/newYearPlugin";

import { NEW_YEAR_CSS } from "../new_year/styles";
import { isWithinDateWindow, readDismissed, writeDismissed } from "../new_year/utils";
import GreetingLayer from "../new_year/GreetingLayer";

const DotLottieReact = dynamic(
  () =>
    import("@lottiefiles/dotlottie-react").then((mod) => mod.DotLottieReact),
  { ssr: false },
);

type NewYearOverlayProps = {
  config?: NewYearPluginConfig;
};

/* ---------- Defaults ---------- */

const DEFAULT_CENTER_CRACKERS: Required<CenterCrackersConfig> = {
  enabled: false,
  lottieSrc: "/animations/Season Fireworks.lottie",
  loop: true,
  autoplay: true,
  size: "lg",
  opacity: 0.65,
  autoHideMs: 0,
  position: "bottom-left",
};

const DEFAULT_GREETING: Required<GreetingConfig> = {
  enabled: true,
  origin: "center",
  title: "Happy New Year",
  showYear: true,
  subtitle: "Wishing you a bright, sustainable and prosperous year ahead.",
  ctaLabel: "",
  ctaHref: "/products",
  confetti: true,
  fireworks: true,
  autoHideMs: 9000,
  persistDismiss: "session",
  activeWindow: { startMonth: 12, startDay: 31, endMonth: 1, endDay: 7 },
};

const DEFAULT_CONFIG: Required<
  Omit<NewYearPluginConfig, "centerCrackers" | "greeting">
> & {
  centerCrackers: Required<CenterCrackersConfig>;
  greeting: Required<GreetingConfig>;
} = {
  enabled: true,
  year: 2027,
  forceShow: false,
  activeWindow: {
    startMonth: 12,
    startDay: 26,
    endMonth: 1,
    endDay: 7,
  },
  position: "top-right",
  lottieSrc: "/animations/Christmas Lights.lottie",
  fallbackSrc: "",
  loop: true,
  autoplay: true,
  badgeText: "",
  size: "md",
  dismissible: true,
  autoHideMs: 0,
  persistDismiss: "session",
  centerCrackers: DEFAULT_CENTER_CRACKERS,
  greeting: DEFAULT_GREETING,
};

const CORNER_SIZE_CLASSES: Record<AnimationSize, string> = {
  sm: "w-32 h-32 sm:w-40 sm:h-40",
  md: "w-44 h-44 sm:w-56 sm:h-56",
  lg: "w-56 h-56 sm:w-72 sm:h-72",
};

const CENTER_SIZE_CLASSES: Record<AnimationSize, string> = {
  sm: "w-48 h-48 sm:w-64 sm:h-64",
  md: "w-64 h-64 sm:w-80 sm:h-80",
  lg: "w-72 h-72 sm:w-96 sm:h-96",
};

const CRACKERS_POSITION_CLASSES: Record<OverlayPosition, string> = {
  "bottom-left": "fixed bottom-4 left-4 sm:bottom-6 sm:left-6",
  "bottom-right": "fixed bottom-4 right-4 sm:bottom-6 sm:right-6",
  "top-left": "fixed top-20 left-4 sm:top-24 sm:left-6",
  "top-right": "fixed top-20 right-4 sm:top-24 sm:right-6",
  center: "fixed inset-0 flex items-center justify-center",
};

/** Must match the exit animation lengths in new-year/styles.ts */
const EXIT_MS = 900;

/* ---------- Component ---------- */

export default function NewYearOverlay({ config }: NewYearOverlayProps) {
  const cfg = {
    ...DEFAULT_CONFIG,
    ...config,
    activeWindow: {
      ...DEFAULT_CONFIG.activeWindow,
      ...config?.activeWindow,
    },
    centerCrackers: {
      ...DEFAULT_CENTER_CRACKERS,
      ...config?.centerCrackers,
    },
    greeting: {
      ...DEFAULT_GREETING,
      ...config?.greeting,
      activeWindow: {
        ...DEFAULT_GREETING.activeWindow,
        ...config?.greeting?.activeWindow,
      },
    },
  };

  const [visible, setVisible] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [useFallback, setUseFallback] = useState(false);
  const [crackersError, setCrackersError] = useState(false);
  const [crackersVisible, setCrackersVisible] = useState(true);

  const storageKey = `trumate_ny_plugin_${cfg.year}`;
  const { startMonth, startDay, endMonth, endDay } = cfg.activeWindow;

  // Depends on plain values, not the activeWindow object. That object is rebuilt on
  // every render, which would re-run this effect and bring the overlay back after
  // the visitor closed it.
  useEffect(() => {
    if (!cfg.enabled) {
      setVisible(false);
      return;
    }
    const dismissed = cfg.forceShow
      ? false
      : readDismissed(cfg.persistDismiss, storageKey);
    const inWindow = isWithinDateWindow(new Date(), {
      startMonth,
      startDay,
      endMonth,
      endDay,
    });
    setVisible(cfg.forceShow || (!dismissed && inWindow));
  }, [
    cfg.enabled,
    cfg.forceShow,
    cfg.persistDismiss,
    storageKey,
    startMonth,
    startDay,
    endMonth,
    endDay,
  ]);

  useEffect(() => {
    setCrackersVisible(true);
    setCrackersError(false);
  }, [visible, cfg.centerCrackers.lottieSrc]);

  useEffect(() => {
    if (
      !visible ||
      !cfg.centerCrackers.enabled ||
      cfg.centerCrackers.autoHideMs <= 0
    ) {
      return;
    }
    const timer = setTimeout(
      () => setCrackersVisible(false),
      cfg.centerCrackers.autoHideMs,
    );
    return () => clearTimeout(timer);
  }, [visible, cfg.centerCrackers.enabled, cfg.centerCrackers.autoHideMs]);

  const handleClose = useCallback(() => {
    if (leaving) return;
    setLeaving(true);
    if (!cfg.forceShow) writeDismissed(cfg.persistDismiss, storageKey);
    setTimeout(() => {
      setVisible(false);
      setLeaving(false);
    }, EXIT_MS);
  }, [leaving, cfg.forceShow, cfg.persistDismiss, storageKey]);

  useEffect(() => {
    if (!visible || cfg.autoHideMs <= 0) return;
    const timer = setTimeout(handleClose, cfg.autoHideMs);
    return () => clearTimeout(timer);
  }, [visible, cfg.autoHideMs, handleClose]);

  const showCrackers =
    cfg.centerCrackers.enabled &&
    crackersVisible &&
    !crackersError &&
    Boolean(cfg.centerCrackers.lottieSrc);

  return (
    <>
      <style>{NEW_YEAR_CSS}</style>

      {visible && (
        <div
          data-ny-phase={leaving ? "out" : "in"}
          className="pointer-events-none fixed inset-0 z-[9990]"
        >
          {/* Fireworks (Lottie) layer: the outer box holds your opacity setting,
              the inner box plays the entrance and exit */}
          {showCrackers && (
            <div
              style={{
                opacity: Math.min(1, Math.max(0, cfg.centerCrackers.opacity)),
              }}
              className={`pointer-events-none select-none bg-transparent ${
                CRACKERS_POSITION_CLASSES[cfg.centerCrackers.position]
              }`}
            >
              <div
                className={`ny-crackers bg-transparent ${
                  cfg.centerCrackers.position === "center"
                    ? CENTER_SIZE_CLASSES[cfg.centerCrackers.size]
                    : CORNER_SIZE_CLASSES[cfg.centerCrackers.size]
                }`}
              >
                <DotLottieReact
                  src={cfg.centerCrackers.lottieSrc}
                  loop={cfg.centerCrackers.loop}
                  autoplay={cfg.centerCrackers.autoplay}
                  style={{
                    width: "100%",
                    height: "100%",
                    background: "transparent",
                  }}
                  dotLottieRefCallback={(dotLottie) => {
                    dotLottie?.addEventListener("loadError", () => {
                      setCrackersError(true);
                    });
                  }}
                />
              </div>
            </div>
          )}

          {/* Hanging lights: drop in with a soft bounce, then sway gently */}
          <div
            className={`ny-lights group pointer-events-none fixed right-0 top-0 z-[9991] select-none bg-transparent ${
              CORNER_SIZE_CLASSES[cfg.size]
            }`}
          >
            {cfg.dismissible && (
              <button
                type="button"
                onClick={handleClose}
                aria-label="Close celebration animation"
                className="ny-close pointer-events-auto absolute right-2 top-2 z-10 flex size-7 cursor-pointer items-center justify-center rounded-full bg-black/30 text-white/90 opacity-60 backdrop-blur-sm hover:scale-110 hover:bg-black/55 hover:opacity-100 focus-visible:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                <X className="size-3.5" />
              </button>
            )}

            <div className="ny-lights-sway h-full w-full">
              {cfg.lottieSrc && !useFallback ? (
                <DotLottieReact
                  src={cfg.lottieSrc}
                  loop={cfg.loop}
                  autoplay={cfg.autoplay}
                  style={{
                    width: "100%",
                    height: "100%",
                    background: "transparent",
                  }}
                  dotLottieRefCallback={(dotLottie) => {
                    dotLottie?.addEventListener("loadError", () => {
                      setUseFallback(true);
                    });
                  }}
                />
              ) : cfg.fallbackSrc ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={cfg.fallbackSrc}
                  alt=""
                  className="h-full w-full object-contain"
                />
              ) : null}
            </div>
          </div>
        </div>
      )}

      {/* "Happy New Year" greeting: runs on its own timing, separate from the layers above */}
      <GreetingLayer
        greeting={cfg.greeting}
        year={cfg.year}
        forceShow={cfg.forceShow}
        enabled={cfg.enabled}
      />
    </>
  );
}