// Progress for players: the data and the small rules the screens share (owner, 22 Dec 2026, 13:58).
// TODO(api): GET /me/progress, GET /me/badges, GET /me/accolades, POST /me/badges/:id/seen (see
// packages/mocks/src/fixtures.game.ts). Reads the fixtures with the mock's latency and network scenarios; which unlock
// moments have played and which new badges were opened stay on this phone until POST /me/badges/:id/seen exists.
import { useQuery } from "@tanstack/react-query";
import { create } from "zustand";
import { en } from "@arena/copy";
import { dayMonth, monthName } from "@arena/format";
import { BADGES, NEW_PLAYER_PROGRESS, PLAYER_PROGRESS, POINTS, is, levelFor, type BadgeDef, type BadgeGroup, type BadgeId, type BadgeState, type MedalArt, type PlayerProgress } from "@arena/mocks";
import type { MedalArtProp } from "@arena/ui-native";
import { showcase } from "@arena/mocks";
import { net } from "@/features/tournaments/data";

export const getProgress = (): Promise<PlayerProgress> => net(() => (is("new_user") || is("empty_everything") ? NEW_PLAYER_PROGRESS : PLAYER_PROGRESS));
export const progressKey = ["progress"] as const;
export const useProgress = (enabled = true) => useQuery({ queryKey: progressKey, queryFn: getProgress, enabled });

/** "4,910" */
export const pts = (n: number) => en.progress.count(n);

/** A badge with its definition and its words. */
export interface Badge extends BadgeDef, BadgeState {
  name: string;
  how: string;
  earned: boolean;
  /** What's left, in words ("2 games"); empty once earned. */
  left: string;
}

/** Every badge, in the cabinet's order. A badge stays "fresh" (the dot, "New") until its sheet has been opened. */
export function badgesOf(p: PlayerProgress, seen: readonly BadgeId[] = []): Badge[] {
  return BADGES.map((def) => {
    const s = p.badges.find((b) => b.id === def.id) ?? { id: def.id, progress: 0 };
    const words = en.progress.badges[def.id];
    const earned = !!s.earnedAt;
    return { ...def, ...s, fresh: earned && !!s.fresh && !seen.includes(def.id), name: words.name, how: words.how, earned, left: earned ? "" : words.left(Math.max(1, def.goal - s.progress)) };
  });
}

export const groupOf = (badges: readonly Badge[], g: BadgeGroup) => badges.filter((b) => b.group === g);

/** The medal art as the component wants it. */
export const artOf = (art: MedalArt): MedalArtProp => ("glyph" in art ? { glyph: art.glyph } : { text: String(art.number) });

/** A medal cell's second line: "New" for a new one, "23 of 25" for a locked one, none for the rest (as Apple's awards). */
export function cellMeta(b: Badge): string | undefined {
  if (b.earned) return b.fresh ? en.progress.cabinet.fresh : undefined;
  return en.progress.cabinet.of(b.progress, b.goal);
}

/** A badge's state in words, for its label: "New", "Earned 14 Sep", or "23 of 25". */
export function metaOf(b: Badge): string {
  if (b.earned && b.fresh) return en.progress.cabinet.fresh;
  if (b.earned && b.earnedAt) return en.progress.cabinet.earnedOn(dayMonth(b.earnedAt));
  return en.progress.cabinet.of(b.progress, b.goal);
}

/**
 * The next badge to aim for, for Home's one nudge card: the next game milestone first (Home is about games), else the
 * locked badge closest to done.
 */
export function nextBadge(badges: readonly Badge[]): Badge | undefined {
  const open = badges.filter((b) => !b.earned);
  const games = open.find((b) => b.group === "games");
  if (games) return games;
  return [...open].sort((a, b) => a.goal - a.progress - (b.goal - b.progress) || b.progress / b.goal - a.progress / a.goal)[0];
}

export function levelWords(score: number) {
  const l = levelFor(score);
  const tier = en.progress.level.tiers[l.tier];
  const toNext = pts(l.to - score);
  return {
    ...l,
    name: en.progress.level.name(l.level),
    tierName: tier,
    toNextLine: en.progress.level.toNext(toNext, l.level + 1),
    a11y: en.progress.level.a11y(l.level, tier, toNext, l.level + 1),
  };
}

/** The challenge's month as the medal shows it: "DEC". */
export const monthMark = (ym: string) => monthName(ym).slice(0, 3).toUpperCase();

/** Whole days left in the month, counting today. */
export function daysLeft(endsOn: string, today = showcase.TODAY) {
  return Math.max(1, Math.round((Date.parse(`${endsOn}T12:00:00Z`) - Date.parse(`${today}T12:00:00Z`)) / 864e5) + 1);
}

export const pointsFor = (b: Pick<BadgeDef, "tier">) => POINTS.badge[b.tier];

/** Where a locked badge sends you to work on it. */
export type BadgeAction = keyof typeof en.progress.sheet.actions;
export function actionFor(id: BadgeId, group: BadgeGroup): BadgeAction {
  if (id === "bring_friends") return "invite";
  if (id === "reviewer") return "bookings";
  if (id === "organiser") return "start";
  if (group === "tournaments") return "tournaments";
  return "play";
}

// ── What this phone has shown: unlock moments played, and badges opened (which clears "New") ─────────────────────
type Stored = { played: BadgeId[]; seen: BadgeId[] };
type Local = Stored & { markPlayed: (id: BadgeId) => void; markSeen: (id: BadgeId) => void };
const KEY = "arena.game.v1";
function load(): Stored {
  try {
    if (typeof localStorage === "undefined") return { played: [], seen: [] };
    const raw = localStorage.getItem(KEY);
    const s = raw ? (JSON.parse(raw) as Partial<Stored>) : {};
    return { played: s.played ?? [], seen: s.seen ?? [] };
  } catch { return { played: [], seen: [] }; }
}
function save(s: Stored) {
  try { if (typeof localStorage !== "undefined") localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* not remembered */ }
}
export const useGameLocal = create<Local>((set, get) => ({
  ...load(),
  markPlayed: (id) => {
    if (get().played.includes(id)) return;
    const played = [...get().played, id];
    set({ played });
    save({ played, seen: get().seen });
  },
  markSeen: (id) => {
    if (get().seen.includes(id)) return;
    const seen = [...get().seen, id];
    set({ seen });
    save({ played: get().played, seen });
  },
}));
