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
/** The owner's arenas added or edited on this phone, and the ones they hid (see arenas.ts). */
export const ARENAS_KEY = "arena.merchant.arenas.v1";
/** The one autosaved draft of a new arena: its step and values. */
export const ARENA_DRAFT_KEY = "arena.merchant.arenaDraft.v1";
/** The new owner's business from M02 (name, venue type, address), so the pill and the chooser say their name. */
export const OWNER_KEY = "arena.merchant.owner.v1";

/**
 * The merchant demo runs on the showcase evening (5:20 pm), because the fixtures say who is live, late and played at
 * that hour; on the real clock a 2 pm visit showed 3 pm games as played (19 Dec 2026). `?at=HH:MM` moves the pin.
 * TODO(api): drop the pin once Today comes from the backend; real time is then right.
 */
function pinnedNow(): number {
  const at = typeof location === "undefined" ? null : new URLSearchParams(location.search).get("at");
  return at && /^\d{2}:\d{2}$/.test(at) ? Date.parse(showcase.at(showcase.TODAY, at)) : showcase.NOW.getTime();
}

const PINNED = pinnedNow();
/** The same pinned clock outside React (when a check finished, say). */
export const merchantNowIso = () => new Date(PINNED).toISOString();

/** The clock the merchant screens share: the pinned showcase evening (read once, at load). */
export function useMerchantNow(): number {
  return useNow(30_000, PINNED);
}
