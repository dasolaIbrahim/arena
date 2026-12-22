// The admin's session on this browser (A01): who signed in with Google Workspace, and when. Cleared by Sign out and by
// `/admin?fresh=1` (the hub's card), the way `/m/start?fresh=1` clears the owner's saved start.
// TODO(api): POST /admin/auth/google returns a token for the team member; keep it here and send it as
// `Authorization: Bearer …` on every /admin/* call (lib/api.ts reads "arena.token" for players; the console gets its own key).
import { useMemo, useSyncExternalStore } from "react";

const KEY = "arena.admin.session.v1";
const EVENT = "arena:admin-session";

export interface AdminSession { adminId: string; at: string }

const raw = (): string | null => {
  try {
    return localStorage.getItem(KEY);
  } catch {
    return null;
  }
};

export function readSession(): AdminSession | null {
  const r = raw();
  if (!r) return null;
  try {
    return JSON.parse(r) as AdminSession;
  } catch {
    return null;
  }
}

export function writeSession(s: AdminSession | null): void {
  try {
    if (s) localStorage.setItem(KEY, JSON.stringify(s));
    else localStorage.removeItem(KEY);
  } catch {
    // Blocked storage: the session lives for this page only.
  }
  if (typeof window !== "undefined") window.dispatchEvent(new Event(EVENT));
}

const subscribe = (fn: () => void) => {
  window.addEventListener(EVENT, fn);
  window.addEventListener("storage", fn);
  return () => {
    window.removeEventListener(EVENT, fn);
    window.removeEventListener("storage", fn);
  };
};
const serverRaw = () => undefined;

/** The session, re-read on every change. `undefined` until the browser has it (the server and hydration), `null` when there is none. */
export function useAdminSession(): AdminSession | null | undefined {
  const r = useSyncExternalStore(subscribe, raw, serverRaw);
  return useMemo(() => {
    if (r === undefined) return undefined;
    if (r === null) return null;
    try {
      return JSON.parse(r) as AdminSession;
    } catch {
      return null;
    }
  }, [r]);
}
