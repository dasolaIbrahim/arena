"use client";
// The visitor's reduced-motion setting, false on the server and through hydration, then the real value (no mismatch).
import { useSyncExternalStore } from "react";

const QUERY = "(prefers-reduced-motion: reduce)";

export function useReduceMotion(): boolean {
  return useSyncExternalStore(
    (on) => {
      const m = window.matchMedia(QUERY);
      m.addEventListener("change", on);
      return () => m.removeEventListener("change", on);
    },
    () => window.matchMedia(QUERY).matches,
    () => false,
  );
}
