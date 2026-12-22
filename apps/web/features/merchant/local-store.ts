// A tiny localStorage store for the owner's own records on this browser (the owner start, the arenas sent for review).
// One change event for every key, so a write in one screen re-renders the others; other tabs arrive through `storage`.
// Reads are safe on the server and in private windows (they return null).
import { useSyncExternalStore } from "react";

const EVENT = "arena:local-store";

export function readLocal<T>(key: string): T | null {
  try {
    const raw = typeof localStorage === "undefined" ? null : localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

export function writeLocal(key: string, value: unknown): void {
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Full or blocked storage: the screen keeps its own state for this visit.
  }
  if (typeof window !== "undefined") window.dispatchEvent(new Event(EVENT));
}

export function onLocalChange(fn: () => void): () => void {
  window.addEventListener(EVENT, fn);
  window.addEventListener("storage", fn);
  return () => {
    window.removeEventListener(EVENT, fn);
    window.removeEventListener("storage", fn);
  };
}

const rawOf = (key: string) => {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
};

/** The raw string under a key, re-read on every change; null on the server and during hydration. */
export function useLocalRaw(key: string): string | null {
  return useSyncExternalStore(onLocalChange, () => rawOf(key), () => null);
}

/** A small picture of an image, as a data URL, so a preview survives a reload (object URLs don't). */
export async function thumbOf(url: string, width = 320): Promise<string | null> {
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const scale = Math.min(1, width / img.naturalWidth);
    const c = document.createElement("canvas");
    c.width = Math.max(1, Math.round(img.naturalWidth * scale));
    c.height = Math.max(1, Math.round(img.naturalHeight * scale));
    c.getContext("2d")?.drawImage(img, 0, 0, c.width, c.height);
    return c.toDataURL("image/jpeg", 0.72);
  } catch {
    return null;
  }
}
