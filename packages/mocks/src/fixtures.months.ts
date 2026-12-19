// The player's games month by month, for Home's "Month by month" cards (owner, 19 Dec 2026: "there should be another
// section showing cards showing their activities month after month like apple music"). Newest month first; this month
// counts the games so far. The months add up to PLAYER_STATS.gamesPlayed (23).
// TODO(api): GET /me/stats/months → PlayerMonth[] (the backend counts completed games by Lagos calendar month).
import type { Sport } from "@arena/api";
import { TODAY } from "./showcase";

export interface PlayerMonth {
  /** "2026-12" on the Lagos calendar. */
  month: string;
  /** Games played in each week of the month, first week first. */
  weeks: readonly number[];
  /** Hours on court. */
  hours: number;
  topSport: Sport;
  topArenaId: string;
}

const back = (n: number) => {
  const [y, m] = TODAY.split("-").map(Number) as [number, number];
  const d = new Date(Date.UTC(y, m - 1 - n, 1));
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
};

export const PLAYER_MONTHS: readonly PlayerMonth[] = [
  { month: back(0), weeks: [1, 2, 1], hours: 5, topSport: "football5", topArenaId: "arena_01" },
  { month: back(1), weeks: [2, 1, 2, 1], hours: 7, topSport: "football5", topArenaId: "arena_01" },
  { month: back(2), weeks: [1, 2, 0, 2], hours: 6, topSport: "basketball", topArenaId: "arena_04" },
  { month: back(3), weeks: [1, 0, 1, 1], hours: 3, topSport: "football5", topArenaId: "arena_02" },
  { month: back(4), weeks: [0, 1, 1, 1], hours: 4, topSport: "basketball", topArenaId: "arena_04" },
  { month: back(5), weeks: [1, 0, 1, 0], hours: 2, topSport: "football5", topArenaId: "arena_01" },
];
