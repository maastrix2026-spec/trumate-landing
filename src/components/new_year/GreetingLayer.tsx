/* eslint-disable react-hooks/set-state-in-effect */
"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { GreetingConfig } from "@/config/newYearPlugin";
import CelebrationCanvas from "./CelebrationCanvas";
import GreetingReveal from "./GreetingReveal";
import {
  isWithinDateWindow,
  readDismissed,
  usePrefersReducedMotion,
  writeDismissed,
} from "./utils";

/** Must match the exit animation length in styles.ts */
const EXIT_MS = 900;

type GreetingLayerProps = {
  greeting: Required<GreetingConfig>;
  year: number;
  forceShow: boolean;
  enabled: boolean;
};

export default function GreetingLayer({
  greeting,
  year,
  forceShow,
  enabled,
}: GreetingLayerProps) {
  const reducedMotion = usePrefersReducedMotion();

  const [visible, setVisible] = useState(false);
  const [phase, setPhase] = useState<"in" | "out">("in");
  const [effectsDone, setEffectsDone] = useState(false);
  const leaving = useRef(false);

  const on = enabled && greeting.enabled;
  const storageKey = `trumate_ny_greeting_${year}`;
  const { startMonth, startDay, endMonth, endDay } = greeting.activeWindow;

  /* Decide whether the greeting should show. Depends on plain values only. */
  useEffect(() => {
    if (!on) {
      setVisible(false);
      return;
    }
    const dismissed = forceShow
      ? false
      : readDismissed(greeting.persistDismiss, storageKey);
    const inWindow = isWithinDateWindow(new Date(), {
      startMonth,
      startDay,
      endMonth,
      endDay,
    });
    const show = forceShow || (!dismissed && inWindow);

    if (show) {
      leaving.current = false;
      setPhase("in");
      setEffectsDone(false);
    }
    setVisible(show);
  }, [
    on,
    forceShow,
    greeting.persistDismiss,
    storageKey,
    startMonth,
    startDay,
    endMonth,
    endDay,
  ]);

  const dismiss = useCallback(() => {
    if (leaving.current) return;
    leaving.current = true;
    setPhase("out");
    if (!forceShow) writeDismissed(greeting.persistDismiss, storageKey);
    window.setTimeout(() => setVisible(false), EXIT_MS);
  }, [forceShow, greeting.persistDismiss, storageKey]);

  /* Leaves on its own after autoHideMs */
  useEffect(() => {
    if (!visible || greeting.autoHideMs <= 0) return;
    const timer = setTimeout(dismiss, greeting.autoHideMs);
    return () => clearTimeout(timer);
  }, [visible, greeting.autoHideMs, dismiss]);

  /* Escape closes it */
  useEffect(() => {
    if (!visible) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") dismiss();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [visible, dismiss]);

  if (!visible) return null;

  const showEffects =
    !reducedMotion &&
    !effectsDone &&
    (greeting.confetti || greeting.fireworks);

  return (
    <>
      {showEffects && (
        <CelebrationCanvas
          origin={greeting.origin}
          confetti={greeting.confetti}
          fireworks={greeting.fireworks}
          onDone={() => setEffectsDone(true)}
        />
      )}
      <GreetingReveal
        greeting={greeting}
        year={year}
        phase={phase}
        onClose={dismiss}
      />
    </>
  );
}
