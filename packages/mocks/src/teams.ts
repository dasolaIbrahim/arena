// The mock backend's teams: the seeds in fixtures.teams.ts, then whatever the player makes or changes. Kept in localStorage
// on the web and in memory on native (as the tournaments store, apps/mobile/src/features/tournaments/own.ts). The mock
// client reads it too, so a team made here can be booked for at checkout.
// TODO(api): all of this is the server's job (HANDOFF §3, Teams); delete the file when the endpoints exist.
import type { Sport, TeamAvatarData, TeamSummary } from "@arena/api";
import { is } from "./scenarios";
import { TEAM_SEEDS, derivedAvatar, type Team } from "./fixtures.teams";

const KEY = "arena.teams.v1";
type Saved = { touched: boolean; list: Team[] };

const clone = <T,>(x: T): T => JSON.parse(JSON.stringify(x)) as T;
let mem: Saved | null = null;
const fresh = (): Saved => ({ touched: false, list: clone([...TEAM_SEEDS]) });

function load(): Saved {
  if (mem) return mem;
  let saved: Saved | null = null;
  try {
    const raw = typeof localStorage !== "undefined" ? localStorage.getItem(KEY) : null;
    saved = raw ? (JSON.parse(raw) as Saved) : null;
  } catch { saved = null; }
  mem = saved && Array.isArray(saved.list) ? saved : fresh();
  return mem;
}

function save(s: Saved) {
  mem = s;
  try { if (typeof localStorage !== "undefined") localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* private mode: this visit only */ }
}

/** A brand-new player, or "no arenas, no bookings": no teams until they make one. */
const bare = () => is("new_user") || is("empty_everything");

/** Every team the player is in, newest first. */
export function teamList(): Team[] {
  const s = load();
  return !s.touched && bare() ? [] : clone(s.list);
}
export const teamGet = (id: string): Team | undefined => teamList().find((t) => t.id === id);

/** Write one team back (new or changed). The first write in a bare scenario drops the seeds. */
export function teamPut(t: Team): Team {
  const s = load();
  const base = !s.touched && bare() ? [] : s.list;
  const list = base.some((x) => x.id === t.id) ? base.map((x) => (x.id === t.id ? t : x)) : [t, ...base];
  save({ touched: true, list });
  return clone(t);
}

export function teamRemove(id: string): void {
  const s = load();
  const base = !s.touched && bare() ? [] : s.list;
  save({ touched: true, list: base.filter((t) => t.id !== id) });
}

/** Studio: start the demo again from the seeds. */
export const teamReset = () => save(fresh());

export const teamSummary = (t: Team): TeamSummary => ({ id: t.id, name: t.name, members: t.members.length });
/** What `auth.me().teams` and a booking's `bookedFor.team` carry. */
export const teamSummaries = (): TeamSummary[] => teamList().map(teamSummary);

/**
 * What a team name looks like wherever a tournament shows it (the bracket, the table, the fixtures, the entries): a team
 * the player is in uses its own avatar; any other gets the demo's stable one. TODO(api): the tournament's own entries.
 */
export function teamAvatarFor(name: string): { avatar: TeamAvatarData; sport?: Sport } {
  const own = teamList().find((t) => t.name === name) ?? TEAM_SEEDS.find((t) => t.name === name);
  return own ? { avatar: own.avatar, sport: own.sport } : { avatar: derivedAvatar(name) };
}
