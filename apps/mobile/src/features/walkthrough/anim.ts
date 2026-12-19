// Timeline helpers for the walkthrough, all worklets: every layer of the stage derives its transform and opacity from the
// one `progress` value (0 → 4) with these, so scrubbing, autoplay and the end frames are the same code path.
import { Extrapolation, interpolate } from "react-native-reanimated";
import { motion } from "@arena/tokens";

const [X1, Y1, X2, Y2] = motion.easing.brand;

function bez(t: number, a1: number, a2: number): number {
  "worklet";
  return ((1 - 3 * a2 + 3 * a1) * t * t + (3 * a2 - 6 * a1) * t + 3 * a1) * t;
}
function slope(t: number, a1: number, a2: number): number {
  "worklet";
  return 3 * (1 - 3 * a2 + 3 * a1) * t * t + 2 * (3 * a2 - 6 * a1) * t + 3 * a1;
}

/** The brand curve, cubic-bezier(0.22, 1, 0.36, 1), as a plain function for use inside worklets. */
export function easeFn(x: number): number {
  "worklet";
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

/** 0 → 1 over [from, to] on the timeline, on the brand curve, held outside. */
export function seg(p: number, from: number, to: number): number {
  "worklet";
  return easeFn(interpolate(p, [from, to], [0, 1], Extrapolation.CLAMP));
}

/** Linear 0 → 1 over [from, to], held outside (progress bars). */
export function lin(p: number, from: number, to: number): number {
  "worklet";
  return interpolate(p, [from, to], [0, 1], Extrapolation.CLAMP);
}

/** Rises over [inFrom, inTo], stays at 1, falls over [outFrom, outTo]. */
export function hold(p: number, inFrom: number, inTo: number, outFrom: number, outTo: number): number {
  "worklet";
  return seg(p, inFrom, inTo) * (1 - seg(p, outFrom, outTo));
}

export function mix(t: number, a: number, b: number): number {
  "worklet";
  return a + (b - a) * t;
}

export function clamp01(t: number): number {
  "worklet";
  return t < 0 ? 0 : t > 1 ? 1 : t;
}
