"use client";
// Console UI state that crosses screens: the one toast (with Undo), the ⌘K palette, the shortcuts sheet, and a case the
// palette asked a screen to open (the screen picks it up and clears it, like the dashboard's openBookingId).
import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";

export interface AdminToast { id: number; message: string; tone?: "success" | "error" | "info"; undo?: () => void }
export type PendingCase = { kind: "moderation" | "dispute" | "person" | "transaction"; id: string };

interface Ui {
  toast: AdminToast | null;
  showToast: (message: string, o?: { tone?: AdminToast["tone"]; undo?: () => void }) => void;
  hideToast: () => void;
  paletteOpen: boolean;
  setPaletteOpen: (open: boolean) => void;
  keysOpen: boolean;
  setKeysOpen: (open: boolean) => void;
  pending: PendingCase | null;
  setPending: (p: PendingCase | null) => void;
}

const Ctx = createContext<Ui | null>(null);

export function AdminUiProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<AdminToast | null>(null);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [keysOpen, setKeysOpen] = useState(false);
  const [pending, setPending] = useState<PendingCase | null>(null);
  const showToast = useCallback((message: string, o?: { tone?: AdminToast["tone"]; undo?: () => void }) => setToast({ id: Date.now(), message, tone: o?.tone, undo: o?.undo }), []);
  const hideToast = useCallback(() => setToast(null), []);
  const value = useMemo<Ui>(() => ({ toast, showToast, hideToast, paletteOpen, setPaletteOpen, keysOpen, setKeysOpen, pending, setPending }), [toast, showToast, hideToast, paletteOpen, keysOpen, pending]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useAdminUi(): Ui {
  const v = useContext(Ctx);
  if (!v) throw new Error("useAdminUi outside AdminUiProvider");
  return v;
}

/** A screen takes the case the palette asked for, once. */
export function usePendingCase(kind: PendingCase["kind"]): [string | null, () => void] {
  const { pending, setPending } = useAdminUi();
  const id = pending?.kind === kind ? pending.id : null;
  const clear = useCallback(() => setPending(null), [setPending]);
  return [id, clear];
}
