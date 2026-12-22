// TODO(api): GET /tournaments/:id/stats → { players: TournamentPlayerStat[], teams: TeamStat[] } and GET /me/tournaments/record.
// Until then the numbers come from the fixtures: the league's table carries goals and form, the knockouts' team records
// are read off their played matches, and player numbers are the tournament's `players` list.
// Owner, 19 Dec 2026: "add things like standings, player stats, team stats etc for tournaments".
import type { Sport } from "@arena/api";
import { TOURNAMENTS, type Tournament, type TournamentForm, type TournamentPlayerStat } from "@arena/mocks";

export type Metric = "goals" | "assists" | "mvp" | "cleanSheets";

/** What counts in each sport. `goals` reads as points in basketball; pairs (padel) keep no player numbers. */
export function metricsFor(sport: Sport): readonly Metric[] {
  if (sport === "padel" || sport === "tennis") return [];
  if (sport === "basketball" || sport === "volleyball") return ["goals", "assists", "mvp"];
  return ["goals", "assists", "cleanSheets", "mvp"];
}

/** The word for `goals` in this sport. */
export const scoreWord = (sport: Sport): "goals" | "points" => (sport === "basketball" || sport === "volleyball" ? "points" : "goals");

export interface RankedPlayer extends TournamentPlayerStat { rank: number; value: number }

/** Players ordered by one metric, ties broken by goals then assists; players with nothing in that metric are left out. */
export function playerTable(t: Tournament, metric: Metric): RankedPlayer[] {
  const rows = (t.players ?? [])
    .map((p) => ({ ...p, value: p[metric] ?? 0, rank: 0 }))
    .filter((p) => p.value > 0)
    .sort((a, b) => b.value - a.value || b.goals - a.goals || b.assists - a.assists || a.name.localeCompare(b.name));
  let rank = 0;
  let last = -1;
  rows.forEach((p, i) => {
    if (p.value !== last) { rank = i + 1; last = p.value; }
    p.rank = rank;
  });
  return rows;
}

export const topScorers = (t: Tournament, n = 3) => playerTable(t, "goals").slice(0, n);

export interface TeamStat {
  team: string;
  captain?: string;
  p: number;
  w: number;
  d: number;
  l: number;
  gf: number;
  ga: number;
  gd: number;
  pts?: number;
  pos: number;
  form: TournamentForm[];
}

/** Every team's record: the league table as authored, or a knockout's record read off its finished matches. */
export function teamStats(t: Tournament): TeamStat[] {
  const captainOf = (name: string) => t.teams.find((x) => x.name === name)?.captain;
  if (t.standings?.length) {
    return t.standings.map((s) => ({ team: s.team, captain: captainOf(s.team), p: s.p, w: s.w, d: s.d, l: s.l, gf: s.gf ?? 0, ga: s.ga ?? 0, gd: s.gd, pts: s.pts, pos: s.pos, form: s.form ?? [] }));
  }
  const played = (t.rounds ?? []).flatMap((r) => r.matches).filter((m) => m.winner && m.a.score !== undefined && m.b.score !== undefined);
  if (played.length === 0) return [];
  const by = new Map<string, TeamStat>();
  const get = (name: string) => {
    let s = by.get(name);
    if (!s) { s = { team: name, captain: captainOf(name), p: 0, w: 0, d: 0, l: 0, gf: 0, ga: 0, gd: 0, pos: 0, form: [] }; by.set(name, s); }
    return s;
  };
  for (const m of played) {
    const a = get(m.a.name);
    const b = get(m.b.name);
    const sa = m.a.score ?? 0;
    const sb = m.b.score ?? 0;
    a.p++; b.p++;
    a.gf += sa; a.ga += sb; b.gf += sb; b.ga += sa;
    if (sa === sb) { a.d++; b.d++; a.form.push("D"); b.form.push("D"); }
    else if (m.winner === "a") { a.w++; b.l++; a.form.push("W"); b.form.push("L"); }
    else { b.w++; a.l++; b.form.push("W"); a.form.push("L"); }
  }
  const rows = [...by.values()].map((s) => ({ ...s, gd: s.gf - s.ga, form: s.form.slice(-5) }));
  rows.sort((x, y) => y.w - x.w || y.gd - x.gd || y.gf - x.gf || x.team.localeCompare(y.team));
  rows.forEach((s, i) => { s.pos = i + 1; });
  return rows;
}

export const teamStat = (t: Tournament, team: string | undefined) => (team ? teamStats(t).find((s) => s.team === team) : undefined);

/** Players of one team, best first. */
export const squadOf = (t: Tournament, team: string) =>
  (t.players ?? []).filter((p) => p.team === team).sort((a, b) => b.goals - a.goals || b.assists - a.assists || a.name.localeCompare(b.name));

/** True when there is anything to show: player numbers or at least one played match. */
export const hasStats = (t: Tournament) => (t.players?.length ?? 0) > 0 || teamStats(t).length > 0;

/** One player's line in one tournament, if they played in it. */
export const myNumbers = (t: Tournament, name: string) => t.players?.find((p) => p.name === name);

/** A player's record across every tournament they joined: played, won, goals. For the Profile row. */
export function playerRecord(name: string, joined: Record<string, string> = {}) {
  const mine = TOURNAMENTS.filter((t) => (joined[t.id] ?? t.joinedAs) && t.status !== "cancelled");
  const played = mine.filter((t) => t.status === "finished" || t.status === "ongoing").length;
  const won = mine.filter((t) => t.winner && t.winner === (joined[t.id] ?? t.joinedAs)).length;
  const goals = mine.reduce((n, t) => n + (myNumbers(t, name)?.goals ?? 0), 0);
  return { played, won, goals, joined: mine.length };
}
