/**
 * A critically damped spring (owner, 18 Dec: "best gestures possible"): no overshoot, no bounce, and it starts with
 * the finger's release velocity so the motion continues the gesture. x(t) = to + (A + B·t)·e^(−ωt).
 * Units: px and px/s. Returns a cancel function. Under reduce motion it jumps.
 */
export function spring(from: number, to: number, velocity: number, apply: (x: number) => void, done?: () => void, omega = 22): () => void {
  if (typeof window === "undefined" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    apply(to);
    done?.();
    return () => {};
  }
  const A = from - to;
  const B = velocity + omega * A;
  const t0 = performance.now();
  let raf = 0;
  const step = (now: number) => {
    const t = (now - t0) / 1000;
    const e = Math.exp(-omega * t);
    const x = to + (A + B * t) * e;
    const v = (B - omega * (A + B * t)) * e;
    apply(x);
    if (Math.abs(x - to) < 0.5 && Math.abs(v) < 8) {
      apply(to);
      done?.();
      return;
    }
    raf = requestAnimationFrame(step);
  };
  raf = requestAnimationFrame(step);
  return () => cancelAnimationFrame(raf);
}
