// Sample data for both Kitchen Sinks (web and mobile), from the same fixtures the mock API serves. "Now" is pinned to
// 5:20 pm Lagos so screenshots are repeatable.
import type { Arena, Booking, Slot } from "@arena/api";
import { ARENAS, demoBooking } from "./fixtures";
import { priceBreakdown } from "./rules";

const lagosYmd = (t: number) => new Date(t + 36e5).toISOString().slice(0, 10);
export const at = (ymd: string, hhmm: string) => new Date(`${ymd}T${hhmm}:00+01:00`).toISOString();
export const TODAY = lagosYmd(Date.now());
export const NOW = new Date(at(TODAY, "17:20"));

export const DAYS = Array.from({ length: 14 }, (_, i) => ({ date: lagosYmd(Date.parse(at(TODAY, "12:00")) + i * 864e5), available: i % 5 !== 3 }));

const TAKEN = new Set([9, 10, 13, 18, 21]);
export function slotsFor(date: string, duration: number, arena: Arena = ARENAS[0]!): Slot[] {
  const out: Slot[] = [];
  for (let h = 6; h + duration / 60 <= 23; h++) {
    const start = at(date, `${String(h).padStart(2, "0")}:00`);
    const end = new Date(Date.parse(start) + duration * 60_000).toISOString();
    const state: Slot["state"] = date === TODAY && h < 17 ? "past" : date === TODAY && h === 17 ? "live" : TAKEN.has(h) ? "taken" : "free";
    out.push({ arenaId: arena.id, start, end, state, price: { amount: arena.priceWeekday.amount * (duration / 60), currency: "NGN" } });
  }
  return out;
}

const pick = (f: (a: Arena) => boolean) => ARENAS.find(f) ?? ARENAS[0]!;
export const A = {
  live: ARENAS[0]!,
  available: pick((a) => a.status === "available" && !!a.photo && a.sport === "football5"),
  hoops: pick((a) => a.sport === "basketball" && !!a.photo),
  padel: pick((a) => a.sport === "padel"),
  noPhoto: pick((a) => !a.photo),
  full: pick((a) => a.status === "full"),
  closed: pick((a) => a.status === "closed"),
  ask: pick((a) => a.status === "ask"),
};

export const PRICE = priceBreakdown(A.live.priceWeekday.amount, { online: true });

/** Tonight at Legends Court in every ticket state. */
export const TONIGHT: Booking = { ...demoBooking(A.live, { start: at(TODAY, "19:00"), end: at(TODAY, "20:00") }), code: "ARN-7Q2K" };
export const BOOKINGS: Booking[] = [
  { ...TONIGHT, code: "ARN-7Q2K" },
  { ...demoBooking(A.hoops, { start: at(DAYS[1]!.date, "18:00"), end: at(DAYS[1]!.date, "19:30") }), code: "ARN-4M8P" },
  { ...demoBooking(A.padel, { start: at(DAYS[3]!.date, "08:00"), end: at(DAYS[3]!.date, "09:00") }), code: "ARN-2X9D", status: "cancelled" },
];
