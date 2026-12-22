// W08 Create tournament and W09 Manage tournament: the organiser's side of tournaments, as the mock serves it.
// TODO(api): the ApiClient has no organiser endpoints yet. The backend must add these, and this file then becomes thin
// calls on `api().merchant.tournaments` (proposed paths):
//   GET    /merchant/tournaments                                    deskTournaments(): every tournament the owner runs, drafts too
//   GET    /merchant/tournaments/:id                                deskTournament(id): teams, fixtures with results, the bracket,
//                                                                                     the standings, announcements, sign-ups and money
//   POST   /merchant/tournaments  {draft, publish}                  saveTournament(): a draft, or publish (verified) / submit (unverified)
//   POST   /merchant/tournaments/:id/teams/:teamId/approve (+DELETE) approveTeam(id, teamId, on)
//   DELETE /merchant/tournaments/:id/teams/:teamId  (+POST undo)    removeTeam(id, teamId) · restoreTeam(...)  (a paid team is refunded in full)
//   POST   /merchant/tournaments/:id/teams/:teamId/payment-link     sendTeamLink(id, teamId)   (a Paystack link on WhatsApp)
//   PUT    /merchant/tournaments/:id/matches/:matchId/score         saveScore(id, matchId, score) · restoreScore(...)
//   PUT    /merchant/tournaments/:id/draw                           shuffleDraw(id) · setDraw(id, draw)
//   POST   /merchant/tournaments/:id/announcements                  postAnnouncement(id, text) (push to every player on every team)
//   POST   /merchant/tournaments/:id/cancel                         cancelTournament(id) (full refunds; recovered from payouts)
//   GET    /merchant/tournaments/fee-preview?fee=KOBO               feePreview(kobo): what the owner keeps after ARENA's fee
// Until then this module seeds from @arena/mocks (OWNER_TOURNAMENTS) plus three more tournaments the screens need (a live
// league, a finished cup and, for an unverified owner, a rejected one), all kept in memory for the session. Standings,
// the bracket and money are worked out here, as the server would, never in a screen.
// The static export can only serve ids it knows at build time, so a tournament created in the demo takes the next id
// from DESK_POOL (each has its own prebuilt page). With a real backend the manage page needs a server or a `?id=` route.
import { useQuery } from "@tanstack/react-query";
import { ApiError, type Money, type Sport } from "@arena/api";
import { COMMISSION_RATE, OWNER_ARENAS, OWNER_TOURNAMENTS, dayFrom, is, showcase, type Announcement, type OwnerTournamentStatus } from "@arena/mocks";

// ── Types the screens read
export type DeskFormat = "knockout" | "league" | "groups";
export type DeskStatus = OwnerTournamentStatus;
export type Form = "W" | "D" | "L";

export interface DeskTeam { id: string; name: string; captain: string; phone: string; paid: boolean; approved: boolean }
export interface DeskSide { name: string | null; /** A placeholder for a slot no team holds yet: "Winner A", "Team 3". */ label?: string; score?: number }
export type MatchState = "open" | "upcoming" | "live" | "done";
export interface DeskMatch {
  id: string;
  round: number;
  at: string;
  a: DeskSide;
  b: DeskSide;
  state: MatchState;
  minute?: number;
  winner?: "a" | "b";
  /** Both teams are known, so the owner can enter or change the score. */
  scorable: boolean;
  /** A knockout match: a draw needs a team picked to go through. */
  knockout: boolean;
}
export interface DeskRound { key: string; /** "Final", "Quarter-finals" or a matchday number. */ name: { kind: "knockout"; matches: number } | { kind: "matchday"; n: number } | { kind: "group"; letter: string }; matches: DeskMatch[] }
export interface DeskStanding { pos: number; team: string; p: number; w: number; d: number; l: number; gf: number; ga: number; gd: number; pts: number; form: Form[] }
export interface DeskGroup { letter: string; table: DeskStanding[] }
export interface DeskMoney { fee: Money; feesIn: Money; arenaFee: Money; yours: Money; waiting: Money; paidTeams: number; unpaidTeams: number; refundAll: Money; rate: number }

export interface DeskSummary {
  id: string;
  name: string;
  sport: Sport;
  arenaId: string;
  arenaName: string;
  start: string;
  end: string;
  format: DeskFormat;
  teamsTotal: number;
  teamsIn: number;
  status: DeskStatus;
  rejectReason?: string;
  winner?: string;
}
export interface DeskDetail extends DeskSummary {
  squad: number;
  fee: Money;
  prize?: Money;
  rules: string[];
  rulesFile?: RulesFile;
  teams: DeskTeam[];
  /** Fixtures in play order: knockout rounds, or league matchdays. */
  rounds: DeskRound[];
  /** The knockout bracket (knockout and groups formats). */
  bracket: DeskRound[];
  standings?: DeskStanding[];
  groups?: DeskGroup[];
  announcements: Announcement[];
  /** Teams in, at the end of each day since sign-ups opened (the last is today). */
  registrations: number[];
  registrationsFrom: string;
  money: DeskMoney;
  /** True while the draw can still be shuffled: a knockout with no result yet. */
  canShuffle: boolean;
}

export interface RulesFile { name: string; bytes: number }
/** What the stepper holds. Money is typed in naira as text and sent as kobo. */
export interface TournamentDraft {
  name: string;
  arenaId: string;
  startDate: string;
  startTime: string;
  endDate: string;
  endTime: string;
  format: DeskFormat;
  teams: number;
  squad: number;
  rules: string;
  rulesFile?: RulesFile;
  fee: string;
  prize: string;
}

// ── Session state (the mock's database)
interface Result { a: string; b: string; sa: number; sb: number; winner?: "a" | "b" }
interface LeagueFixture { id: string; md: number; at: string; a: string; b: string }
interface Row {
  id: string;
  name: string;
  sport: Sport;
  arenaId: string;
  start: string;
  end: string;
  format: DeskFormat;
  squad: number;
  teamsTotal: number;
  fee: number;
  prize?: number;
  rules: string[];
  rulesFile?: RulesFile;
  status: DeskStatus;
  rejectReason?: string;
  teams: DeskTeam[];
  /** Knockout: the first round's slots, two per match; null is an open spot. */
  draw: (string | null)[];
  /** Knockout: kick-off of each match, by match id. */
  times: Record<string, string>;
  fixtures: LeagueFixture[];
  results: Record<string, Result>;
  live: Record<string, { minute: number; sa: number; sb: number }>;
  announcements: Announcement[];
  registrations: number[];
  registrationsFrom: string;
}

const at = showcase.at;
const kobo = (n: number): Money => ({ amount: Math.round(n), currency: "NGN" });
const phoneOf = (i: number) => `+23480${String(31_000_000 + i * 2_345_671).slice(0, 8)}`;
const team = (id: string, name: string, captain: string, i: number, paid = true, approved = true): DeskTeam => ({ id, name, captain, phone: phoneOf(i), paid, approved });
const arenaById = (id: string) => OWNER_ARENAS.find((a) => a.id === id);
const lagosDay = (iso: string) => new Date(Date.parse(iso) + 3_600_000).toISOString().slice(0, 10);
const [PITCH_A, PITCH_B, PITCH_C] = OWNER_ARENAS;

/** Kick-offs every 30 minutes through the day, round by round, from 40 minutes after the start. */
function knockoutTimes(id: string, start: string, size: number, fixed: string[] = []): Record<string, string> {
  const out: Record<string, string> = {};
  let t = Date.parse(start) + 40 * 60_000;
  let r = 0;
  for (let n = size / 2; n >= 1; n /= 2, r++) {
    if (r > 0) t += 20 * 60_000;
    for (let i = 0; i < n; i++) {
      const mid = `${id}_r${r}_${i}`;
      out[mid] = r === 0 && fixed[i] ? fixed[i]! : new Date(t).toISOString();
      t = Date.parse(out[mid]!) + 30 * 60_000;
    }
  }
  return out;
}

/** Everyone plays everyone once (the circle method), one matchday a week, three kick-offs an hour apart. */
function roundRobin(id: string, names: string[], first: string, hours: string[]): LeagueFixture[] {
  const list = names.length % 2 ? [...names, ""] : [...names];
  const n = list.length;
  const out: LeagueFixture[] = [];
  let ring = list.slice(1);
  for (let md = 1; md < n; md++) {
    const day = dayFrom(Math.round((Date.parse(first) - Date.parse(at(showcase.TODAY, "12:00"))) / 864e5) + (md - 1) * 7);
    const pairs: Array<[string, string]> = [[list[0]!, ring[ring.length - 1]!]];
    for (let i = 0; i < n / 2 - 1; i++) pairs.push([ring[i]!, ring[ring.length - 2 - i]!]);
    pairs.filter(([a, b]) => a && b).forEach(([a, b], i) => out.push({ id: `${id}_md${md}_${i}`, md, at: at(day, hours[i] ?? hours[0]!), a: md % 2 ? a : b, b: md % 2 ? b : a }));
    ring = [ring[ring.length - 1]!, ...ring.slice(0, -1)];
  }
  return out;
}
const res = (a: string, sa: number, b: string, sb: number, winner?: "a" | "b"): Result => ({ a, b, sa, sb, winner: winner ?? (sa > sb ? "a" : sb > sa ? "b" : undefined) });

function seed(): Map<string, Row> {
  const rows: Row[] = [];

  // Surulere 5s: the fixture's published knockout, tomorrow, 10 of 16 teams in.
  const t1 = OWNER_TOURNAMENTS.find((t) => t.id === "t_1")!;
  rows.push({
    id: t1.id, name: t1.name, sport: t1.sport, arenaId: t1.arenaId, start: t1.start, end: t1.end, format: "knockout", squad: 8, teamsTotal: t1.teamsTotal,
    fee: t1.feeKobo, prize: t1.prizeKobo, rules: [...t1.rules], status: "published",
    teams: t1.teamsDetail.map((x) => ({ ...x })),
    draw: [...t1.teamsDetail.map((x) => x.name), ...Array<null>(t1.teamsTotal - t1.teamsDetail.length).fill(null)],
    times: knockoutTimes(t1.id, t1.start, t1.teamsTotal, (t1.rounds?.[0]?.matches ?? []).map((m) => m.at ?? "")),
    fixtures: [], results: {}, live: {},
    announcements: t1.announcements.map((a) => ({ ...a })),
    registrations: [...t1.registrations],
    registrationsFrom: dayFrom(-(t1.registrations.length - 1)),
  });

  // Legends Night League: the fixture's draft.
  const d1 = OWNER_TOURNAMENTS.find((t) => t.id === "t_draft_1")!;
  rows.push({
    id: d1.id, name: d1.name, sport: d1.sport, arenaId: PITCH_C?.id ?? d1.arenaId, start: d1.start, end: d1.end, format: "league", squad: 8, teamsTotal: d1.teamsTotal,
    fee: d1.feeKobo, prize: d1.prizeKobo, rules: ["5-a-side, rolling subs, squads of 8", "3 points a win, 1 a draw", "Goal difference splits ties"], status: "draft",
    teams: [], draw: [], times: {}, fixtures: [], results: {}, live: {}, announcements: [], registrations: [], registrationsFrom: showcase.TODAY,
  });

  // Legends Midweek League: live, six teams, matchday 3 tonight on Pitch B with the first game on now.
  const LEAGUE = "t_league_1";
  const lt = [
    team("lt_1", "Surulere Stars", "Tobi Adeyemi", 1), team("lt_2", "Office Ballers", "Kemi Balogun", 2), team("lt_3", "Yaba Ballers", "Uche Nnamdi", 3),
    team("lt_4", "Adeniran Rangers", "Femi Oladipo", 4), team("lt_5", "Bode Thomas XI", "Kunle Ojo", 5), team("lt_6", "Lekki FC", "Rotimi Ajayi", 6, false),
  ];
  const fixtures = roundRobin(LEAGUE, lt.map((x) => x.name), at(dayFrom(-14), "17:00"), ["17:00", "18:00", "19:00"]);
  const scores: Array<[number, number]> = [[3, 1], [2, 2], [0, 1], [1, 1], [2, 3], [4, 2]];
  const results: Record<string, Result> = {};
  fixtures.filter((f) => f.md <= 2).forEach((f, i) => { const [sa, sb] = scores[i]!; results[f.id] = res(f.a, sa, f.b, sb); });
  const tonight = fixtures.find((f) => f.md === 3)!;
  rows.push({
    id: LEAGUE, name: "Legends Midweek League", sport: "football5", arenaId: PITCH_B?.id ?? "arena_02", start: at(dayFrom(-14), "17:00"), end: at(dayFrom(14), "20:00"),
    format: "league", squad: 8, teamsTotal: 6, fee: 4_000_000, prize: 20_000_000,
    rules: ["5-a-side, rolling subs, squads of 8", "2 × 20 minutes", "3 points a win, 1 a draw", "Goal difference splits ties", "Turn up 15 minutes before kick-off"],
    status: "live", teams: lt, draw: [], times: {}, fixtures, results,
    live: { [tonight.id]: { minute: 20, sa: 1, sb: 0 } },
    announcements: [
      { id: "an_l1", at: at(dayFrom(-14), "21:10"), text: "Matchday 1 is done. Table is up in the app. Same time next week." },
      { id: "an_l2", at: at(dayFrom(-7), "20:45"), text: "Lekki FC, your entry fee is still open. Pay before matchday 3." },
      { id: "an_l3", at: at(showcase.TODAY, "09:05"), text: "Matchday 3 tonight on Pitch B. First game 5 pm sharp." },
    ],
    registrations: [2, 3, 4, 4, 5, 6, 6],
    registrationsFrom: dayFrom(-27),
  });

  // Legends Cup: a one-day knockout three weeks ago, every result in.
  const CUP = "t_cup_1";
  const cupTeams = [
    team("ct_1", "Ojuelegba FC", "Chidi Okafor", 11), team("ct_2", "Aguda United", "Seun Bakare", 12), team("ct_3", "Lawanson Lions", "Femi Adewale", 13), team("ct_4", "Itire Rovers", "Ngozi Umeh", 14),
    team("ct_5", "Bode Thomas XI", "Kunle Ojo", 15), team("ct_6", "Masha Mavericks", "Ade Lawal", 16), team("ct_7", "Ijesha Boys", "Yemi Salau", 17), team("ct_8", "Kilo Kings", "Bisi Lawal", 18),
  ];
  const cupStart = at(dayFrom(-20), "09:00");
  rows.push({
    id: CUP, name: "Legends Cup", sport: "football5", arenaId: PITCH_A?.id ?? "arena_01", start: cupStart, end: at(dayFrom(-20), "15:00"), format: "knockout", squad: 8, teamsTotal: 8,
    fee: 3_000_000, prize: 15_000_000, rules: ["5-a-side, rolling subs, squads of 8", "2 × 12 minutes, knockout from the first round", "Penalties if it's level"], status: "finished",
    teams: cupTeams, draw: cupTeams.map((x) => x.name), times: knockoutTimes(CUP, cupStart, 8),
    fixtures: [],
    results: {
      [`${CUP}_r0_0`]: res("Ojuelegba FC", 3, "Aguda United", 1), [`${CUP}_r0_1`]: res("Lawanson Lions", 2, "Itire Rovers", 2, "b"),
      [`${CUP}_r0_2`]: res("Bode Thomas XI", 1, "Masha Mavericks", 0), [`${CUP}_r0_3`]: res("Ijesha Boys", 0, "Kilo Kings", 2),
      [`${CUP}_r1_0`]: res("Ojuelegba FC", 2, "Itire Rovers", 0), [`${CUP}_r1_1`]: res("Bode Thomas XI", 1, "Kilo Kings", 3),
      [`${CUP}_r2_0`]: res("Ojuelegba FC", 2, "Kilo Kings", 1),
    },
    live: {},
    announcements: [
      { id: "an_c1", at: at(dayFrom(-21), "18:30"), text: "Kick-off 9 am tomorrow on Pitch A. Bring both kits." },
      { id: "an_c2", at: at(dayFrom(-20), "15:20"), text: "Ojuelegba FC take the Legends Cup, 2-1 over Kilo Kings. Well played, everyone." },
    ],
    registrations: [2, 4, 5, 7, 8],
    registrationsFrom: dayFrom(-27),
  });

  // Boxing Day 5s: rejected before the owner was verified. Only shown while the owner is unverified.
  rows.push({
    id: "t_rejected_1", name: "Boxing Day 5s", sport: "football5", arenaId: PITCH_C?.id ?? "arena_03", start: at(dayFrom(4), "10:00"), end: at(dayFrom(4), "17:00"), format: "knockout", squad: 7, teamsTotal: 8,
    fee: 2_500_000, prize: 10_000_000, rules: ["7-a-side, squads of 10", "Knockout from the first round"], status: "rejected",
    rejectReason: "The rules say 7-a-side, but Pitch C is a 5-a-side pitch. Change the rules or the arena.",
    teams: [], draw: Array<null>(8).fill(null), times: knockoutTimes("t_rejected_1", at(dayFrom(4), "10:00"), 8), fixtures: [], results: {}, live: {}, announcements: [], registrations: [], registrationsFrom: showcase.TODAY,
  });
  return new Map(rows.map((r) => [r.id, r]));
}

/** Prebuilt manage pages for tournaments created in the demo (see the note at the top). */
export const DESK_POOL = Array.from({ length: 8 }, (_, i) => `t_new_${i + 1}`);
/** Every id the manage page can open: the seeds and the pool. For `generateStaticParams`. */
export const DESK_IDS = ["t_1", "t_draft_1", "t_league_1", "t_cup_1", "t_rejected_1", ...DESK_POOL];

let db: Map<string, Row> | null = null;
const rowsDb = () => (db ??= seed());

// ── The mock's network (as data.ts does it)
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
async function net<T>(fn: () => T, write = false): Promise<T> {
  await wait(is("slow_network") ? 3000 + Math.random() * 2000 : 250 + Math.random() * 400);
  if (is("server_error")) throw new ApiError("server_error");
  if (is("offline") && !write) throw new ApiError("offline");
  return fn();
}
const unverified = () => is("merchant_unverified") || is("merchant_pending") || is("merchant_rejected");
const empty = () => is("empty_everything");
const queued = () => is("offline");

/** The status the owner sees: the scenarios can show Surulere 5s still waiting for ARENA's review. */
function statusOf(r: Row): DeskStatus {
  if (r.id === "t_1" && r.status === "published" && (is("tournament_pending_approval") || unverified())) return "pending";
  return r.status;
}
const visible = (r: Row) => !empty() && (r.id !== "t_rejected_1" || unverified());
function rowOf(id: string): Row {
  const r = rowsDb().get(id);
  if (!r || !visible(r)) throw new ApiError("not_found");
  return r;
}

// ── Knockout and league, worked out from the rows
const roundsIn = (size: number) => Math.max(1, Math.round(Math.log2(Math.max(2, size))));
const validResult = (r: Row, id: string, a: string | null, b: string | null) => {
  const x = r.results[id];
  return x && a && b && x.a === a && x.b === b ? x : undefined;
};
const winnerName = (m: DeskMatch) => (m.winner ? m[m.winner].name : null);

function matchOf(r: Row, id: string, round: number, a: DeskSide, b: DeskSide, when: string, knockout: boolean): DeskMatch {
  const result = validResult(r, id, a.name, b.name);
  const live = r.live[id];
  // A result can be entered once the day of the match has come (and corrected after), never ahead of it.
  const scorable = !!a.name && !!b.name && lagosDay(when) <= showcase.TODAY;
  if (result) {
    const winner = result.winner ?? (result.sa > result.sb ? "a" : result.sb > result.sa ? "b" : undefined);
    return { id, round, at: when, a: { ...a, score: result.sa }, b: { ...b, score: result.sb }, state: "done", winner, scorable, knockout };
  }
  if (live && scorable) return { id, round, at: when, a: { ...a, score: live.sa }, b: { ...b, score: live.sb }, state: "live", minute: live.minute, scorable, knockout };
  return { id, round, at: when, a, b, state: a.name && b.name ? "upcoming" : "open", scorable, knockout };
}

/** The whole bracket from the draw: later rounds take the winners of the round before. */
function bracketOf(r: Row, firstRound: DeskSide[] = r.draw.map((name) => ({ name }))): DeskRound[] {
  const size = firstRound.length;
  const out: DeskRound[] = [];
  let sides = firstRound;
  for (let round = 0; round < roundsIn(size); round++) {
    const matches: DeskMatch[] = [];
    for (let i = 0; i < sides.length / 2; i++) {
      const id = `${r.id}_r${round}_${i}`;
      matches.push(matchOf(r, id, round, sides[2 * i]!, sides[2 * i + 1]!, r.times[id] ?? r.start, true));
    }
    out.push({ key: `r${round}`, name: { kind: "knockout", matches: matches.length }, matches });
    sides = matches.flatMap((m) => [{ name: winnerName(m) }]);
    if (sides.length % 2 && sides.length > 1) sides.push({ name: null });
  }
  return out;
}

function leagueRounds(r: Row): DeskRound[] {
  const by = new Map<number, DeskMatch[]>();
  for (const f of r.fixtures) {
    const list = by.get(f.md) ?? [];
    list.push(matchOf(r, f.id, f.md, { name: f.a }, { name: f.b }, f.at, false));
    by.set(f.md, list);
  }
  return [...by.entries()].sort((x, y) => x[0] - y[0]).map(([n, matches]) => ({ key: `md${n}`, name: { kind: "matchday", n }, matches }));
}

/** P W D L GF GA GD Pts and the last five results, sorted by points, then goal difference, then goals scored. */
function standingsOf(names: string[], matches: DeskMatch[]): DeskStanding[] {
  const rows = new Map(names.map((t) => [t, { pos: 0, team: t, p: 0, w: 0, d: 0, l: 0, gf: 0, ga: 0, gd: 0, pts: 0, form: [] as Form[] }]));
  const played = matches.filter((m) => m.state === "done").sort((x, y) => x.at.localeCompare(y.at));
  for (const m of played) {
    const a = rows.get(m.a.name ?? "");
    const b = rows.get(m.b.name ?? "");
    if (!a || !b) continue;
    const sa = m.a.score ?? 0;
    const sb = m.b.score ?? 0;
    a.p++; b.p++;
    a.gf += sa; a.ga += sb; b.gf += sb; b.ga += sa;
    if (sa === sb) { a.d++; b.d++; a.pts++; b.pts++; a.form.push("D"); b.form.push("D"); }
    else if (sa > sb) { a.w++; b.l++; a.pts += 3; a.form.push("W"); b.form.push("L"); }
    else { b.w++; a.l++; b.pts += 3; b.form.push("W"); a.form.push("L"); }
  }
  const out = [...rows.values()].map((s) => ({ ...s, gd: s.gf - s.ga, form: s.form.slice(-5) }));
  out.sort((x, y) => y.pts - x.pts || y.gd - x.gd || y.gf - x.gf || x.team.localeCompare(y.team));
  out.forEach((s, i) => { s.pos = i + 1; });
  return out;
}

/** What the owner keeps of an entry fee: ARENA's fee comes off the top (docs/00: fees reach the owner at once, after commission). */
export function feePreview(feeKobo: number) {
  const arenaFee = Math.round(feeKobo * COMMISSION_RATE);
  return { fee: kobo(feeKobo), arenaFee: kobo(arenaFee), yours: kobo(feeKobo - arenaFee), rate: COMMISSION_RATE };
}

function moneyOf(r: Row): DeskMoney {
  const paid = r.teams.filter((t) => t.paid).length;
  const unpaid = r.teams.length - paid;
  const per = feePreview(r.fee);
  return {
    fee: kobo(r.fee),
    feesIn: kobo(r.fee * paid),
    arenaFee: kobo(per.arenaFee.amount * paid),
    yours: kobo(per.yours.amount * paid),
    waiting: kobo(r.fee * unpaid),
    paidTeams: paid,
    unpaidTeams: unpaid,
    refundAll: kobo(r.fee * paid),
    rate: per.rate,
  };
}

const arenaNameOf = (id: string) => arenaById(id)?.name ?? "";
function summaryOf(r: Row): DeskSummary {
  const cupWinner = r.format === "knockout" ? bracketOf(r).at(-1)?.matches[0] : undefined;
  return {
    id: r.id, name: r.name, sport: r.sport, arenaId: r.arenaId, arenaName: arenaNameOf(r.arenaId), start: r.start, end: r.end, format: r.format,
    teamsTotal: r.teamsTotal, teamsIn: r.teams.length, status: statusOf(r), rejectReason: r.rejectReason,
    winner: r.status === "finished" ? (cupWinner ? winnerName(cupWinner) ?? undefined : r.format === "league" ? standingsOf(r.teams.map((t) => t.name), leagueRounds(r).flatMap((x) => x.matches))[0]?.team : undefined) : undefined,
  };
}

/** Group slots and the knockout after them, for a groups tournament before its teams are in. */
function groupsShape(r: Row): { groups: DeskGroup[]; bracket: DeskRound[] } {
  const n = Math.max(2, Math.round(r.teamsTotal / 4));
  const letters = Array.from({ length: n }, (_, i) => String.fromCharCode(65 + i));
  const groups = letters.map((letter) => ({ letter, table: [] as DeskStanding[] }));
  const firsts: DeskSide[] = [];
  for (let i = 0; i < n; i += 2) {
    firsts.push({ name: null, label: `1${letters[i]}` }, { name: null, label: `2${letters[i + 1] ?? letters[0]}` });
    firsts.push({ name: null, label: `1${letters[i + 1] ?? letters[0]}` }, { name: null, label: `2${letters[i]}` });
  }
  return { groups, bracket: bracketOf(r, firsts) };
}

function detailOf(r: Row): DeskDetail {
  const base = summaryOf(r);
  let rounds: DeskRound[] = [];
  let bracket: DeskRound[] = [];
  let standings: DeskStanding[] | undefined;
  let groups: DeskGroup[] | undefined;
  if (r.format === "knockout") {
    bracket = bracketOf(r);
    rounds = bracket;
  } else if (r.format === "league") {
    rounds = leagueRounds(r);
    standings = r.teams.length ? standingsOf(r.teams.map((t) => t.name), rounds.flatMap((x) => x.matches)) : undefined;
  } else {
    ({ groups, bracket } = groupsShape(r));
  }
  return {
    ...base,
    squad: r.squad,
    fee: kobo(r.fee),
    prize: r.prize ? kobo(r.prize) : undefined,
    rules: [...r.rules],
    rulesFile: r.rulesFile ? { ...r.rulesFile } : undefined,
    teams: r.teams.map((t) => ({ ...t })),
    rounds,
    bracket,
    standings,
    groups,
    announcements: r.announcements.map((a) => ({ ...a })).sort((x, y) => y.at.localeCompare(x.at)),
    registrations: r.registrations.length ? [...r.registrations.slice(0, -1), r.teams.length] : [],
    registrationsFrom: r.registrationsFrom,
    money: moneyOf(r),
    canShuffle: r.format === "knockout" && !["finished", "cancelled"].includes(r.status) && Object.keys(r.results).length === 0 && Object.keys(r.live).length === 0,
  };
}

// ── Reads
export async function deskTournaments(): Promise<DeskSummary[]> {
  return net(() => [...rowsDb().values()].filter(visible).map(summaryOf));
}
export async function deskTournament(id: string): Promise<DeskDetail> {
  return net(() => detailOf(rowOf(id)));
}

/** The shape of a tournament before it has teams, for the stepper's bracket preview (the same rules the server uses). */
export function previewShape(d: Pick<TournamentDraft, "format" | "teams" | "startDate" | "startTime">) {
  const start = d.startDate && d.startTime ? at(d.startDate, d.startTime) : at(showcase.TODAY, "09:00");
  const r: Row = {
    id: "preview", name: "", sport: "football5", arenaId: "", start, end: start, format: d.format, squad: 8, teamsTotal: d.teams, fee: 0, rules: [], status: "draft",
    teams: [], draw: Array<null>(d.teams).fill(null), times: knockoutTimes("preview", start, d.teams), fixtures: [], results: {}, live: {}, announcements: [], registrations: [], registrationsFrom: showcase.TODAY,
  };
  if (d.format === "knockout") return { kind: "knockout" as const, bracket: bracketOf(r, Array.from({ length: d.teams }, (_, i) => ({ name: null, label: String(i + 1) }))) };
  if (d.format === "league") {
    const matchdays = d.teams % 2 ? d.teams : d.teams - 1;
    const names = Array.from({ length: d.teams }, (_, i) => String(i + 1));
    const first = roundRobin("preview", names, start, ["17:00", "18:00", "19:00", "20:00", "21:00", "21:00"]).filter((f) => f.md === 1);
    return { kind: "league" as const, matchdays, games: (d.teams * (d.teams - 1)) / 2, first };
  }
  const shape = groupsShape(r);
  return { kind: "groups" as const, groups: shape.groups.map((g) => g.letter), perGroup: 4, bracket: shape.bracket };
}

// ── Writes (each lands while offline too, marked queued; the screens say so)
export interface WriteResult<T> { value: T; queued: boolean }
const write = <T>(fn: () => T) => net(() => ({ value: fn(), queued: queued() }), true);

export const approveTeam = (id: string, teamId: string, on = true) =>
  write(() => {
    const t = rowOf(id).teams.find((x) => x.id === teamId);
    if (!t) throw new ApiError("not_found");
    t.approved = on;
    return { name: t.name };
  });

export const removeTeam = (id: string, teamId: string) =>
  write(() => {
    const r = rowOf(id);
    const index = r.teams.findIndex((x) => x.id === teamId);
    if (index < 0) throw new ApiError("not_found");
    const [gone] = r.teams.splice(index, 1);
    const slot = r.draw.indexOf(gone!.name);
    if (slot >= 0) r.draw[slot] = null;
    return { team: { ...gone! }, index, slot, refund: gone!.paid ? kobo(r.fee) : kobo(0) };
  });

export const restoreTeam = (id: string, t: DeskTeam, index: number, slot: number) =>
  write(() => {
    const r = rowOf(id);
    if (!r.teams.some((x) => x.id === t.id)) r.teams.splice(Math.min(index, r.teams.length), 0, { ...t });
    if (slot >= 0 && r.draw[slot] === null) r.draw[slot] = t.name;
    return { name: t.name };
  });

export const sendTeamLink = (id: string, teamId: string) =>
  write(() => {
    const t = rowOf(id).teams.find((x) => x.id === teamId);
    if (!t) throw new ApiError("not_found");
    return { name: t.name };
  });

export interface Score { sa: number; sb: number; winner?: "a" | "b" }
export const saveScore = (id: string, matchId: string, score: Score) =>
  write(() => {
    const r = rowOf(id);
    const m = detailOf(r).rounds.flatMap((x) => x.matches).find((x) => x.id === matchId);
    if (!m || !m.a.name || !m.b.name) throw new ApiError("not_found");
    const before = { result: r.results[matchId] ? { ...r.results[matchId]! } : undefined, live: r.live[matchId] ? { ...r.live[matchId]! } : undefined };
    const winner = m.knockout ? (score.sa > score.sb ? "a" : score.sb > score.sa ? "b" : score.winner) : undefined;
    r.results[matchId] = { a: m.a.name, b: m.b.name, sa: score.sa, sb: score.sb, winner };
    delete r.live[matchId];
    if (r.status === "published" && Date.parse(r.start) <= showcase.NOW.getTime()) r.status = "live";
    return { before, through: winner ? m[winner].name : null, teams: [m.a.name, m.b.name] };
  });

export const restoreScore = (id: string, matchId: string, before: { result?: Result; live?: { minute: number; sa: number; sb: number } }) =>
  write(() => {
    const r = rowOf(id);
    if (before.result) r.results[matchId] = { ...before.result };
    else delete r.results[matchId];
    if (before.live) r.live[matchId] = { ...before.live };
    return matchId;
  });

export const shuffleDraw = (id: string) =>
  write(() => {
    const r = rowOf(id);
    const before = [...r.draw];
    const next = [...r.draw];
    // A fixed shuffle per press (seeded from the clock), so Undo puts back exactly what was there.
    let seedN = Date.now() % 2147483647;
    for (let i = next.length - 1; i > 0; i--) {
      seedN = (seedN * 48271) % 2147483647;
      const j = seedN % (i + 1);
      [next[i], next[j]] = [next[j]!, next[i]!];
    }
    r.draw = next;
    return { before };
  });

export const setDraw = (id: string, draw: (string | null)[]) => write(() => { rowOf(id).draw = [...draw]; return id; });

export const postAnnouncement = (id: string, text: string) =>
  write(() => {
    const r = rowOf(id);
    const a: Announcement = { id: `an_${Date.now()}`, at: new Date().toISOString(), text: text.trim() };
    r.announcements.push(a);
    return { announcement: a, teams: r.teams.length };
  });

export const cancelTournament = (id: string) =>
  write(() => {
    const r = rowOf(id);
    const refund = moneyOf(r).refundAll;
    r.status = "cancelled";
    r.live = {};
    return { refund, teams: r.teams.filter((t) => t.paid).length };
  });

/** Save a draft, or publish it. Unverified owners submit for ARENA's review instead (docs/00 · Tournaments). */
export const saveTournament = (d: TournamentDraft, o: { publish: boolean; id?: string }) =>
  write(() => {
    const all = rowsDb();
    const existing = o.id ? all.get(o.id) : undefined;
    const id = existing && (existing.status === "draft" || existing.status === "rejected") ? existing.id : DESK_POOL.find((p) => !all.has(p)) ?? DESK_POOL[DESK_POOL.length - 1]!;
    const arena = arenaById(d.arenaId) ?? OWNER_ARENAS[0]!;
    const start = at(d.startDate, d.startTime);
    const status: DeskStatus = !o.publish ? "draft" : unverified() ? "pending" : "published";
    const row: Row = {
      id, name: d.name.trim(), sport: arena.sport, arenaId: arena.id, start, end: at(d.endDate || d.startDate, d.endTime || d.startTime), format: d.format, squad: d.squad, teamsTotal: d.teams,
      fee: toKobo(d.fee) ?? 0, prize: toKobo(d.prize) || undefined, rules: d.rules.split("\n").map((x) => x.trim()).filter(Boolean), rulesFile: d.rulesFile,
      status, teams: [], draw: d.format === "knockout" ? Array<null>(d.teams).fill(null) : [], times: d.format === "knockout" ? knockoutTimes(id, start, d.teams) : {},
      fixtures: [], results: {}, live: {}, announcements: [], registrations: [0], registrationsFrom: showcase.TODAY,
    };
    all.set(id, row);
    return { id, status };
  });

/** "50,000" or "₦50000" as kobo; null when it isn't a whole naira amount. */
export function toKobo(text: string): number | null {
  const clean = text.replace(/[₦,\s]/g, "");
  if (clean === "") return 0;
  if (!/^\d{1,9}$/.test(clean)) return null;
  return Number(clean) * 100;
}

/** A stored tournament as a stepper draft, to continue a saved draft or fix a rejected one. */
export interface DraftSource { draft: TournamentDraft; status: DeskStatus; rejectReason?: string }
export async function draftFrom(id: string): Promise<DraftSource> {
  return net(() => {
    const r = rowOf(id);
    const lagos = (iso: string) => new Date(Date.parse(iso) + 3_600_000).toISOString();
    const draft: TournamentDraft = {
      name: r.name, arenaId: r.arenaId, startDate: lagos(r.start).slice(0, 10), startTime: lagos(r.start).slice(11, 16), endDate: lagos(r.end).slice(0, 10), endTime: lagos(r.end).slice(11, 16),
      format: r.format, teams: r.teamsTotal, squad: r.squad, rules: r.rules.join("\n"), rulesFile: r.rulesFile, fee: r.fee ? String(r.fee / 100) : "", prize: r.prize ? String(r.prize / 100) : "",
    };
    return { draft, status: statusOf(r), rejectReason: r.rejectReason };
  });
}

// ── The stepper's copy on this device: leaving the page keeps it (TODO(api): server drafts replace this).
const LOCAL = "arena.m.tournament-draft";
export interface LocalDraft { draft: TournamentDraft; step: number; id?: string; savedAt: string }
export function loadLocalDraft(): LocalDraft | null {
  if (typeof localStorage === "undefined") return null;
  try {
    const raw = localStorage.getItem(LOCAL);
    return raw ? (JSON.parse(raw) as LocalDraft) : null;
  } catch {
    return null;
  }
}
export function saveLocalDraft(d: Omit<LocalDraft, "savedAt">) {
  if (typeof localStorage !== "undefined") localStorage.setItem(LOCAL, JSON.stringify({ ...d, savedAt: new Date().toISOString() }));
}
export function clearLocalDraft() {
  if (typeof localStorage !== "undefined") localStorage.removeItem(LOCAL);
}

/** A fresh draft: the arena the owner is looking at, a Saturday knockout two weeks out. */
export function blankDraft(arenaId: string): TournamentDraft {
  const day = dayFrom(14);
  return { name: "", arenaId, startDate: day, startTime: "09:00", endDate: day, endTime: "18:00", format: "knockout", teams: 16, squad: 8, rules: "", fee: "", prize: "" };
}

/** Team counts each format allows: a knockout needs a power of two; groups are groups of four, two going through from each. */
export const TEAM_COUNTS: Record<DeskFormat, number[]> = { knockout: [4, 8, 16, 32], league: [4, 5, 6, 7, 8, 9, 10, 11, 12], groups: [8, 16, 32] };
export const SQUADS = [5, 6, 7, 8, 9, 10, 11, 12];

// ── Query hooks (keys sit under ["m"], so useOwnerAction's refresh covers them)
export const tk = {
  all: ["m", "desk"] as const,
  list: ["m", "desk", "list"] as const,
  one: (id: string) => ["m", "desk", "one", id] as const,
  draft: (id: string) => ["m", "desk", "draft", id] as const,
};
export const useDeskTournaments = () => useQuery({ queryKey: tk.list, queryFn: deskTournaments });
export const useDeskTournament = (id: string) => useQuery({ queryKey: tk.one(id), queryFn: () => deskTournament(id), retry: (n, e) => !(e instanceof ApiError && e.code === "not_found") && n < 1 });
export const useDraftFrom = (id: string | null) => useQuery({ queryKey: tk.draft(id ?? ""), queryFn: () => draftFrom(id!), enabled: !!id, staleTime: Infinity });
