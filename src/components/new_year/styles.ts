/**
 * Every keyframe and animation class used by the New Year overlay.
 * Rendered once through a <style> tag, so no global CSS file needs editing.
 * All classes are prefixed with "ny-" to avoid clashing with the rest of the site.
 */
export const NEW_YEAR_CSS = `
:root {
  --ny-ease-out: cubic-bezier(0.16, 1, 0.3, 1);
  --ny-ease-back: cubic-bezier(0.34, 1.4, 0.64, 1);
  --ny-ease-in: cubic-bezier(0.7, 0, 0.84, 0);
}

/* ---------- Hanging lights ---------- */
@keyframes ny-lights-in {
  from { transform: translate3d(0, -115%, 0); opacity: 0; }
  50%  { opacity: 1; }
  to   { transform: translate3d(0, 0, 0); opacity: 1; }
}
@keyframes ny-lights-out {
  to { transform: translate3d(0, -115%, 0); opacity: 0; }
}
@keyframes ny-sway {
  from { transform: rotate(-1.3deg); }
  to   { transform: rotate(1.3deg); }
}
.ny-lights {
  transform-origin: top right;
  animation: ny-lights-in 1.3s var(--ny-ease-back) 0.1s both;
  will-change: transform;
}
.ny-lights-sway {
  transform-origin: 50% 0;
  animation: ny-sway 5.5s ease-in-out 1.5s infinite alternate;
}

/* ---------- Lottie fireworks layer ---------- */
@keyframes ny-soft-in {
  from { opacity: 0; transform: scale(0.82); }
  to   { opacity: 1; transform: scale(1); }
}
@keyframes ny-soft-out {
  to { opacity: 0; transform: scale(0.94); }
}
.ny-crackers {
  animation: ny-soft-in 1.5s var(--ny-ease-out) 0.5s both;
}

/* ---------- Close button ---------- */
.ny-close {
  transition: opacity 0.3s ease, transform 0.3s var(--ny-ease-out), background-color 0.2s ease;
}

/* ---------- Greeting ---------- */
@keyframes ny-group-in {
  from {
    opacity: 0;
    transform: translate3d(var(--ny-gx), var(--ny-gy), 0) scale(var(--ny-gs));
    filter: blur(14px);
  }
  to {
    opacity: 1;
    transform: translate3d(0, 0, 0) scale(1);
    filter: blur(0);
  }
}
@keyframes ny-group-out {
  from {
    opacity: 1;
    transform: translate3d(0, 0, 0) scale(1);
    filter: blur(0);
  }
  to {
    opacity: 0;
    transform: translate3d(var(--ny-gx), var(--ny-gy), 0) scale(var(--ny-gs));
    filter: blur(12px);
  }
}
@keyframes ny-char-in {
  from {
    opacity: 0;
    transform: translate3d(0, 0.6em, 0) rotateX(-80deg) scale(0.88);
    filter: blur(10px);
  }
  to {
    opacity: 1;
    transform: translate3d(0, 0, 0) rotateX(0) scale(1);
    filter: blur(0);
  }
}
@keyframes ny-glow-in {
  from { opacity: 0; transform: scale(0.5); }
  to   { opacity: 1; transform: scale(1); }
}
@keyframes ny-fade-up {
  from { opacity: 0; transform: translate3d(0, 16px, 0); }
  to   { opacity: 1; transform: translate3d(0, 0, 0); }
}
@keyframes ny-shimmer {
  from { background-position: 100% 0; }
  to   { background-position: -100% 0; }
}
@keyframes ny-twinkle {
  0%, 100% { opacity: 0; transform: scale(0.2) rotate(0deg); }
  50%      { opacity: 1; transform: scale(1) rotate(90deg); }
}
@keyframes ny-float {
  from { transform: translate3d(0, 0, 0); }
  to   { transform: translate3d(0, -8px, 0); }
}

.ny-group {
  animation: ny-group-in 1.2s var(--ny-ease-out) 0.05s both;
  will-change: transform, opacity, filter;
}
.ny-glow {
  position: absolute;
  inset: -32% -20%;
  z-index: -1;
  pointer-events: none;
  background: radial-gradient(
    closest-side,
    rgba(253, 248, 238, 0.94),
    rgba(253, 248, 238, 0.55) 58%,
    rgba(253, 248, 238, 0)
  );
  animation: ny-glow-in 1.4s var(--ny-ease-out) 0.1s both;
}
.ny-float {
  animation: ny-float 3.6s ease-in-out 2.4s infinite alternate;
}
.ny-char {
  display: inline-block;
  transform-origin: 50% 100%;
  animation: ny-char-in 1.05s var(--ny-ease-out)
    calc(var(--ny-base) + var(--i) * 48ms) both;
  will-change: transform, opacity, filter;
}
.ny-year {
  background-image: linear-gradient(
    100deg,
    #d9822b 20%,
    #f7c65a 40%,
    #fff3c9 50%,
    #f7c65a 60%,
    #d9822b 80%
  );
  background-size: 300% 100%;
  background-position: 100% 0;
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  text-shadow: none;
  animation:
    ny-char-in 1.05s var(--ny-ease-out) calc(var(--ny-base) + var(--i) * 48ms) both,
    ny-shimmer 3.6s ease-in-out calc(var(--ny-base) + 1.8s) infinite;
}
.ny-sub {
  animation: ny-fade-up 0.95s var(--ny-ease-out) var(--ny-sub-delay) both;
}
.ny-cta {
  animation: ny-fade-up 0.95s var(--ny-ease-out) calc(var(--ny-sub-delay) + 0.18s) both;
}
.ny-spark {
  position: absolute;
  animation: ny-twinkle 2.6s ease-in-out calc(var(--ny-base) + 0.9s + var(--d)) infinite both;
  pointer-events: none;
}

/* ---------- Exit (triggered by data-ny-phase="out") ---------- */
[data-ny-phase="out"] .ny-lights {
  animation: ny-lights-out 0.85s var(--ny-ease-in) both;
}
[data-ny-phase="out"] .ny-crackers {
  animation: ny-soft-out 0.7s ease-in both;
}
[data-ny-phase="out"] .ny-group {
  animation: ny-group-out 0.9s var(--ny-ease-in) both;
}

/* ---------- Reduced motion: show the final state straight away ---------- */
@media (prefers-reduced-motion: reduce) {
  .ny-lights, .ny-lights-sway, .ny-crackers, .ny-group, .ny-glow, .ny-float,
  .ny-char, .ny-year, .ny-sub, .ny-cta {
    animation-duration: 0.01ms !important;
    animation-delay: 0s !important;
    animation-iteration-count: 1 !important;
  }
  .ny-spark { display: none; }
}
`;
