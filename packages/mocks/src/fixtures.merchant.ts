// Owner-side fixtures for merchant mode (M01–M10). The ApiClient has no owner endpoints yet, so the phone app reads these
// through apps/mobile/src/features/merchant/data.ts (its top comment lists the endpoints the backend must add). Legends
// Court (owner_1, Surulere) runs Pitch A, B and C; the day is the showcase TODAY so screenshots are stable.
import type { Booking, BookingSource, BookingStatus, Money } from "@arena/api";
import { ARENAS, ME, arenaSummary } from "./fixtures";
import { priceBreakdown } from "./rules";
import { TODAY, at } from "./showcase";

export const OWNER = ARENAS[0]!.owner;
/** The arenas this owner runs (docs/14: an owner with three pitches lists three arenas). */
export const OWNER_ARENAS = ARENAS.filter((a) => a.owner.id === OWNER.id);

export type TimelineKind =
  | "booked_online" | "booked_phone" | "walk_in" | "link_sent" | "link_paid" | "paid"
  | "checkin_opens" | "checked_in" | "arrival_confirmed" | "released" | "cancelled" | "completed";
export interface TimelineEvent { at: string; kind: TimelineKind }

/** A booking as the owner sees it: the player's phone and standing, a note, and what happened when. */
export interface OwnerBooking extends Booking {
  playerPhone: string;
  playerStrikes: 0 | 1 | 2;
  note?: string;
  timeline: TimelineEvent[];
  /** Set by the client while offline: the write is queued and will sync. */
  queued?: boolean;
}

export type BlockReason = "maintenance" | "private" | "closed";
/** Time the owner has blocked out on an arena (no bookings). */
export interface ArenaBlock { id: string; arenaId: string; start: string; end: string; reason: BlockReason }

const kobo = (naira: number): Money => ({ amount: Math.round(naira * 100), currency: "NGN" });
const shift = (iso: string, minutes: number) => new Date(Date.parse(iso) + minutes * 60_000).toISOString();

interface Who { name: string; phone: string; strikes?: 0 | 1 | 2 }
interface Opts { source?: BookingSource; paid?: boolean; status?: BookingStatus; checkedIn?: boolean; note?: string; code?: string; players?: number }

let seq = 0;
function book(arena: (typeof OWNER_ARENAS)[number], date: string, hhmm: string, hours: number, who: Who, o: Opts = {}): OwnerBooking {
  seq += 1;
  const start = at(date, hhmm);
  const end = shift(start, hours * 60);
  const source = o.source ?? "online";
  // Every booking on ARENA is paid on Paystack: in the app, or through a payment link for a phone booking. A phone booking
  // waits unpaid until its link is paid; a walk-in is the owner's own record and never touches ARENA.
  const online = source !== "walk_in";
  const paid = o.paid ?? (source === "online" || source === "payment_link");
  const status = o.status ?? "confirmed";
  const timeline: TimelineEvent[] = [];
  const bookedAt = shift(start, source === "walk_in" ? 0 : -(6 + seq) * 60);
  timeline.push({ at: bookedAt, kind: source === "online" ? "booked_online" : source === "offline" ? "booked_phone" : source === "walk_in" ? "walk_in" : "link_sent" });
  if (source === "payment_link" && paid) timeline.push({ at: shift(bookedAt, 25), kind: "link_paid" });
  else if (paid && online) timeline.push({ at: shift(bookedAt, 1), kind: "paid" });
  if (source !== "walk_in") timeline.push({ at: shift(start, -15), kind: "checkin_opens" });
  if (o.checkedIn) timeline.push({ at: shift(start, -4), kind: "checked_in" });
  if (status === "completed") timeline.push({ at: end, kind: "completed" });
  if (status === "cancelled") timeline.push({ at: shift(start, -90), kind: "cancelled" });
  return {
    id: `ob_${String(seq).padStart(2, "0")}`,
    // Four characters, different for every pitch and hour (a plain ms modulus gave "ARN-0" on some whole hours).
    code: o.code ?? `ARN-${(Math.floor(Date.parse(start) / 60_000) * 3 + arena.id.charCodeAt(arena.id.length - 1)).toString(36).toUpperCase().slice(-4).padStart(4, "0")}`,
    arena: arenaSummary(arena),
    start,
    end,
    status,
    source,
    paid,
    price: priceBreakdown(arena.priceWeekday.amount * hours, { online }),
    policy: arena.cancellationPreset,
    players: o.players ?? 10,
    checkIn: { opensAt: shift(start, -15), closesAt: shift(start, 15), checkedInAt: o.checkedIn ? shift(start, -4) : undefined },
    player: { id: `pl_${seq}`, name: who.name, avatarUrl: who.name === ME.name ? ME.avatarUrl : undefined },
    bookedFor: { kind: "me" },
    playerPhone: who.phone,
    playerStrikes: who.strikes ?? 0,
    note: o.note,
    timeline,
  };
}

const [A, B, C] = OWNER_ARENAS as [typeof ARENAS[number], typeof ARENAS[number], typeof ARENAS[number]];

/**
 * Today at Legends Court, around the showcase clock (5:20 pm): Pitch A has a walk-in on now; Pitch B's 5 pm hasn't
 * checked in (late, release?); Pitch C's 5 pm is on. The rest of the evening is booked ahead.
 */
export const OWNER_BOOKINGS: OwnerBooking[] = [
  book(A, TODAY, "15:00", 1, { name: "Chidi Okafor", phone: "+2348023456701" }, { status: "completed", checkedIn: true }),
  book(A, TODAY, "17:00", 1, { name: "Seun Bakare", phone: "+2348034567702" }, { source: "walk_in", status: "live", paid: true, checkedIn: true }),
  book(A, TODAY, "18:00", 1, { name: "Emeka Obi", phone: "+2348045678703" }),
  book(A, TODAY, "19:00", 1, { name: ME.name, phone: ME.phone }, { code: "ARN-7Q2K", players: 4 }),
  book(A, TODAY, "21:00", 1, { name: "Yemi Adewale", phone: "+2348056789704" }, { source: "offline", note: "Wants the lights on early" }),
  book(B, TODAY, "15:00", 1, { name: "Kunle Ojo", phone: "+2348067890705" }, { status: "completed", checkedIn: true }),
  book(B, TODAY, "17:00", 1, { name: "Tunde Alabi", phone: "+2348078901706", strikes: 1 }),
  book(B, TODAY, "19:00", 2, { name: "Bisi Lawal", phone: "+2348089012707" }, { source: "offline" }),
  book(C, TODAY, "14:00", 1, { name: "Ngozi Eze", phone: "+2348090123708" }, { status: "completed", checkedIn: true }),
  book(C, TODAY, "17:00", 1, { name: "Ada Nwosu", phone: "+2348101234709" }, { status: "live", checkedIn: true }),
  book(C, TODAY, "19:00", 1, { name: "Funke Ade", phone: "+2348112345710" }, { source: "payment_link" }),
  book(C, TODAY, "20:00", 1, { name: "Dayo Ola", phone: "+2348123456711" }),
];

export const OWNER_BLOCKS: ArenaBlock[] = [{ id: "blk_1", arenaId: C.id, start: at(TODAY, "15:00"), end: at(TODAY, "16:00"), reason: "maintenance" }];

// ── Earnings
// Every payment goes to ARENA first and is held in escrow; a booking's money is released when its game ends, and ARENA pays
// each owner what was released the day before, every day (owner, 23 Dec 2026, 02:13: "Payout should happen everyday..
// holding the money in escrow"). `held` is paid and not yet played; `paid` is played, so released.
export type TransactionStatus = "paid" | "held" | "pending" | "cash" | "refunded";
export interface Transaction { id: string; bookingId?: string; at: string; arenaName: string; player: string; source: BookingSource; gross: Money; commission: Money; net: Money; status: TransactionStatus }
export interface Earnings {
  today: Money;
  week: Money;
  /** Paid and held by ARENA until the game is played. */
  held: Money;
  /** Released today, paid out tomorrow. */
  nextPayout: Money;
  paidOut: Money;
  /** Seven days ending today, gross takings per day. */
  days: Array<{ date: string; amount: Money }>;
  transactions: Transaction[];
}

const dayBefore = (n: number) => new Date(Date.parse(at(TODAY, "12:00")) - n * 864e5).toISOString().slice(0, 10);
const sum = (ms: Money[]): Money => kobo(ms.reduce((t, m) => t + m.amount, 0) / 100);

function tx(b: OwnerBooking): Transaction {
  const online = b.source !== "walk_in";
  return {
    id: `tx_${b.id}`,
    bookingId: b.id,
    at: b.start,
    arenaName: b.arena.name,
    player: b.player.name,
    source: b.source,
    gross: b.price.slot,
    commission: b.price.commission ?? kobo(0),
    net: b.price.ownerNet ?? b.price.slot,
    status: b.status === "cancelled" ? "refunded" : !b.paid ? "pending" : !online ? "cash" : b.status === "completed" ? "paid" : "held",
  };
}

/** Paid through ARENA (never a walk-in), so ARENA holds it. */
const escrowed = (b: OwnerBooking) => b.source !== "walk_in" && b.paid && b.status !== "cancelled" && b.status !== "held" && b.status !== "released";
/** The game was played, so the money is released and goes out in tomorrow's payout. */
export const isReleased = (b: OwnerBooking) => escrowed(b) && b.status === "completed";
/** The game isn't over yet: ARENA still holds the money. */
export const isHeld = (b: OwnerBooking) => escrowed(b) && b.status !== "completed";
/** Paystack's cut of the payments in a payout, about 1.5 %. */
const PAYSTACK_SHARE = 0.015;
/** What one daily payout is made of for these released bookings, in kobo: the slots, ARENA's fee, Paystack's fees, and what the owner gets. */
export function payoutOf(bookings: ReadonlyArray<OwnerBooking>) {
  const count = bookings.length;
  const gross = bookings.reduce((t, b) => t + b.price.slot.amount, 0);
  const commission = bookings.reduce((t, b) => t + (b.price.commission?.amount ?? 0), 0);
  const paystack = Math.round((gross / 100) * PAYSTACK_SHARE) * 100;
  return { count, gross: kobo(gross / 100), commission: kobo(commission / 100), paystack: kobo(paystack / 100), net: kobo((gross - commission - paystack) / 100) };
}
/** Games already paid for on the days after today (the fixtures only carry today's bookings), held until they're played. */
const HELD_AHEAD = kobo(212_400);

/** Yesterday and the day before, for the transactions list. */
const EARLIER: OwnerBooking[] = [
  book(A, dayBefore(1), "18:00", 1, { name: "Ifeanyi Uche", phone: "+2348134567712" }, { status: "completed", checkedIn: true }),
  book(B, dayBefore(1), "19:00", 1, { name: "Halima Bello", phone: "+2348145678713" }, { status: "completed", checkedIn: true, source: "payment_link" }),
  book(C, dayBefore(1), "20:00", 1, { name: "Femi Oladipo", phone: "+2348156789714" }, { status: "completed", checkedIn: true, source: "offline", paid: true }),
  book(A, dayBefore(2), "17:00", 1, { name: "Blessing Okon", phone: "+2348167890715" }, { status: "cancelled" }),
  book(A, dayBefore(2), "20:00", 2, { name: "Rotimi Ajayi", phone: "+2348178901716" }, { status: "completed", checkedIn: true }),
];

const DAY_TAKINGS = [86000, 121500, 98000, 143500, 67000, 112500];
export function earnings(bookings: ReadonlyArray<OwnerBooking> = OWNER_BOOKINGS): Earnings {
  const todayPaid = bookings.filter((b) => b.paid && b.status !== "cancelled").map((b) => b.price.slot);
  const today = sum(todayPaid);
  const days = [...DAY_TAKINGS.map((n, i) => ({ date: dayBefore(6 - i), amount: kobo(n) })), { date: TODAY, amount: today }];
  const week = sum(days.map((d) => d.amount));
  const transactions = [...bookings, ...EARLIER]
    .filter((b) => b.status !== "held" && b.status !== "released")
    .sort((x, y) => y.start.localeCompare(x.start))
    .map(tx);
  const nextPayout = payoutOf(bookings.filter(isReleased)).net;
  const held = kobo((payoutOf(bookings.filter(isHeld)).net.amount + HELD_AHEAD.amount) / 100);
  return { today, week, held, nextPayout, paidOut: kobo(584_250), days, transactions };
}

// ── Notifications (M10). Structured, so the app composes the words from @arena/copy.
export type MerchantNotificationKind = "new_booking" | "cancellation" | "no_show" | "link_paid" | "tournament" | "review" | "verification" | "admin";
export interface MerchantNotification {
  id: string;
  kind: MerchantNotificationKind;
  at: string;
  read: boolean;
  bookingId?: string;
  arenaName?: string;
  player?: string;
  amount?: Money;
  /** "19:00" on the Lagos clock, for the line. */
  time?: string;
  rating?: number;
}

export const OWNER_NOTIFICATIONS: MerchantNotification[] = [
  { id: "mn_1", kind: "no_show", at: at(TODAY, "17:15"), read: false, bookingId: "ob_07", arenaName: B.name, player: "Tunde Alabi", time: at(TODAY, "17:00") },
  { id: "mn_2", kind: "new_booking", at: at(TODAY, "16:48"), read: false, bookingId: "ob_12", arenaName: C.name, player: "Dayo Ola", time: at(TODAY, "20:00") },
  { id: "mn_3", kind: "link_paid", at: at(TODAY, "15:30"), read: false, bookingId: "ob_11", arenaName: C.name, player: "Funke Ade", amount: C.priceWeekday },
  { id: "mn_4", kind: "review", at: at(TODAY, "13:05"), read: true, arenaName: A.name, player: "Ifeanyi Uche", rating: 5 },
  { id: "mn_5", kind: "cancellation", at: at(dayBefore(1), "18:40"), read: true, arenaName: A.name, player: "Blessing Okon", time: at(dayBefore(2), "17:00") },
  { id: "mn_6", kind: "tournament", at: at(dayBefore(1), "11:20"), read: true, arenaName: OWNER.name },
  { id: "mn_7", kind: "verification", at: at(dayBefore(2), "09:00"), read: true },
  { id: "mn_8", kind: "admin", at: at(dayBefore(3), "10:00"), read: true },
];

// ── Verification (M03)
/** Checked on the spot (owner, 22 Dec 2026, 13:33: nothing waits for review), so there is no pending state. */
export type VerificationStatus = "none" | "approved" | "rejected";
export type RejectReason = "id_unclear" | "nin_mismatch";
export interface Verification {
  status: VerificationStatus;
  submittedAt?: string;
  reason?: RejectReason;
  /** The paid badge, when the owner has one. */
  badge?: { since: string; validTill: string };
  badgePrice: Money;
}

export function verification(flags: { unverified?: boolean; rejected?: boolean }): Verification {
  const badgePrice = kobo(25_000);
  if (flags.rejected) return { status: "rejected", submittedAt: at(dayBefore(2), "09:00"), reason: "id_unclear", badgePrice };
  if (flags.unverified) return { status: "none", badgePrice };
  return { status: "approved", submittedAt: at(dayBefore(20), "09:00"), badgePrice };
}

/** The badge a payment buys: a year from today. */
export const badgeFromToday = () => ({ since: at(TODAY, "12:00"), validTill: new Date(Date.parse(at(TODAY, "12:00")) + 365 * 864e5).toISOString() });

// ── Payment links (M08)
export interface PaymentLink { url: string; amount: Money; bookingId: string; status: "sent" | "paid" }
export const paymentLinkFor = (b: Pick<Booking, "id" | "code" | "price">): PaymentLink => ({ url: `arena.ng/p/${b.code.slice(4).toLowerCase()}`, amount: b.price.slot, bookingId: b.id, status: "sent" });

/** The owner's public arena link, for "Share your arena". */
export const arenaLinkFor = (slug: string) => `arena.ng/a/${slug}`;
