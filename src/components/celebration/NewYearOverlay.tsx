/* eslint-disable react-hooks/set-state-in-effect */
"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useState } from "react";
import { X } from "lucide-react";
import type {
  AnimationSize,
  CenterCrackersConfig,
  NewYearPluginConfig,
  OverlayPosition,
} from "@/config/newYearPlugin";

const DotLottieReact = dynamic(
  () =>
    import("@lottiefiles/dotlottie-react").then((mod) => mod.DotLottieReact),
  { ssr: false },
);

type NewYearOverlayProps = {
  config?: NewYearPluginConfig;
};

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

const DEFAULT_CONFIG: Required<Omit<NewYearPluginConfig, "centerCrackers">> & {
  centerCrackers: Required<CenterCrackersConfig>;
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

function isWithinDateWindow(
  now: Date,
  win: Required<NewYearPluginConfig>["activeWindow"],
): boolean {
  const m = now.getMonth() + 1;
  const d = now.getDate();

  if (win.startMonth > win.endMonth) {
    return (
      m > win.startMonth ||
      (m === win.startMonth && d >= win.startDay) ||
      m < win.endMonth ||
      (m === win.endMonth && d <= win.endDay)
    );
  }

  const afterStart =
    m > win.startMonth || (m === win.startMonth && d >= win.startDay);
  const beforeEnd = m < win.endMonth || (m === win.endMonth && d <= win.endDay);
  return afterStart && beforeEnd;
}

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
  };

  const [visible, setVisible] = useState(false);
  const [fading, setFading] = useState(false);
  const [useFallback, setUseFallback] = useState(false);
  const [centerError, setCenterError] = useState(false);
  const [centerVisible, setCenterVisible] = useState(true);

  const storageKey = `trumate_ny_plugin_${cfg.year}`;

  useEffect(() => {
    if (!cfg.enabled) {
      setVisible(false);
      return;
    }

    let dismissed = false;
    if (!cfg.forceShow && typeof window !== "undefined") {
      if (cfg.persistDismiss === "session") {
        dismissed = window.sessionStorage.getItem(storageKey) === "1";
      } else if (cfg.persistDismiss === "local") {
        dismissed = window.localStorage.getItem(storageKey) === "1";
      }
    }

    const inWindow = isWithinDateWindow(new Date(), cfg.activeWindow);
    setVisible(cfg.forceShow || (!dismissed && inWindow));
  }, [
    cfg.enabled,
    cfg.forceShow,
    cfg.persistDismiss,
    cfg.activeWindow,
    storageKey,
  ]);

  useEffect(() => {
    setCenterVisible(true);
    setCenterError(false);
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
      () => setCenterVisible(false),
      cfg.centerCrackers.autoHideMs,
    );
    return () => clearTimeout(timer);
  }, [visible, cfg.centerCrackers.enabled, cfg.centerCrackers.autoHideMs]);

  const FADE_DURATION_MS = 700;

  const handleClose = useCallback(() => {
    setFading(true);
    if (!cfg.forceShow && typeof window !== "undefined") {
      if (cfg.persistDismiss === "session") {
        window.sessionStorage.setItem(storageKey, "1");
      } else if (cfg.persistDismiss === "local") {
        window.localStorage.setItem(storageKey, "1");
      }
    }
    setTimeout(() => {
      setVisible(false);
      setFading(false);
    }, FADE_DURATION_MS);
  }, [cfg.forceShow, cfg.persistDismiss, storageKey]);

  useEffect(() => {
    if (!visible || cfg.autoHideMs <= 0) return;
    const timer = setTimeout(() => {
      handleClose();
    }, cfg.autoHideMs);
    return () => clearTimeout(timer);
  }, [visible, cfg.autoHideMs, handleClose]);

  useEffect(() => {
    if (!visible || cfg.autoHideMs <= 0) return;
    const timer = setTimeout(() => handleClose(), cfg.autoHideMs);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible, cfg.autoHideMs]);

  if (!visible) return null;

  const showCrackers =
    cfg.centerCrackers.enabled &&
    centerVisible &&
    !centerError &&
    Boolean(cfg.centerCrackers.lottieSrc);

  return (
    <div
      style={{ transitionDuration: `${FADE_DURATION_MS}ms` }}
      className={`pointer-events-none fixed inset-0 z-[9990] transition-all ease-out ${
        fading ? "scale-[0.98] opacity-0" : "scale-100 opacity-100"
      }`}
    >
      {/* Crackers Animation Layer */}
      {showCrackers && (
        <div
          style={{
            opacity: Math.min(1, Math.max(0, cfg.centerCrackers.opacity)),
          }}
          className={`pointer-events-none select-none bg-transparent transition-opacity duration-300 ${
            CRACKERS_POSITION_CLASSES[cfg.centerCrackers.position]
          }`}
        >
          <div
            className={`bg-transparent ${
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
                  setCenterError(true);
                });
              }}
            />
          </div>
        </div>
      )}

      {/* Hanging Top-Right Animation */}
      <div
        className={`group pointer-events-none fixed right-0 top-0 z-[9991] select-none bg-transparent ${
          CORNER_SIZE_CLASSES[cfg.size]
        }`}
      >
        {cfg.dismissible && (
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close celebration animation"
            className="pointer-events-auto absolute right-2 top-2 z-10 cursor-pointer rounded-full bg-black/25 p-1 text-white/80 opacity-0 backdrop-blur-xs transition-opacity hover:bg-black/50 hover:text-white group-hover:opacity-100"
          >
            <X className="size-3.5" />
          </button>
        )}

        {cfg.lottieSrc && !useFallback ? (
          <DotLottieReact
            src={cfg.lottieSrc}
            loop={cfg.loop}
            autoplay={cfg.autoplay}
            style={{ width: "100%", height: "100%", background: "transparent" }}
            dotLottieRefCallback={(dotLottie) => {
              dotLottie?.addEventListener("loadError", () => {
                setUseFallback(true);
              });
            }}
          />
        ) : cfg.fallbackSrc ? (
          <img
            src={cfg.fallbackSrc}
            alt=""
            className="h-full w-full object-contain"
          />
        ) : null}
      </div>
    </div>
  );
}
