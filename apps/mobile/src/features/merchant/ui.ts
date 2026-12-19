// Merchant-mode UI state that crosses screens: the one toast (with Undo), the arena chooser, the mode wipe, the
// first-run coach mark flag, and a clock that can be pinned from the URL (`?at=17:20`) so screenshots are stable.
import { create } from "zustand";
import { showcase } from "@arena/mocks";
import { useNow } from "@arena/ui-native";

export interface MerchantToast { id: number; message: string; tone?: "success" | "error" | "info"; undo?: () => void }
export interface Wipe { to: "player" | "merchant"; x: number; y: number }

type Ui = {
  /** The arrival cover (after the player side's wipe) is still up: Today holds its coach and chooser until it lifts. */
  arriving: boolean;
  setArriving: (v: boolean) => void;
  toast: MerchantToast | null;
  chooserOpen: boolean;
  wipe: Wipe | null;
  showToast: (message: string, o?: { tone?: MerchantToast["tone"]; undo?: () => void }) => void;
  hideToast: () => void;
  openChooser: (open: boolean) => void;
  startWipe: (w: Wipe | null) => void;
};

export const useMerchantUi = create<Ui>((set) => ({
  arriving: false,
  setArriving: (v) => set({ arriving: v }),
  toast: null,
  chooserOpen: false,
  wipe: null,
  showToast: (message, o) => set({ toast: { id: Date.now(), message, tone: o?.tone, undo: o?.undo } }),
  hideToast: () => set({ toast: null }),
  openChooser: (chooserOpen) => set({ chooserOpen }),
  startWipe: (wipe) => set({ wipe }),
}));

// ── Small persisted flags (web: localStorage; native: memory until the team picks a store, see store.ts)
const mem = new Map<string, string>();
export function flag(key: string): string | null {
  try { return typeof localStorage !== "undefined" ? localStorage.getItem(key) : mem.get(key) ?? null; } catch { return mem.get(key) ?? null; }
}
export function setFlag(key: string, value: string | null) {
  try {
    if (typeof localStorage !== "undefined") { if (value === null) localStorage.removeItem(key); else localStorage.setItem(key, value); return; }
  } catch { /* private mode: fall through to memory */ }
  if (value === null) mem.delete(key); else mem.set(key, value);
}
export const COACH_KEY = "arena.merchant.coach.v1";
export const KYC_DRAFT_KEY = "arena.merchant.kyc.v1";

/** A dev pin from the URL on the web, so every builder's shots show the same evening. */
function pinnedNow(): number | undefined {
  if (typeof location === "undefined") return undefined;
  const at = new URLSearchParams(location.search).get("at");
  return at && /^\d{2}:\d{2}$/.test(at) ? Date.parse(showcase.at(showcase.TODAY, at)) : undefined;
}

const PINNED = pinnedNow();

/** The clock the merchant screens share: real time every 30 s, or the pinned one (read once, at load). */
export function useMerchantNow(): number {
  return useNow(30_000, PINNED);
}
