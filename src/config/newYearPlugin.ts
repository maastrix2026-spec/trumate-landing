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

export interface NewYearPluginConfig {
  enabled?: boolean;
  year?: number;
  forceShow?: boolean;
  activeWindow?: {
    startMonth: number; // 1–12
    startDay: number;   // 1–31
    endMonth: number;   // 1–12
    endDay: number;     // 1–31
  };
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
  persistDismiss?: "none" | "session" | "local";
  /** Second crackers animation layer */
  centerCrackers?: CenterCrackersConfig;
}

export const newYearPluginConfig: NewYearPluginConfig = {
  enabled: true,
  year: 2027,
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
};