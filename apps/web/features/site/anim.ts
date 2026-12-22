// Timeline helpers for the web stage: the same maths as the phone's walkthrough (apps/mobile/.../walkthrough/anim.ts),
// as plain functions for motion's useTransform. Every layer derives its transform and opacity from one `progress`
// value (0 → 4), so scrolling up and down scrubs the story with no orphan frames.
import { motion as tokens } from "@arena/tokens";

const [X1, Y1, X2, Y2] = tokens.easing.brand;

const bez = (t: number, a1: number, a2: number) => ((1 - 3 * a2 + 3 * a1) * t * t + (3 * a2 - 6 * a1) * t + 3 * a1) * t;
const slope = (t: number, a1: number, a2: number) => 3 * (1 - 3 * a2 + 3 * a1) * t * t + 2 * (3 * a2 - 6 * a1) * t + 3 * a1;

/** The brand curve, cubic-bezier(0.22, 1, 0.36, 1), as a function of x. */
export function ease(x: number): number {
  if (x <= 0) return 0;
  if (x >= 1) return 1;
  let t = x;
  for (let i = 0; i < 6; i++) {
    const s = slope(t, X1, X2);
    if (s === 0) break;
    t -= (bez(t, X1, X2) - x) / s;
  }
  return bez(t, Y1, Y2);
}

export const clamp01 = (t: number) => (t < 0 ? 0 : t > 1 ? 1 : t);
/** Linear 0 → 1 over [from, to], held outside. */
export const lin = (p: number, from: number, to: number) => clamp01((p - from) / (to - from));
/** 0 → 1 over [from, to] on the brand curve, held outside. */
export const seg = (p: number, from: number, to: number) => ease(lin(p, from, to));
/** Rises over [inFrom, inTo], stays at 1, falls over [outFrom, outTo]. */
export const hold = (p: number, inFrom: number, inTo: number, outFrom: number, outTo: number) => seg(p, inFrom, inTo) * (1 - seg(p, outFrom, outTo));
export const mix = (t: number, a: number, b: number) => a + (b - a) * t;

/** Piecewise-linear lookup, clamped (the walk path's samples, the world's dim levels). */
export function interp(x: number, xs: readonly number[], ys: readonly number[]): number {
  const n = xs.length;
  if (x <= xs[0]!) return ys[0]!;
  if (x >= xs[n - 1]!) return ys[n - 1]!;
  let i = 1;
  while (i < n - 1 && x > xs[i]!) i++;
  const x0 = xs[i - 1]!, x1 = xs[i]!;
  return mix((x - x0) / (x1 - x0), ys[i - 1]!, ys[i]!);
}
