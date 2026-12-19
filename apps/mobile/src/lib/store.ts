// App state that outlives one screen: who is signed in, whether the walkthrough has been seen, player or merchant mode.
// Persisted on the web (localStorage) so a returning visitor skips the walkthrough; in memory on native until the team
// picks a store (expo-sqlite/kv-store or MMKV; see HANDOFF.md). Nothing here is money or availability: that comes
// from the API on every screen.
import { create } from "zustand";
import type { Session } from "@arena/api";

export type Mode = "player" | "merchant";
export type LocationState = "unknown" | "granted" | "denied";

type Persisted = {
  session: Session | null;
  seenWalkthrough: boolean;
  mode: Mode;
  merchantArenaId: string | null;
  location: LocationState;
  area: string;
  /** The top of Home: the widget (false) or everything (true). Remembered (owner, 19 Dec 2026: an accordion). */
  homeOpen: boolean;
};

type AppState = Persisted & {
  tabBarHidden: boolean;
  setSession: (s: Session | null) => void;
  markWalkthroughSeen: () => void;
  resetWalkthrough: () => void;
  setMode: (m: Mode, merchantArenaId?: string) => void;
  setLocation: (l: LocationState, area?: string) => void;
  setTabBarHidden: (hidden: boolean) => void;
  setHomeOpen: (open: boolean) => void;
};

const KEY = "arena.app.v1";
const DEFAULTS: Persisted = { session: null, seenWalkthrough: false, mode: "player", merchantArenaId: null, location: "unknown", area: "Ikeja", homeOpen: false };

function load(): Persisted {
  try {
    if (typeof localStorage === "undefined") return DEFAULTS;
    const raw = localStorage.getItem(KEY);
    return raw ? { ...DEFAULTS, ...(JSON.parse(raw) as Partial<Persisted>) } : DEFAULTS;
  } catch {
    return DEFAULTS;
  }
}

function save(s: Persisted) {
  try {
    if (typeof localStorage !== "undefined") localStorage.setItem(KEY, JSON.stringify(s));
  } catch {
    /* private mode or quota: the session simply isn't remembered */
  }
}

const pick = (s: AppState): Persisted => ({ session: s.session, seenWalkthrough: s.seenWalkthrough, mode: s.mode, merchantArenaId: s.merchantArenaId, location: s.location, area: s.area, homeOpen: s.homeOpen });

export const useApp = create<AppState>((set, get) => {
  const commit = (patch: Partial<Persisted>) => {
    set(patch);
    save(pick(get()));
  };
  return {
    ...load(),
    tabBarHidden: false,
    setSession: (session) => commit({ session }),
    markWalkthroughSeen: () => commit({ seenWalkthrough: true }),
    resetWalkthrough: () => commit({ seenWalkthrough: false }),
    setMode: (mode, merchantArenaId) => commit({ mode, merchantArenaId: merchantArenaId ?? get().merchantArenaId }),
    setLocation: (location, area) => commit({ location, area: area ?? get().area }),
    setTabBarHidden: (tabBarHidden) => set({ tabBarHidden }),
    setHomeOpen: (homeOpen) => commit({ homeOpen }),
  };
});
