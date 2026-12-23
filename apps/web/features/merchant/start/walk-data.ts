// The owners' walkthrough's story (owner, 23 Dec 2026, 02:24), from the same fixtures the mock API serves: Pitch A at
// Legends Court, its hourly price, and a day of bookings. Every amount is in kobo and goes through format.naira.
import { ARENAS } from "@arena/mocks";
import { time } from "@arena/format";

/** The arena on the stage, as a new owner has just published it: open, nobody playing yet. */
export const WALK_ARENA = { ...ARENAS[0]!, status: "available" as const, state: "available" as const, liveCount: 0 };

/** Scene 1's day: four hours, one booking each, at the arena's own price. */
const HOURS = ["16:00", "17:00", "18:00", "19:00"] as const;
const PRICE = WALK_ARENA.priceWeekday.amount;
export const DAY_ROWS = HOURS.map((hhmm, i) => ({ id: hhmm, hour: time(hhmm), kobo: PRICE, i }));

/** Today's list, scene 4: the same hours an hour on. */
export const TODAY_HOURS = ["17:00", "18:00", "19:00", "20:00"] as const;
export const TODAY_ROWS = TODAY_HOURS.map((hhmm, i) => ({
  id: hhmm,
  hour: time(hhmm),
  status: (["live", "booked", "booked", "available"] as const)[i]!,
  i,
}));

/** Scene 3: tonight's bookings are held; the games already played go to the bank tomorrow; yesterday's are paid. */
export const MONEY = {
  held: DAY_ROWS.reduce((n, r) => n + r.kobo, 0),
  next: PRICE * 7,
  paid: PRICE * 8,
} as const;

/** Autoplay per scene, in ms: about 3.2 s; the money scene carries three beats. */
export const SCENE_MS: readonly number[] = [3200, 3600, 4200, 3600];
export const SCENES = 4;
