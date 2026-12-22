// Progress for players (owner, 22 Dec 2026, 13:58: "Add intresting Gamification to the general users interface,
// badges, accolades, payer score (like snap score) etc... like used in video games, soccer games, apple apps like health
// app, snapchat etc"). Numbers only: every word is in en.progress. Read through apps/mobile/src/features/game/data.ts.
//
// TODO(api): GET /me/progress → PlayerProgress (the score, the week's rings, the streak, the month's challenge, the
// rating and the card's numbers; the server counts on the Lagos calendar, weeks start on Monday).
// TODO(api): GET /me/badges → BadgeState[] for every badge in BADGES, earned or not, with progress.
// TODO(api): POST /me/badges/:id/seen once the unlock moment has played, so it plays once on any device.
// TODO(api): GET /me/accolades → Accolade[] (from tournament results: player of the match, top scorer, clean sheets,
// champions). Until then they are worked out from TOURNAMENTS below.
//
// The rules the screens promise: the score only goes up (strikes never take points away), and an earned badge is never
// taken back. The level is worked out from the score; the rating (the player card's number) is the last 90 days, so it
// can go down.
import type { Sport } from "@arena/api";
import { ARENAS, ME } from "./fixtures";
import { MY_REVIEWS } from "./fixtures.core";
import { lagosDay } from "./fixtures.history";
import { PLAYER_MONTHS } from "./fixtures.months";
import { PLAYER_SPORTS, PLAYER_STATS } from "./fixtures.notifications";
import { TOURNAMENTS } from "./fixtures.tournaments";
import { TODAY, at } from "./showcase";

/** What a medal's face is made of: the brand's own grounds, never gold (client, 29 Nov: "Gold gold is not part of our colour"). */
export type MedalTier = "night" | "chalk" | "signal";
export type BadgeGroup = "games" | "habits" | "explore" | "squad" | "tournaments";
/** The line drawing on a medal (drawn in ui-native's game.tsx, in the icon rules), or a number for the game milestones. */
export type MedalGlyph = "pitch" | "week" | "clock" | "card" | "floodlights" | "courts" | "location" | "map" | "team" | "invite" | "chat" | "bracket" | "podium" | "medal" | "whistle" | "star" | "goal" | "shield" | "trophy";
export type MedalArt = { glyph: MedalGlyph } | { number: number };

export type BadgeId =
  | "first_game" | "games_10" | "games_25" | "games_50" | "games_100"
  | "streak_4" | "on_time" | "clean_record" | "night_games"
  | "three_sports" | "five_arenas" | "across_lagos"
  | "team_player" | "bring_friends" | "reviewer"
  | "first_tournament" | "podium" | "finalist" | "organiser";

export interface BadgeDef { id: BadgeId; group: BadgeGroup; tier: MedalTier; art: MedalArt; goal: number }

/** Points per thing done. The score sheet lists these, and the demo's score is added up from them. */
export const POINTS = {
  game: 100,
  onTime: 20,
  newArena: 50,
  teamGame: 30,
  review: 20,
  badge: { night: 100, chalk: 250, signal: 500 } satisfies Record<MedalTier, number>,
  accolade: { mvp: 100, topScorer: 250, cleanSheets: 50, champions: 500 },
} as const;

export const BADGE_GROUPS: readonly BadgeGroup[] = ["games", "habits", "explore", "squad", "tournaments"];

/** Every badge, in the cabinet's order. Night for most, Chalk for milestones, Signal for the rare ones. */
export const BADGES: readonly BadgeDef[] = [
  { id: "first_game", group: "games", tier: "night", art: { glyph: "pitch" }, goal: 1 },
  { id: "games_10", group: "games", tier: "chalk", art: { number: 10 }, goal: 10 },
  { id: "games_25", group: "games", tier: "chalk", art: { number: 25 }, goal: 25 },
  { id: "games_50", group: "games", tier: "signal", art: { number: 50 }, goal: 50 },
  { id: "games_100", group: "games", tier: "signal", art: { number: 100 }, goal: 100 },
  { id: "streak_4", group: "habits", tier: "night", art: { glyph: "week" }, goal: 4 },
  { id: "on_time", group: "habits", tier: "night", art: { glyph: "clock" }, goal: 10 },
  { id: "clean_record", group: "habits", tier: "night", art: { glyph: "card" }, goal: 90 },
  { id: "night_games", group: "habits", tier: "night", art: { glyph: "floodlights" }, goal: 10 },
  { id: "three_sports", group: "explore", tier: "night", art: { glyph: "courts" }, goal: 3 },
  { id: "five_arenas", group: "explore", tier: "night", art: { glyph: "location" }, goal: 5 },
  { id: "across_lagos", group: "explore", tier: "chalk", art: { glyph: "map" }, goal: 5 },
  { id: "team_player", group: "squad", tier: "night", art: { glyph: "team" }, goal: 5 },
  { id: "bring_friends", group: "squad", tier: "night", art: { glyph: "invite" }, goal: 3 },
  { id: "reviewer", group: "squad", tier: "night", art: { glyph: "chat" }, goal: 5 },
  { id: "first_tournament", group: "tournaments", tier: "night", art: { glyph: "bracket" }, goal: 1 },
  { id: "podium", group: "tournaments", tier: "chalk", art: { glyph: "podium" }, goal: 1 },
  { id: "finalist", group: "tournaments", tier: "signal", art: { glyph: "medal" }, goal: 1 },
  { id: "organiser", group: "tournaments", tier: "night", art: { glyph: "whistle" }, goal: 1 },
];

export interface BadgeState {
  id: BadgeId;
  /** How far along, capped at the badge's goal. */
  progress: number;
  /** When it was earned (an ISO instant). Earned badges are never taken back. */
  earnedAt?: string;
  /** Earned and not yet shown: the unlock moment plays once. */
  fresh?: boolean;
}

export type AccoladeKind = "mvp" | "topScorer" | "cleanSheets" | "champions";
export const ACCOLADE_KINDS: readonly AccoladeKind[] = ["mvp", "topScorer", "cleanSheets", "champions"];
export const ACCOLADE_ART: Record<AccoladeKind, MedalGlyph> = { mvp: "star", topScorer: "goal", cleanSheets: "shield", champions: "trophy" };
export interface Accolade { kind: AccoladeKind; count: number; /** The tournament it last came from. */ lastFrom?: string }

export interface WeekRing { value: number; goal: number }
export interface PlayerProgress {
  /** Only ever grows. */
  score: number;
  scoreThisWeek: number;
  /** Monday to Sunday: games, hours on court, games with your team or friends. */
  week: { games: WeekRing; hours: WeekRing; friends: WeekRing };
  /** Weeks in a row with at least one game, counting this one if it has a game. */
  streakWeeks: number;
  /** The last eight weeks, oldest first; the last is this week. */
  recentWeeks: readonly boolean[];
  /** This month's challenge: play `goal` games before the month ends. */
  challenge: { month: string; goal: number; progress: number; endsOn: string };
  /** The player card. `rating` is the last 90 days (games, time keeping, results), 40 to 99. */
  card: { rating: number; sport: Sport; games: number; hours: number; onTimePct: number; arenas: number; goals: number; assists: number };
  badges: readonly BadgeState[];
  accolades: readonly Accolade[];
}

// ── The level, from the score. Level n starts at 60·(n−1)² points: 60 for level 2, 4,860 for 10, 21,660 for 20. ──
export type LevelTier = "rookie" | "regular" | "firstTeam" | "starPlayer" | "legend";
const startOf = (level: number) => 60 * (level - 1) ** 2;
export function levelFor(score: number): { level: number; tier: LevelTier; from: number; to: number; progress: number } {
  const level = Math.floor(Math.sqrt(Math.max(0, score) / 60)) + 1;
  const from = startOf(level);
  const to = startOf(level + 1);
  const tier: LevelTier = level >= 30 ? "legend" : level >= 20 ? "starPlayer" : level >= 10 ? "firstTeam" : level >= 5 ? "regular" : "rookie";
  return { level, tier, from, to, progress: (score - from) / (to - from) };
}

// ── The demo player, Tobi Adeyemi, worked out from the other fixtures so every screen agrees. ─────────────────────
const day = (n: number) => at(lagosDay(n), "20:00");
const games = PLAYER_STATS.gamesPlayed;
/** Where they have played: their months' favourite arenas, the arenas they reviewed, and their tournaments' arenas. */
const joined = TOURNAMENTS.filter((t) => t.joinedAs && t.status !== "cancelled");
const arenaIds = [...new Set([...PLAYER_MONTHS.map((m) => m.topArenaId), ...MY_REVIEWS.map((r) => r.arenaId), ...joined.map((t) => t.arenaId)])];
const areas = [...new Set(arenaIds.map((id) => ARENAS.find((a) => a.id === id)?.area).filter(Boolean))];
const sports = [...new Set([...PLAYER_SPORTS, ...joined.map((t) => t.sport)])];
const hours = PLAYER_MONTHS.reduce((n, m) => n + m.hours, 0);
const onTime = games - 1;

/** Weeks, newest last, from the months (each month's weeks in order). */
const allWeeks = [...PLAYER_MONTHS].reverse().flatMap((m) => m.weeks);
let streak = 0;
for (let i = allWeeks.length - 1; i >= 0 && (allWeeks[i] ?? 0) > 0; i--) streak++;
const thisMonth = PLAYER_MONTHS[0]!;

/** Accolades come from tournament results: worked out here until GET /me/accolades exists. */
function accoladesFor(name: string): Accolade[] {
  const mine = TOURNAMENTS.filter((t) => t.joinedAs && t.status !== "cancelled");
  const me = (t: (typeof mine)[number]) => t.players?.find((p) => p.name === name);
  const done = mine.filter((t) => t.status === "finished");
  const topOf = (t: (typeof mine)[number]) => Math.max(0, ...(t.players ?? []).map((p) => p.goals));
  const out: Record<AccoladeKind, Accolade> = {
    mvp: { kind: "mvp", count: 0 },
    topScorer: { kind: "topScorer", count: 0 },
    cleanSheets: { kind: "cleanSheets", count: 0 },
    champions: { kind: "champions", count: 0 },
  };
  for (const t of mine) {
    const p = me(t);
    if (p?.mvp) out.mvp = { kind: "mvp", count: out.mvp.count + p.mvp, lastFrom: t.name };
    if (p?.cleanSheets) out.cleanSheets = { kind: "cleanSheets", count: out.cleanSheets.count + p.cleanSheets, lastFrom: t.name };
  }
  for (const t of done) {
    const p = me(t);
    if (p && p.goals > 0 && p.goals === topOf(t)) out.topScorer = { kind: "topScorer", count: out.topScorer.count + 1, lastFrom: t.name };
    if (t.winner && t.winner === t.joinedAs) out.champions = { kind: "champions", count: out.champions.count + 1, lastFrom: t.name };
  }
  return ACCOLADE_KINDS.map((k) => out[k]);
}

const finished = TOURNAMENTS.find((t) => t.id === "t_5");
const podiumAt = finished?.end ?? day(-2);
const firstTournamentAt = finished?.start ?? day(-21);

const STATE: Record<BadgeId, Omit<BadgeState, "id">> = {
  first_game: { progress: 1, earnedAt: day(-168) },
  games_10: { progress: 10, earnedAt: day(-84) },
  games_25: { progress: games },
  games_50: { progress: games },
  games_100: { progress: games },
  streak_4: { progress: Math.min(4, streak), earnedAt: day(-35) },
  on_time: { progress: 10, earnedAt: day(-61) },
  // Earned in September; a later strike doesn't take it back.
  clean_record: { progress: 90, earnedAt: day(-98) },
  night_games: { progress: 10, earnedAt: day(-44) },
  // Padel today, in the Ikoyi Padel Open: the third sport. The unlock moment's demo.
  three_sports: { progress: Math.min(3, sports.length), earnedAt: at(TODAY, "10:40"), fresh: true },
  five_arenas: { progress: Math.min(5, arenaIds.length), ...(arenaIds.length >= 5 ? { earnedAt: firstTournamentAt } : {}) },
  across_lagos: { progress: Math.min(5, areas.length) },
  team_player: { progress: 5, earnedAt: day(-52) },
  bring_friends: { progress: 1 },
  reviewer: { progress: MY_REVIEWS.length },
  first_tournament: { progress: 1, earnedAt: firstTournamentAt },
  podium: { progress: 1, earnedAt: podiumAt },
  finalist: { progress: 0 },
  organiser: { progress: 0 },
};

const BADGE_STATES: BadgeState[] = BADGES.map((b) => ({ id: b.id, ...STATE[b.id] }));
const ACCOLADES = accoladesFor(ME.name);

/** The score, added up from the rules above, so the sheet's numbers and the total agree. */
function scoreOf(badges: readonly BadgeState[], accolades: readonly Accolade[]): number {
  const fromBadges = badges.reduce((n, s) => {
    const def = BADGES.find((b) => b.id === s.id);
    return n + (s.earnedAt && def ? POINTS.badge[def.tier] : 0);
  }, 0);
  const fromAccolades = accolades.reduce((n, a) => n + a.count * POINTS.accolade[a.kind], 0);
  const teamGames = 12;
  return games * POINTS.game + onTime * POINTS.onTime + arenaIds.length * POINTS.newArena + teamGames * POINTS.teamGame + MY_REVIEWS.length * POINTS.review + fromBadges + fromAccolades;
}

const endOfMonth = (() => {
  const [y, m] = TODAY.split("-").map(Number) as [number, number];
  return new Date(Date.UTC(y, m, 0)).toISOString().slice(0, 10);
})();

export const PLAYER_PROGRESS: PlayerProgress = {
  score: scoreOf(BADGE_STATES, ACCOLADES),
  // This week: tonight's game is still to come; today's padel quarter-final, on time, with Seun, and the new badge.
  scoreThisWeek: POINTS.game + POINTS.onTime + POINTS.teamGame + POINTS.badge.night,
  week: { games: { value: 1, goal: 2 }, hours: { value: 2, goal: 3 }, friends: { value: 1, goal: 1 } },
  streakWeeks: streak,
  recentWeeks: allWeeks.slice(-8).map((n) => n > 0),
  challenge: { month: thisMonth.month, goal: 8, progress: thisMonth.weeks.reduce((a, b) => a + b, 0), endsOn: endOfMonth },
  card: {
    rating: 76,
    sport: PLAYER_SPORTS[0] ?? "football5",
    games,
    hours,
    onTimePct: Math.round((onTime / games) * 100),
    arenas: arenaIds.length,
    goals: joined.reduce((n, t) => n + (t.players?.find((p) => p.name === ME.name)?.goals ?? 0), 0),
    assists: joined.reduce((n, t) => n + (t.players?.find((p) => p.name === ME.name)?.assists ?? 0), 0),
  },
  badges: BADGE_STATES,
  accolades: ACCOLADES,
};

/** A player who has just signed up: nothing yet, every badge locked, the month's challenge at zero. */
export const NEW_PLAYER_PROGRESS: PlayerProgress = {
  score: 0,
  scoreThisWeek: 0,
  week: { games: { value: 0, goal: 2 }, hours: { value: 0, goal: 3 }, friends: { value: 0, goal: 1 } },
  streakWeeks: 0,
  recentWeeks: Array.from({ length: 8 }, () => false),
  challenge: { month: thisMonth.month, goal: 8, progress: 0, endsOn: endOfMonth },
  card: { rating: 50, sport: PLAYER_SPORTS[0] ?? "football5", games: 0, hours: 0, onTimePct: 0, arenas: 0, goals: 0, assists: 0 },
  badges: BADGES.map((b) => ({ id: b.id, progress: 0 })),
  accolades: ACCOLADE_KINDS.map((kind) => ({ kind, count: 0 })),
};
