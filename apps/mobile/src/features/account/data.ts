// TODO(api): GET /me/stats/months (PlayerMonth[], newest first), GET /me/notifications and POST /me/notifications/:id/clear, GET and PUT /me/alert-preferences, GET /me/stats,
// GET and PUT /me/saved-arenas. The fixtures answer with the mock's latency and network scenarios; cleared notifications,
// alert and appearance preferences and the saved list stay on this phone (and in localStorage on the web) until then.
import { create } from "zustand";
import { NOTIFICATIONS, PLAYER_MONTHS, SAVED_ARENA_IDS, is, type PlayerMonth, type PlayerNotification } from "@arena/mocks";
import { net } from "@/features/tournaments/data";

export type Appearance = "dark" | "light" | "system";
export type AlertType = "bookings" | "checkIn" | "live" | "tournaments" | "offers";

type Persisted = { cleared: string[]; saved: string[]; appearance: Appearance; alerts: Record<AlertType, boolean> };
type State = Persisted & {
  clear: (id: string) => void;
  restore: (id: string) => void;
  setSaved: (ids: string[]) => void;
  setAppearance: (a: Appearance) => void;
  setAlert: (k: AlertType, v: boolean) => void;
};

const KEY = "arena.account.v1";
const DEFAULTS: Persisted = { cleared: [], saved: [...SAVED_ARENA_IDS], appearance: "dark", alerts: { bookings: true, checkIn: true, live: true, tournaments: true, offers: false } };
function load(): Persisted {
  try {
    if (typeof localStorage === "undefined") return DEFAULTS;
    const raw = localStorage.getItem(KEY);
    return raw ? { ...DEFAULTS, ...(JSON.parse(raw) as Partial<Persisted>) } : DEFAULTS;
  } catch { return DEFAULTS; }
}
const save = (s: Persisted) => { try { if (typeof localStorage !== "undefined") localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* not remembered */ } };
const pick = (s: State): Persisted => ({ cleared: s.cleared, saved: s.saved, appearance: s.appearance, alerts: s.alerts });

export const useAccountLocal = create<State>((set, get) => {
  const commit = (patch: Partial<Persisted>) => { set(patch); save(pick(get())); };
  return {
    ...load(),
    clear: (id) => commit({ cleared: [...get().cleared, id] }),
    restore: (id) => commit({ cleared: get().cleared.filter((x) => x !== id) }),
    setSaved: (saved) => commit({ saved }),
    setAppearance: (appearance) => commit({ appearance }),
    setAlert: (k, v) => commit({ alerts: { ...get().alerts, [k]: v } }),
  };
});

export const listNotifications = (): Promise<PlayerNotification[]> => net(() => (is("new_user") || is("empty_everything") ? [] : [...NOTIFICATIONS].sort((a, b) => b.at.localeCompare(a.at))));

/** Your games month by month, newest first (none for a new player). */
export const listMonths = (): Promise<PlayerMonth[]> => net(() => (is("new_user") || is("empty_everything") ? [] : [...PLAYER_MONTHS]));
