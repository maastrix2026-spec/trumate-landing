export type CornerPosition =
  | "bottom-left"
  | "bottom-right"
  | "top-left"
  | "top-right";

export type AnimationSize = "sm" | "md" | "lg";

export type OverlayPosition =
  | "bottom-left"
  | "bottom-right"
  | "top-left"
  | "top-right"
  | "center";

/** Where the greeting (and its confetti) comes from */
export type Origin =
  | "center"
  | "top-left"
  | "top-right"
  | "bottom-left"
  | "bottom-right";

export type PersistMode = "none" | "session" | "local";

export type DateWindow = {
  startMonth: number; // 1–12
  startDay: number; // 1–31
  endMonth: number; // 1–12
  endDay: number; // 1–31
};

export interface CenterCrackersConfig {
  enabled?: boolean;
  /** Path or URL to your firecrackers .lottie or .json file */
  lottieSrc?: string;
  loop?: boolean;
  autoplay?: boolean;
  size?: AnimationSize;
  opacity?: number;
  autoHideMs?: number;
  position?: OverlayPosition;
}

/** Animated "Happy New Year" greeting with confetti and fireworks (no card) */
export interface GreetingConfig {
  enabled?: boolean;
  /** "center" or a corner. The text flies in from there and returns there on exit */
  origin?: Origin;
  /** Main heading, revealed letter by letter */
  title?: string;
  /** Adds the year after the title with a golden shimmer */
  showYear?: boolean;
  /** One short line under the heading. Use "" to hide it */
  subtitle?: string;
  /** Leave ctaLabel as "" to hide the button */
  ctaLabel?: string;
  ctaHref?: string;
  /** Confetti cannons fired from the origin */
  confetti?: boolean;
  /** Rockets that burst into sparks */
  fireworks?: boolean;
  /** 0 keeps it on screen until the visitor closes it */
  autoHideMs?: number;
  /** Tracked separately from the main overlay */
  persistDismiss?: PersistMode;
  /** Dates when the greeting appears (ignored when forceShow is true) */
  activeWindow?: DateWindow;
}

export interface NewYearPluginConfig {
  enabled?: boolean;
  year?: number;
  forceShow?: boolean;
  activeWindow?: DateWindow;
  position?: CornerPosition;
  /** Hanging corner .lottie file */
  lottieSrc?: string;
  fallbackSrc?: string;
  loop?: boolean;
  autoplay?: boolean;
  badgeText?: string;
  size?: AnimationSize;
  dismissible?: boolean;
  autoHideMs?: number;
  persistDismiss?: PersistMode;
  /** Second crackers animation layer */
  centerCrackers?: CenterCrackersConfig;
  /** Happy New Year greeting */
  greeting?: GreetingConfig;
}

export const newYearPluginConfig: NewYearPluginConfig = {
  enabled: true,
  year: 2027,
  // Testing only: set to false before going live so the date windows are used
  forceShow: true,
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
  // Auto-dismiss after 8 seconds (8000ms); set to 0 to stay open until closed
  autoHideMs: 8000,
  // "none" ensures it shows again whenever the page reloads
  persistDismiss: "none",
  centerCrackers: {
    enabled: true,
    lottieSrc: "/animations/Season Fireworks.lottie",
    loop: true,
    position: "bottom-left",
    autoplay: true,
    opacity: 0.65,
    size: "lg",
    autoHideMs: 0,
  },
  greeting: {
    enabled: true,
    // Try "center", "top-left", "top-right", "bottom-left" or "bottom-right"
    origin: "center",
    title: "Happy New Year",
    showYear: true,
    subtitle: "Wishing you a bright, sustainable and prosperous year ahead.",
    ctaLabel: "Explore products",
    ctaHref: "/products",
    confetti: true,
    fireworks: true,
    autoHideMs: 9000,
    // Shown once per browser session so it doesn't repeat on every page
    persistDismiss: "session",
    activeWindow: {
      startMonth: 12,
      startDay: 31,
      endMonth: 1,
      endDay: 7,
    },
  },
};