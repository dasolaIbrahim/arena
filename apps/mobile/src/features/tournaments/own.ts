// The demo store for tournaments players run (P28, P29), standing in for the backend until the endpoints exist (see
// organise.ts for each TODO(api)). Kept in localStorage on the web (in memory on native until the team picks a store, as
// lib/store.ts). Seeded with Tobi's workplace league, halfway through, and a college cup he is invited to; the seed
// follows the calendar until the organiser changes something, so the demo league always has a game tonight.
import { en } from "@arena/copy";
import { ME, lagosDay, playerTournamentSeeds, type RunLabels, type Tournament } from "@arena/mocks";

const KEY = "arena.tournaments.v1";
type Saved = { day: string; touched: boolean; list: Tournament[] };

const R = en.tournaments.run;
/** The fixture words the mock server writes into rounds; real ones come from the API. */
export const LABELS: RunLabels = { matchday: R.matchday, round: R.round, tbd: R.tbd, rules: R.rules };

let mem: Saved | null = null;
const fresh = (): Saved => ({ day: lagosDay(0), touched: false, list: playerTournamentSeeds(LABELS, { id: ME.id, name: ME.name }) });

function load(): Saved {
  if (mem) return mem;
  let saved: Saved | null = null;
  try {
    const raw = typeof localStorage !== "undefined" ? localStorage.getItem(KEY) : null;
    saved = raw ? (JSON.parse(raw) as Saved) : null;
  } catch { saved = null; }
  mem = saved && Array.isArray(saved.list) && (saved.touched || saved.day === lagosDay(0)) ? saved : fresh();
  return mem;
}

function save(s: Saved) {
  mem = s;
  try { if (typeof localStorage !== "undefined") localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* private mode: this visit only */ }
}

/** Every player-run tournament, newest first. */
export const ownList = (): readonly Tournament[] => load().list;
export const ownOne = (id: string) => load().list.find((t) => t.id === id);
export const ownByCode = (code: string) => load().list.find((t) => t.inviteCode === code.toLowerCase());

/** Write one tournament back (new or changed). */
export function ownPut(t: Tournament): Tournament {
  const s = load();
  const list = s.list.some((x) => x.id === t.id) ? s.list.map((x) => (x.id === t.id ? t : x)) : [t, ...s.list];
  save({ ...s, touched: true, list });
  return t;
}

/** Studio: start the demo again from the seed. */
export const ownReset = () => save(fresh());
