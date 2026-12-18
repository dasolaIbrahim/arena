"use client";
import { useSyncExternalStore } from "react";

const subscribe = (cb: () => void) => {
  const id = setInterval(cb, 15_000);
  return () => clearInterval(id);
};
// Stable within a 15 s window, so React sees the same snapshot until the clock really moves.
const snapshot = () => Math.floor(Date.now() / 15_000) * 15_000;

/**
 * The current time for "Tonight", ticket states and the "now" line. Null on the server and during hydration, so
 * prerendered HTML never bakes in a time; components fall back to absolute dates until the clock is known.
 */
export function useNow(): Date | null {
  const t = useSyncExternalStore(subscribe, snapshot, () => 0);
  return t ? new Date(t) : null;
}

/** Vibrate only after the person has touched the page (browsers block it before). */
export function buzz(pattern: number | number[]) {
  if (typeof navigator === "undefined" || !("vibrate" in navigator)) return;
  const ua = (navigator as Navigator & { userActivation?: { hasBeenActive: boolean } }).userActivation;
  if (ua && !ua.hasBeenActive) return;
  navigator.vibrate(pattern);
}
