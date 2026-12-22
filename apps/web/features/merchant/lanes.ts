// Owner bookings and blocked time as ArenaLanes blocks, read at the dashboard's pinned clock. No money is computed here.
import { en } from "@arena/copy";
import type { ArenaBlock, OwnerBooking } from "@arena/mocks";
import type { LaneBooking } from "@arena/ui-web";
import { bookingState } from "./data";

export function toLaneBookings(bookings: readonly OwnerBooking[], blocks: readonly ArenaBlock[], now: number, column: (b: OwnerBooking) => string = (b) => b.arena.id, label: (b: OwnerBooking) => string = (b) => b.player.name): LaneBooking[] {
  const out: LaneBooking[] = [];
  for (const b of bookings) {
    const st = bookingState(b, now);
    if (st === "cancelled") continue;
    out.push({ id: b.id, arenaId: column(b), start: b.start, end: b.end, source: b.source, label: label(b), live: st === "live" });
  }
  for (const k of blocks) out.push({ id: k.id, arenaId: k.arenaId, start: k.start, end: k.end, source: "blocked", label: en.merchant.lanes.blocked[k.reason] });
  return out;
}

/** The hour the lanes start at: an hour before the first block, never before the arenas open. */
export function firstHour(items: readonly LaneBooking[], open = 6, fallback = 14): number {
  if (!items.length) return fallback;
  const h = Math.min(...items.map((b) => new Date(Date.parse(b.start) + 36e5).getUTCHours()));
  return Math.max(open, h - 1);
}
