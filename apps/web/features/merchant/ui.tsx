"use client";
// Dashboard UI state that crosses screens: the one toast (with Undo), which arena the owner is looking at (the whole
// venue or one pitch), the ⌘K palette, and the clock the screens share. The clock is pinned to the showcase evening
// (5:20 pm Lagos) because the fixtures say who is live, late and played at that hour; `?at=HH:MM` moves the pin.
// TODO(api): drop the pin once the day comes from the backend; real time is then right.
import { createContext, useCallback, useContext, useMemo, useState, useSyncExternalStore, type ReactNode } from "react";
import { showcase } from "@arena/mocks";

export interface MerchantToast { id: number; message: string; tone?: "success" | "error" | "info"; undo?: () => void }

interface Ui {
  arenaId: string | null;
  setArenaId: (id: string | null) => void;
  toast: MerchantToast | null;
  showToast: (message: string, o?: { tone?: MerchantToast["tone"]; undo?: () => void }) => void;
  hideToast: () => void;
  paletteOpen: boolean;
  setPaletteOpen: (open: boolean) => void;
  /** A booking the palette or the overview asked to open: the Bookings screen picks it up and clears it. */
  openBookingId: string | null;
  setOpenBookingId: (id: string | null) => void;
}

const Ctx = createContext<Ui | null>(null);

export function MerchantUiProvider({ children }: { children: ReactNode }) {
  const [arenaId, setArenaId] = useState<string | null>(null);
  const [toast, setToast] = useState<MerchantToast | null>(null);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [openBookingId, setOpenBookingId] = useState<string | null>(null);
  const showToast = useCallback((message: string, o?: { tone?: MerchantToast["tone"]; undo?: () => void }) => setToast({ id: Date.now(), message, tone: o?.tone, undo: o?.undo }), []);
  const hideToast = useCallback(() => setToast(null), []);
  const value = useMemo<Ui>(() => ({ arenaId, setArenaId, toast, showToast, hideToast, paletteOpen, setPaletteOpen, openBookingId, setOpenBookingId }), [arenaId, toast, showToast, hideToast, paletteOpen, openBookingId]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useMerchantUi(): Ui {
  const v = useContext(Ctx);
  if (!v) throw new Error("useMerchantUi outside MerchantUiProvider");
  return v;
}

// ── The pinned clock
function pinnedNow(): number {
  const at = typeof location === "undefined" ? null : new URLSearchParams(location.search).get("at");
  return at && /^\d{2}:\d{2}$/.test(at) ? Date.parse(showcase.at(showcase.TODAY, at)) : showcase.NOW.getTime();
}
let pinned: number | null = null;
const noop = () => () => {};
const clientNow = () => (pinned ??= pinnedNow());
const serverNow = () => showcase.NOW.getTime();

/** The clock every merchant screen shares, in ms. The same on the server and the client until `?at=` is read. */
export function useMerchantNow(): number {
  return useSyncExternalStore(noop, clientNow, serverNow);
}
