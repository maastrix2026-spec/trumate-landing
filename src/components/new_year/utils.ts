import { useSyncExternalStore } from "react";
import type { DateWindow, PersistMode } from "@/config/newYearPlugin";

/** True when `now` falls inside the window. Handles windows that cross the new year. */
export function isWithinDateWindow(now: Date, win: DateWindow): boolean {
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

export function readDismissed(mode: PersistMode, key: string): boolean {
  if (typeof window === "undefined") return false;
  try {
    if (mode === "session") return window.sessionStorage.getItem(key) === "1";
    if (mode === "local") return window.localStorage.getItem(key) === "1";
  } catch {
    // Storage can be blocked (private mode), so treat it as "not dismissed"
  }
  return false;
}

export function writeDismissed(mode: PersistMode, key: string) {
  if (typeof window === "undefined") return;
  try {
    if (mode === "session") window.sessionStorage.setItem(key, "1");
    else if (mode === "local") window.localStorage.setItem(key, "1");
  } catch {
    // Ignore storage errors
  }
}

const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

function subscribeReducedMotion(onChange: () => void) {
  const media = window.matchMedia(REDUCED_MOTION_QUERY);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
}

/** Follows the visitor's "reduce motion" system setting */
export function usePrefersReducedMotion(): boolean {
  return useSyncExternalStore(
    subscribeReducedMotion,
    () => window.matchMedia(REDUCED_MOTION_QUERY).matches,
    () => false,
  );
}
