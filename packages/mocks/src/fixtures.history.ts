// Bookings the contract covers but the mock client doesn't seed (it seeds only tonight's game): a few more upcoming
// games and the past ones (played, cancelled with a refund, a no-show with a strike, disputes in every outcome).
// TODO(api): bookings.list("upcoming" | "past") and bookings.get(id) return these from the backend; until then the
// adapter apps/mobile/src/features/bookings/data.ts merges them in (and leaves the lists empty for new_user / empty_everything).
import type { Booking } from "@arena/api";
import { ARENAS, demoBooking } from "./fixtures";
import { refundPreview } from "./rules";
import { TODAY, at } from "./showcase";

const arena = (id: string) => ARENAS.find((a) => a.id === id) ?? ARENAS[0]!;
/** The Lagos date `n` days from today ("YYYY-MM-DD"); negative for the past. */
export const lagosDay = (n: number) => new Date(Date.parse(at(TODAY, "12:00")) + n * 864e5 + 36e5).toISOString().slice(0, 10);
const on = (n: number, hhmm: string) => at(lagosDay(n), hhmm);
const plus = (iso: string, mins: number) => new Date(Date.parse(iso) + mins * 60_000).toISOString();
const THIRTY_DAYS = 30 * 24 * 60;

function make(id: string, code: string, arenaId: string, dayOffset: number, from: string, mins: number, o: Partial<Booking> = {}): Booking {
  const start = on(dayOffset, from);
  const b = demoBooking(arena(arenaId), { start, end: plus(start, mins) });
  return { ...b, id, code, ...o };
}
const strike = (b: Booking, count: 1 | 2, dispute?: NonNullable<Booking["strike"]>["dispute"]) => {
  const issuedAt = plus(b.end, 20);
  b.strike = { id: `strike_${b.id}`, bookingId: b.id, issuedAt, expiresAt: plus(issuedAt, THIRTY_DAYS), count, dispute };
  return b;
};

/** Tomorrow's hoops, the team's game on Pitch B, and one next week: with tonight's game they fill Today / This week / Later. */
export const BOOKING_MORE_UPCOMING: readonly Booking[] = [
  make("booking_hoops", "ARN-4M8P", "arena_04", 1, "18:00", 90),
  make("booking_team", "ARN-9TLK", "arena_02", 4, "20:00", 60, { players: 8, bookedFor: { kind: "team", team: { id: "team_1", name: "Surulere Stars", members: 8 } } }),
  make("booking_lekki", "ARN-5RWQ", "arena_08", 9, "19:00", 60),
];

const played = make("booking_played", "ARN-8KD2", "arena_01", -3, "19:00", 60, { status: "completed" });
played.checkIn.checkedInAt = plus(played.start, -8);

const cancelled = make("booking_cancelled", "ARN-3VHN", "arena_02", -6, "18:00", 60, { status: "cancelled" });
const preview = refundPreview({ totalKobo: cancelled.price.total.amount, paid: true, preset: "moderate", hoursBefore: 6, cancelledBy: "player" });
cancelled.refund = { amount: preview.youGetBack, status: "pending", reasonLine: preview.reasonLine };

const noShow = strike(make("booking_noshow", "ARN-6PQA", "arena_05", -10, "18:00", 60, { status: "no_show" }), 1);
const disputed = strike(make("booking_disputed", "ARN-2JXF", "arena_28", -14, "20:00", 60, { status: "disputed" }), 1, { id: "dispute_1", status: "open", reason: "I was there" });
// A dispute that was upheld removes the strike; one that was rejected leaves it standing.
const removed = strike(make("booking_strike_removed", "ARN-7LMC", "arena_30", -20, "17:00", 60, { status: "no_show" }), 1, { id: "dispute_2", status: "upheld", reason: "Venue cancelled" });
const upheld = strike(make("booking_strike_upheld", "ARN-1ZRD", "arena_24", -26, "19:00", 60, { status: "no_show" }), 1, { id: "dispute_3", status: "rejected", reason: "The venue confirmed nobody arrived." });

/** Past games, newest first. */
export const BOOKING_HISTORY: readonly Booking[] = [played, cancelled, noShow, disputed, removed, upheld];

/** Reachable by id only (booking/[id]): a hold mid-checkout and a game that's live right now. */
const held = make("booking_held", "ARN-HOLD", "arena_03", 0, "21:00", 60, { status: "held", paid: false });
const live = make("booking_live", "ARN-LIVE", "arena_28", 0, "17:00", 60, { status: "live" });
live.checkIn.checkedInAt = plus(live.start, -6);

export const BOOKING_BY_ID: ReadonlyMap<string, Booking> = new Map([...BOOKING_MORE_UPCOMING, ...BOOKING_HISTORY, held, live].map((b) => [b.id, b]));
