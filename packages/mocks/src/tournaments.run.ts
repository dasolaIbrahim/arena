// What the server will do for a tournament a player runs (P28, P29; owner, 22 Dec 2026, 12:56: "general users can create
// and manage their own mini tournaments.. usecases includes coleagues in a workplace, group of friends, schools or colleges").
// TODO(api): POST /tournaments/:id/start makes the fixtures and POST /tournaments/:id/matches/:mid/score records a result;
// until those exist the app runs these on the phone (apps/mobile/src/features/tournaments/own.ts).
// League: a round robin by the circle method, one matchday a week, the games an hour apart (the arena is one pitch).
// Knockout: single elimination; the top seeds get the byes in round one, so every later round is full.
import { lagosDay } from "./fixtures.history";
import { at } from "./showcase";
import type { Tournament, TournamentForm, TournamentMatch, TournamentRound, TournamentStanding, TournamentTeam } from "./fixtures.tournaments";

/** The words the server would send with the fixtures; the app passes them in from @arena/copy. */
export interface RunLabels {
  matchday: (n: number) => string;
  /** By the number of teams still in: 2 "Final", 4 "Semi-finals", 8 "Quarter-finals", 16 "Round of 16". */
  round: (teamsLeft: number) => string;
  /** A side that waits on an earlier game. */
  tbd: string;
  rules: { league: readonly string[]; knockout: readonly string[] };
}

const HOUR = 36e5;
const WEEK = 7 * 864e5;
const later = (iso: string, ms: number) => new Date(Date.parse(iso) + ms).toISOString();

/** The smallest full bracket that holds `n` teams. */
export const bracketSize = (n: number) => { let p = 2; while (p < n) p *= 2; return p; };
/** How many teams skip round one so that round two is full. */
export const byesFor = (n: number) => bracketSize(n) - n;
export const leagueGames = (n: number) => (n * (n - 1)) / 2;
export const leagueMatchdays = (n: number) => (n % 2 ? n : n - 1);
export const knockoutRoundsFor = (n: number) => Math.log2(bracketSize(n));

/** Every pair once. Odd counts add a rest (the circle method's empty seat): that team sits the round out. */
export function roundRobin(teams: readonly string[]): [string, string][][] {
  const seats: (string | null)[] = [...teams];
  if (seats.length % 2) seats.push(null);
  const n = seats.length;
  const rounds: [string, string][][] = [];
  for (let r = 0; r < n - 1; r++) {
    const pairs: [string, string][] = [];
    for (let i = 0; i < n / 2; i++) {
      const a = seats[i];
      const b = seats[n - 1 - i];
      // The fixed seat swaps sides each round, so nobody is always "home".
      if (a && b) pairs.push(i === 0 && r % 2 ? [b, a] : [a, b]);
    }
    rounds.push(pairs);
    seats.splice(1, 0, seats.pop() ?? null);
  }
  return rounds;
}

export function leagueRounds(teams: readonly string[], firstAt: string, l: RunLabels): TournamentRound[] {
  return roundRobin(teams).map((pairs, r) => ({
    name: l.matchday(r + 1),
    matches: pairs.map(([a, b], i) => ({ id: `md${r + 1}_${i + 1}`, a: { name: a }, b: { name: b }, at: later(firstAt, r * WEEK + i * HOUR) })),
  }));
}

type Slot = { team: string } | { from: TournamentMatch };

export function knockoutRounds(teams: readonly string[], firstAt: string, l: RunLabels): TournamentRound[] {
  const size = bracketSize(teams.length);
  const byes = size - teams.length;
  const playing = teams.slice(byes);
  const first: TournamentMatch[] = [];
  for (let i = 0; i < playing.length / 2; i++) {
    first.push({ id: `r1_${i + 1}`, a: { name: playing[i]! }, b: { name: playing[playing.length - 1 - i]! }, at: later(firstAt, i * HOUR) });
  }
  const rounds: TournamentRound[] = [{ name: l.round(size), matches: first }];
  // Round two's seats: a bye, then a round-one winner, in turn, so a rested team meets a winner wherever it can.
  const rested = teams.slice(0, byes).map((team): Slot => ({ team }));
  const winners = first.map((from): Slot => ({ from }));
  let slots: Slot[] = [];
  while (rested.length || winners.length) {
    const r = rested.shift();
    const w = winners.shift();
    if (r) slots.push(r);
    if (w) slots.push(w);
  }
  let k = 2;
  while (slots.length > 1) {
    const matches: TournamentMatch[] = [];
    for (let j = 0; j < slots.length / 2; j++) {
      const m: TournamentMatch = { id: `r${k}_${j + 1}`, a: { name: "" }, b: { name: "" }, at: later(firstAt, (k - 1) * WEEK + j * HOUR) };
      (["a", "b"] as const).forEach((side, s) => {
        const slot = slots[j * 2 + s]!;
        if ("team" in slot) m[side] = { name: slot.team };
        else { m[side] = { name: l.tbd }; slot.from.next = { id: m.id, side }; }
      });
      matches.push(m);
    }
    rounds.push({ name: l.round(slots.length), matches });
    slots = matches.map((from): Slot => ({ from }));
    k++;
  }
  return rounds;
}

const played = (m: TournamentMatch) => !!m.winner && m.a.score !== undefined && m.b.score !== undefined;

/** The table from the played games: 3 points a win, 1 a draw; then goal difference, goals scored, the name. */
export function standingsFrom(teams: readonly string[], rounds: readonly TournamentRound[]): TournamentStanding[] {
  const rows = new Map(teams.map((team) => [team, { pos: 0, team, p: 0, w: 0, d: 0, l: 0, gf: 0, ga: 0, gd: 0, pts: 0, form: [] as TournamentForm[] }]));
  for (const m of rounds.flatMap((r) => r.matches).filter(played).sort((x, y) => (x.at ?? "").localeCompare(y.at ?? ""))) {
    const a = rows.get(m.a.name);
    const b = rows.get(m.b.name);
    if (!a || !b) continue;
    const sa = m.a.score ?? 0;
    const sb = m.b.score ?? 0;
    a.p++; b.p++; a.gf += sa; a.ga += sb; b.gf += sb; b.ga += sa;
    if (sa === sb) { a.d++; b.d++; a.pts++; b.pts++; a.form.push("D"); b.form.push("D"); }
    else if (sa > sb) { a.w++; b.l++; a.pts += 3; a.form.push("W"); b.form.push("L"); }
    else { b.w++; a.l++; b.pts += 3; b.form.push("W"); a.form.push("L"); }
  }
  const list = [...rows.values()].map((r) => ({ ...r, gd: r.gf - r.ga, form: r.form.slice(-5) }));
  list.sort((x, y) => y.pts - x.pts || y.gd - x.gd || y.gf - x.gf || x.team.localeCompare(y.team));
  list.forEach((r, i) => { r.pos = i + 1; });
  return list;
}

/** The last kick-off the plan needs, an hour after it starts: for the dates line before the fixtures exist. */
export function planEnd(format: "league" | "knockout", teams: number, start: string): string {
  const weeks = format === "league" ? leagueMatchdays(teams) - 1 : knockoutRoundsFor(teams) - 1;
  // A league's last matchday has every pair's game, an hour apart; a knockout ends on its one final.
  const games = format === "league" ? Math.floor(teams / 2) : 1;
  return later(start, weeks * WEEK + games * HOUR);
}

/** Fixtures from the teams in: the tournament is on. Teams are fixed from here. */
export function startRun(t: Tournament, l: RunLabels): Tournament {
  const names = t.teams.map((x) => x.name);
  const rounds = t.format === "league" ? leagueRounds(names, t.start, l) : knockoutRounds(names, t.start, l);
  const last = rounds.at(-1)?.matches.at(-1)?.at ?? t.start;
  return {
    ...t, rounds, status: "ongoing", teamsTotal: names.length, teamsTaken: names.length, end: later(last, HOUR),
    standings: t.format === "league" ? standingsFrom(names, rounds) : undefined,
  };
}

/** Feeds that are not finished leave this game's side undecided. */
export const readyToScore = (t: Tournament, m: TournamentMatch) =>
  !(t.rounds ?? []).flatMap((r) => r.matches).some((f) => f.next?.id === m.id && !f.winner);

/**
 * A result. League: the table follows. Knockout: the winner moves on (level scores need `through`); a corrected result
 * that changes who went through clears the games it fed. The last game played finishes the tournament.
 */
export function scoreRun(t: Tournament, mid: string, sa: number, sb: number, l: RunLabels, through?: "a" | "b"): Tournament {
  const rounds = (t.rounds ?? []).map((r) => ({ ...r, matches: r.matches.map((m) => ({ ...m, a: { ...m.a }, b: { ...m.b } })) }));
  const all = rounds.flatMap((r) => r.matches);
  const byId = new Map(all.map((m) => [m.id, m]));
  const m = byId.get(mid);
  if (!m) return t;
  const knockout = t.format !== "league";
  m.a.score = sa;
  m.b.score = sb;
  // A league draw keeps the fixtures' convention: "a" marks it played, the equal scores say it was a draw.
  m.winner = sa > sb ? "a" : sb > sa ? "b" : knockout ? (through ?? "a") : "a";
  if (knockout) {
    let from: TournamentMatch | undefined = m;
    let name = m[m.winner].name;
    while (from?.next) {
      const next = byId.get(from.next.id);
      if (!next) break;
      const before = next[from.next.side].name;
      next[from.next.side] = { name };
      if (before === name || !next.winner) break;
      // Someone else goes through now, so the next game's result no longer stands.
      next.a.score = undefined; next.b.score = undefined; next.winner = undefined;
      from = next;
      name = l.tbd;
    }
  }
  const names = t.teams.map((x) => x.name);
  const standings = knockout ? undefined : standingsFrom(names, rounds);
  const final = rounds.at(-1)?.matches[0];
  const done = knockout ? !!final?.winner : all.every(played);
  const winner = !done ? undefined : knockout && final?.winner ? final[final.winner].name : standings?.[0]?.team;
  return { ...t, rounds, standings, status: done ? "finished" : t.status, winner };
}

/** Rename a team everywhere it appears: the list, the fixtures, the table, the winner, your team. */
export function renameInRun(t: Tournament, from: string, to: string): Tournament {
  const swap = (n: string) => (n === from ? to : n);
  return {
    ...t,
    teams: t.teams.map((x) => (x.name === from ? { ...x, name: to } : x)),
    rounds: t.rounds?.map((r) => ({ ...r, matches: r.matches.map((m) => ({ ...m, a: { ...m.a, name: swap(m.a.name) }, b: { ...m.b, name: swap(m.b.name) } })) })),
    standings: t.standings?.map((s) => ({ ...s, team: swap(s.team) })),
    winner: t.winner && swap(t.winner),
    joinedAs: t.joinedAs && swap(t.joinedAs),
  };
}

const on = (n: number, hhmm: string) => at(lagosDay(n), hhmm);
const team = (name: string, captain: string): TournamentTeam => ({ name, captain });

/**
 * The demo's player-run tournaments. Tobi runs a workplace 5-a-side league that is halfway through (three matchdays
 * played, the fourth tonight); Ife Thomas runs a college knockout still taking teams, which Tobi opens from an invite link.
 */
export function playerTournamentSeeds(l: RunLabels, me: { id: string; name: string }): Tournament[] {
  const office: Tournament = {
    id: "pt_office", name: "Office 5s League", sport: "football5", arenaId: "arena_06", organiser: { name: me.name, verified: false },
    organiserKind: "player", organiserId: me.id, group: { kind: "workplace", name: "Brightwave" }, privacy: "invite", inviteCode: "bw5s24", kickoff: "18:00",
    start: on(-21, "18:00"), end: on(7, "21:00"), feeKobo: 0, format: "league", teamsTotal: 6, teamsTaken: 6, status: "open", rules: [...l.rules.league],
    joinedAs: "Office Ballers",
    teams: [team("Office Ballers", me.name), team("Finance FC", "Chidi Okafor"), team("Sales United", "Ada Nwosu"), team("Ops Rovers", "Kunle Ojo"), team("Design XI", "Ife Thomas"), team("Legal Eagles", "Bisi Lawal")],
  };
  let run = startRun(office, l);
  const scores: [number, number][] = [[3, 1], [2, 2], [1, 0], [0, 2], [4, 3], [1, 1], [2, 0], [3, 2], [0, 1]];
  const firstThree = (run.rounds ?? []).slice(0, 3).flatMap((r) => r.matches);
  firstThree.forEach((m, i) => { const [a, b] = scores[i] ?? [0, 0]; run = scoreRun(run, m.id, a, b, l); });

  const hall: Tournament = {
    id: "pt_hall", name: "Hall Cup", sport: "football5", arenaId: "arena_28", organiser: { name: "Ife Thomas", verified: false },
    organiserKind: "player", organiserId: "player_ife", group: { kind: "college", name: "Unilag" }, privacy: "invite", inviteCode: "hall8k", kickoff: "16:00",
    start: on(9, "16:00"), end: on(23, "17:00"), feeKobo: 200_000, format: "knockout", teamsTotal: 8, teamsTaken: 5, status: "open", rules: [...l.rules.knockout],
    teams: [team("Jaja Hall", "Ife Thomas"), team("Moremi Hall", "Ada Nwosu"), team("Mariere Hall", "Dele Cole"), team("Eni Njoku Hall", "Kola Martins"), team("Kofo Hall", "Ngozi Umeh")],
  };
  return [run, hall];
}
