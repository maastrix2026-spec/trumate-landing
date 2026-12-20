"use client";

import { useEffect, useRef } from "react";
import type { Origin } from "@/config/newYearPlugin";

type CelebrationCanvasProps = {
  origin: Origin;
  confetti: boolean;
  fireworks: boolean;
  /** Called once every particle is gone, so the canvas can be unmounted */
  onDone?: () => void;
};

type Confetto = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  w: number;
  h: number;
  rot: number;
  vr: number;
  phase: number;
  vp: number;
  color: string;
  round: boolean;
  age: number;
  ttl: number;
};

type Spark = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  size: number;
  age: number;
  ttl: number;
};

type Rocket = { x: number; y: number; vy: number; ty: number; color: string };

type TimelineEvent = { at: number; run: () => void; done: boolean };

const CONFETTI_COLORS = ["#1C3516", "#2F5A24", "#D9822B", "#F2B24C", "#F7D9A0", "#E4572E"];
const FIREWORK_COLORS = ["#D9822B", "#F2B24C", "#E4572E", "#2F5A24", "#1C3516"];
const DEG = Math.PI / 180;
const MAX_RUNTIME_S = 14;

const rand = (min: number, max: number) => min + Math.random() * (max - min);
const pick = <T,>(list: T[]) => list[Math.floor(Math.random() * list.length)];
const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

export default function CelebrationCanvas({
  origin,
  confetti,
  fireworks,
  onDone,
}: CelebrationCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const onDoneRef = useRef(onDone);

  useEffect(() => {
    onDoneRef.current = onDone;
  }, [onDone]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    let w = 0;
    let h = 0;
    let dpr = 1;

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    };
    resize();
    window.addEventListener("resize", resize);

    const confettiList: Confetto[] = [];
    const sparks: Spark[] = [];
    const rockets: Rocket[] = [];

    /* Smaller screens get slightly smaller, fewer particles */
    const getScale = () => clamp(Math.min(w, h) / 800, 0.6, 1.1);

    /* ---------- Emitters ---------- */

    const emitConfetti = (
      x: number,
      y: number,
      angleDeg: number,
      spreadDeg: number,
      count: number,
      power: number,
    ) => {
      const scale = getScale();
      for (let i = 0; i < count; i++) {
        const angle = (angleDeg + rand(-spreadDeg, spreadDeg)) * DEG;
        const speed = power * rand(0.35, 1);
        const size = rand(7, 12) * scale;
        confettiList.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          w: size,
          h: size * rand(0.45, 0.9),
          rot: rand(0, Math.PI * 2),
          vr: rand(-9, 9),
          phase: rand(0, Math.PI * 2),
          vp: rand(5, 11),
          color: pick(CONFETTI_COLORS),
          round: Math.random() < 0.25,
          age: 0,
          ttl: rand(4.5, 6.5),
        });
      }
    };

    const explode = (x: number, y: number) => {
      const scale = getScale();
      const colorA = pick(FIREWORK_COLORS);
      const colorB = pick(FIREWORK_COLORS);
      const count = Math.round(rand(60, 90));
      for (let i = 0; i < count; i++) {
        const angle = (i / count) * Math.PI * 2 + rand(-0.05, 0.05);
        const isRing = Math.random() < 0.7;
        const speed = (isRing ? rand(240, 290) : rand(70, 200)) * scale;
        sparks.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          color: i % 3 === 0 ? colorB : colorA,
          size: rand(1.6, 2.6),
          age: 0,
          ttl: rand(1.1, 1.7),
        });
      }
    };

    const launchRocket = (targetX: number, targetY: number) => {
      rockets.push({
        x: targetX,
        y: h + 10,
        vy: -(h + 10 - targetY) / 0.85,
        ty: targetY,
        color: pick(FIREWORK_COLORS),
      });
    };

    /* ---------- Where the confetti is fired from ---------- */

    const getCannons = (): { x: number; y: number; angle: number }[] => {
      const aim = (x: number, y: number, fromBottom: boolean) => {
        const targetY = fromBottom ? h * 0.3 : h * 0.7;
        return Math.atan2(targetY - y, w * 0.5 - x) / DEG;
      };
      switch (origin) {
        case "bottom-left":
          return [{ x: 0, y: h, angle: aim(0, h, true) }];
        case "bottom-right":
          return [{ x: w, y: h, angle: aim(w, h, true) }];
        case "top-left":
          return [{ x: 0, y: 0, angle: aim(0, 0, false) }];
        case "top-right":
          return [{ x: w, y: 0, angle: aim(w, 0, false) }];
        default:
          return [
            { x: 0, y: h, angle: aim(0, h, true) },
            { x: w, y: h, angle: aim(w, h, true) },
          ];
      }
    };

    /* ---------- Timeline ---------- */

    const timeline: TimelineEvent[] = [];
    const schedule = (at: number, run: () => void) =>
      timeline.push({ at, run, done: false });

    if (confetti) {
      [0.5, 0.75, 1.0].forEach((at) =>
        schedule(at, () => {
          const cannons = getCannons();
          const perCannon = Math.round(
            (cannons.length > 1 ? 38 : 56) * getScale(),
          );
          cannons.forEach((c) =>
            emitConfetti(c.x, c.y, c.angle, 26, perCannon, Math.max(w, h) * 1.3),
          );
        }),
      );
      if (origin === "center") {
        // One soft burst from the middle, in every direction
        schedule(0.6, () =>
          emitConfetti(w / 2, h * 0.52, -90, 180, Math.round(70 * getScale()), Math.max(w, h) * 0.75),
        );
      }
    }

    if (fireworks) {
      [0.9, 1.6, 2.3, 3.0, 3.8, 4.5].forEach((at) =>
        schedule(at, () => launchRocket(w * rand(0.12, 0.88), h * rand(0.14, 0.42))),
      );
    }

    /* ---------- Frame loop ---------- */

    const startedAt = performance.now();
    let last = startedAt;
    let raf = 0;
    let finished = false;

    const frame = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.033);
      last = now;
      const elapsed = (now - startedAt) / 1000;

      timeline.forEach((event) => {
        if (!event.done && elapsed >= event.at) {
          event.done = true;
          event.run();
        }
      });

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      /* Confetti */
      const dragConfetti = Math.exp(-2.2 * dt);
      for (let i = confettiList.length - 1; i >= 0; i--) {
        const p = confettiList[i];
        p.age += dt;
        if (p.age >= p.ttl || p.y > h + 30) {
          confettiList.splice(i, 1);
          continue;
        }
        p.vx *= dragConfetti;
        p.vy = p.vy * dragConfetti + 520 * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.rot += p.vr * dt;
        p.phase += p.vp * dt;

        const fadeStart = p.ttl * 0.75;
        ctx.globalAlpha = p.age > fadeStart ? 1 - (p.age - fadeStart) / (p.ttl - fadeStart) : 1;
        ctx.fillStyle = p.color;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.scale(1, Math.cos(p.phase)); // the flip that makes confetti flutter
        if (p.round) {
          ctx.beginPath();
          ctx.arc(0, 0, p.w / 2, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        }
        ctx.restore();
      }

      /* Rockets */
      ctx.lineCap = "round";
      for (let i = rockets.length - 1; i >= 0; i--) {
        const r = rockets[i];
        r.y += r.vy * dt;
        if (r.y <= r.ty) {
          explode(r.x, r.y);
          rockets.splice(i, 1);
          continue;
        }
        ctx.globalAlpha = 0.7;
        ctx.strokeStyle = r.color;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(r.x, r.y);
        ctx.lineTo(r.x, r.y + 22);
        ctx.stroke();
      }

      /* Sparks */
      const dragSparks = Math.exp(-1.8 * dt);
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.age += dt;
        if (s.age >= s.ttl) {
          sparks.splice(i, 1);
          continue;
        }
        s.vx *= dragSparks;
        s.vy = s.vy * dragSparks + 160 * dt;
        s.x += s.vx * dt;
        s.y += s.vy * dt;

        const life = 1 - s.age / s.ttl;
        ctx.globalAlpha = Math.pow(life, 1.4);
        ctx.strokeStyle = s.color;
        ctx.lineWidth = s.size;
        ctx.beginPath();
        ctx.moveTo(s.x - s.vx * 0.04, s.y - s.vy * 0.04);
        ctx.lineTo(s.x, s.y);
        ctx.stroke();
      }

      ctx.globalAlpha = 1;

      const allRun = timeline.every((e) => e.done);
      const empty = !confettiList.length && !sparks.length && !rockets.length;
      if ((allRun && empty) || elapsed > MAX_RUNTIME_S) {
        if (!finished) {
          finished = true;
          ctx.clearRect(0, 0, w, h);
          onDoneRef.current?.();
        }
        return;
      }
      raf = requestAnimationFrame(frame);
    };

    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, [origin, confetti, fireworks]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      className="pointer-events-none fixed inset-0 z-[9994] h-full w-full"
    />
  );
}
