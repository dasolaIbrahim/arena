// TODO(api): GET /tournaments?near&sport, GET /tournaments/:id, POST /tournaments/:id/join (team, captain → checkout),
// POST /tournaments/:id/notify, GET /me/tournaments. Reads the fixtures with the mock's latency and network scenarios;
// joining and "tell me if a spot opens" stay on this phone until the endpoints exist.
import { create } from "zustand";
import { ApiError } from "@arena/api";
import { en } from "@arena/copy";
import { clockRange, day } from "@arena/format";
import { ARENAS, TOURNAMENTS, is, type Tournament } from "@arena/mocks";
import { ownList, ownOne } from "./own";

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
export async function net<T>(fn: () => T): Promise<T> {
  await wait(is("slow_network") ? 3000 : 250 + Math.random() * 400);
  if (is("offline")) throw new ApiError("offline");
  if (is("server_error")) throw new ApiError("server_error");
  return fn();
}

// Player-run tournaments (P28, P29) come first, from the demo store in own.ts.
export const listTournaments = () => net(() => (is("empty_everything") ? [] : [...ownList(), ...TOURNAMENTS]));
export const getTournament = (id: string) => net(() => {
  const t = ownOne(id) ?? TOURNAMENTS.find((x) => x.id === id);
  if (!t) throw new ApiError("not_found");
  return t;
});
export const arenaOf = (t: Tournament) => ARENAS.find((a) => a.id === t.arenaId);

type Local = {
  joined: Record<string, string>;
  notify: Record<string, true>;
  join: (id: string, team: string) => void;
  setNotify: (id: string) => void;
};
export const useTournamentsLocal = create<Local>((set) => ({
  joined: {},
  notify: {},
  join: (id, team) => set((s) => ({ joined: { ...s.joined, [id]: team } })),
  setNotify: (id) => set((s) => ({ notify: { ...s.notify, [id]: true } })),
}));

export const joinedAs = (t: Tournament, local: Record<string, string>) => local[t.id] ?? t.joinedAs;
const sameDay = (t: Tournament) => day(t.start) === day(t.end);
export const datesLine = (t: Tournament) => (sameDay(t) ? `${day(t.start)} · ${clockRange(t.start, t.end)}` : `${day(t.start)} to ${day(t.end)}`);
export const formatLine = (t: Tournament) =>
  t.format === "league" ? en.tournaments.league(t.teamsTotal) : t.format === "3x3" ? en.tournaments.threeByThree(t.teamsTotal) : en.tournaments.knockout(t.teamsTotal);
/** The card's five labels; a closed or cancelled tournament reads as full or finished on the card, the detail says which. */
export const cardStatus = (t: Tournament): keyof typeof en.tournament.status => (t.status === "closed" ? "full" : t.status);
export const spotsLabel = (t: Tournament) => en.tournament.spotsLeft(Math.max(0, t.teamsTotal - t.teamsTaken), t.teamsTotal);
/** The match your team plays next (or is playing now). */
export const myNextMatch = (t: Tournament, team?: string) =>
  team ? t.rounds?.flatMap((r) => r.matches).find((m) => (m.a.name === team || m.b.name === team) && (m.live || !m.winner)) : undefined;
export const liveMatch = (t: Tournament) => t.rounds?.flatMap((r) => r.matches).find((m) => m.live);
