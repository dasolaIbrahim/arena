// Owner web dashboard fixtures (Phase 8, W01–W16). Builds on fixtures.merchant (OWNER, OWNER_ARENAS, OWNER_BOOKINGS,
// earnings) and adds what only the laptop dashboard shows: the rest of the week's bookings, availability, the policy log,
// reviews, payouts, blocked players, analytics, tournaments as the organiser sees them, settings. The ApiClient has no owner
// endpoints yet: the web app reads these through apps/web/app/(merchant)/m/_data.ts, whose TODO(api) comment lists the
// endpoints the backend must add. Dates hang off the showcase TODAY so screenshots are stable.
import type { Arena, BookingSource, BookingStatus, Money } from "@arena/api";
import { arenaSummary } from "./fixtures";
import { OWNER_ARENAS, OWNER_BOOKINGS, earnings, isReleased, payoutOf, type OwnerBooking } from "./fixtures.merchant";
import { TOURNAMENTS, type Tournament } from "./fixtures.tournaments";
import { FEED_POSTS, type FeedPostFixture } from "./fixtures.feed";
import { priceBreakdown } from "./rules";
import { TODAY, at } from "./showcase";

const kobo = (naira: number): Money => ({ amount: Math.round(naira * 100), currency: "NGN" });
const shift = (iso: string, minutes: number) => new Date(Date.parse(iso) + minutes * 60_000).toISOString();
const noon = (ymd: string) => Date.parse(`${ymd}T12:00:00+01:00`);

/** TODAY plus n days, as "YYYY-MM-DD" on the Lagos clock. */
export const dayFrom = (n: number) => new Date(noon(TODAY) + n * 864e5).toISOString().slice(0, 10);
/** 0 = Sunday … 6 = Saturday, on the Lagos clock. */
export const weekdayOf = (ymd: string) => new Date(noon(ymd)).getUTCDay();
/** Monday to Sunday of the week that holds `ymd`. */
export function weekOf(ymd: string): string[] {
  const wd = weekdayOf(ymd);
  const toMonday = wd === 0 ? -6 : 1 - wd;
  return Array.from({ length: 7 }, (_, i) => new Date(noon(ymd) + (toMonday + i) * 864e5).toISOString().slice(0, 10));
}

const [A, B, C] = OWNER_ARENAS as [Arena, Arena, Arena];

// ── Bookings on any day. TODAY is the phone builder's OWNER_BOOKINGS; other days follow a weekly pattern, thinned so a week
// reads as a real week and not a wall.
const NAMES = ["Chidi Okafor", "Emeka Obi", "Kunle Ojo", "Bisi Lawal", "Ngozi Eze", "Funke Ade", "Dayo Ola", "Yemi Adewale", "Ada Nwosu", "Tunde Alabi", "Ifeanyi Uche", "Halima Bello", "Femi Oladipo", "Rotimi Ajayi", "Blessing Okon", "Seun Bakare", "Kemi Balogun", "Uche Nnamdi", "Lekki FC", "Yaba Ballers", "Surulere Stars", "Office Ballers"];
type Pattern = [hhmm: string, hours: number, source: BookingSource];
const WEEKDAY: Pattern[][] = [
  [["17:00", 1, "online"], ["18:00", 1, "online"], ["19:00", 1, "online"], ["20:00", 1, "offline"], ["21:00", 1, "online"]],
  [["16:00", 1, "walk_in"], ["18:00", 2, "online"], ["20:00", 1, "payment_link"]],
  [["17:00", 1, "online"], ["19:00", 1, "online"], ["21:00", 1, "online"]],
];
const WEEKEND: Pattern[][] = [
  [["08:00", 1, "online"], ["09:00", 1, "online"], ["10:00", 2, "offline"], ["16:00", 1, "online"], ["17:00", 1, "online"], ["18:00", 1, "online"], ["19:00", 1, "payment_link"], ["20:00", 1, "online"]],
  [["07:00", 1, "online"], ["09:00", 1, "walk_in"], ["11:00", 1, "online"], ["17:00", 2, "online"], ["19:00", 1, "online"]],
  [["08:00", 2, "online"], ["16:00", 1, "online"], ["18:00", 1, "online"], ["19:00", 1, "online"], ["20:00", 1, "offline"]],
];

function webBooking(arena: Arena, date: string, hhmm: string, hours: number, source: BookingSource, name: string, seed: number, status: BookingStatus): OwnerBooking {
  const start = at(date, hhmm);
  const end = shift(start, hours * 60);
  // Everything but a walk-in is paid on Paystack (a phone booking through a payment link); a walk-in never touches ARENA.
  const online = source !== "walk_in";
  const weekend = [0, 6].includes(weekdayOf(date));
  const rate = (weekend ? arena.priceWeekend : arena.priceWeekday).amount;
  const played = status === "completed" || status === "live";
  return {
    id: `wb_${date}_${arena.id}_${hhmm.replace(":", "")}`,
    code: `ARN-${(Date.parse(start) % 1e6).toString(36).toUpperCase().slice(-4)}`,
    arena: arenaSummary(arena),
    start,
    end,
    status,
    source,
    paid: online || played,
    price: priceBreakdown(rate * hours, { online }),
    policy: arena.cancellationPreset,
    players: 10,
    checkIn: { opensAt: shift(start, -15), closesAt: shift(start, 15), checkedInAt: played ? shift(start, -3) : undefined },
    player: { id: `pl_w${seed}`, name },
    bookedFor: { kind: "me" },
    playerPhone: `+23480${String(10_000_000 + ((seed * 7919) % 90_000_000)).slice(0, 8)}`,
    playerStrikes: 0,
    timeline: [{ at: shift(start, -26 * 60), kind: source === "online" ? "booked_online" : source === "offline" ? "booked_phone" : source === "walk_in" ? "walk_in" : "link_sent" }],
  };
}

/** The owner's bookings on one day ("YYYY-MM-DD"). */
export function bookingsOn(date: string): OwnerBooking[] {
  if (date === TODAY) return OWNER_BOOKINGS;
  const wd = weekdayOf(date);
  const weekend = wd === 0 || wd === 6;
  const past = date < TODAY;
  const dayN = Math.round(noon(date) / 864e5);
  const out: OwnerBooking[] = [];
  [A, B, C].forEach((arena, ai) => {
    (weekend ? WEEKEND : WEEKDAY)[ai]!.forEach((p, i) => {
      if ((dayN + ai + i) % 5 === 0) return;
      const name = NAMES[(dayN + i * 7 + ai * 3) % NAMES.length]!;
      const status: BookingStatus = past ? ((dayN + i + ai) % 11 === 0 ? "no_show" : "completed") : "confirmed";
      out.push(webBooking(arena, date, p[0], p[1], p[2], name, dayN * 10 + ai * 100 + i, status));
    });
  });
  return out;
}

// ── Availability (W05): weekly open hours per arena, blocked time inside them, one-off overrides, blackout dates.
export type HoursKind = "open" | "blocked";
export interface WeeklyHours { id: string; day: number; start: number; end: number; kind: HoursKind; label?: string }
export interface HoursOverride { id: string; date: string; start: number; end: number; kind: "closed" | "open"; note: string }
export interface ArenaAvailability { arenaId: string; weekly: WeeklyHours[]; overrides: HoursOverride[]; blackout: string[] }

export const AVAILABILITY: ArenaAvailability[] = OWNER_ARENAS.map((a, i) => ({
  arenaId: a.id,
  weekly: [
    ...[0, 1, 2, 3, 4, 5, 6].map((day) => ({ id: `${a.id}_open_${day}`, day, start: (i === 2 ? 7 : 6) * 60, end: (i === 2 ? 22 : 23) * 60, kind: "open" as const })),
    ...(i === 2 ? [{ id: `${a.id}_blk_wed`, day: 3, start: 13 * 60, end: 15 * 60, kind: "blocked" as const, label: "Maintenance" }] : []),
    ...(i === 0 ? [{ id: `${a.id}_blk_sun`, day: 0, start: 6 * 60, end: 9 * 60, kind: "blocked" as const, label: "Academy" }] : []),
  ],
  overrides: i === 1 ? [{ id: `${a.id}_ov_1`, date: dayFrom(2), start: 9 * 60, end: 12 * 60, kind: "closed" as const, note: "Private event" }] : [],
  blackout: ["2026-12-25", "2027-01-01"],
}));

// ── Policies (W06): who changed what, when.
export interface PolicyChange { id: string; at: string; by: string; field: "cancellation"; from: string; to: string }
export const POLICY_LOG: PolicyChange[] = [
  { id: "pc_1", at: at(dayFrom(-41), "10:12"), by: "Seyi", field: "cancellation", from: "flexible", to: "moderate" },
  { id: "pc_2", at: at(dayFrom(-120), "18:40"), by: "Seyi", field: "cancellation", from: "strict", to: "flexible" },
];

// ── Reviews (W10)
export type ReviewTag = "lighting" | "parking" | "turf" | "staff" | "changing_rooms" | "price" | "booking";
export interface OwnerReview {
  id: string;
  arenaId: string;
  player: { name: string; avatarUrl?: string };
  rating: 1 | 2 | 3 | 4 | 5;
  text: string;
  at: string;
  photo?: { url: string; alt: string };
  reply?: { text: string; at: string };
  tags: ReviewTag[];
}
export const OWNER_REVIEWS: OwnerReview[] = [
  { id: "rv_1", arenaId: A.id, player: { name: "Ifeanyi Uche" }, rating: 5, text: "Best lighting in Surulere. Turf is fresh, check-in took two seconds.", at: at(TODAY, "13:05"), tags: ["lighting", "turf", "booking"] },
  { id: "rv_2", arenaId: B.id, player: { name: "Halima Bello" }, rating: 4, text: "Good game, parking fills up by 7 pm though. Come early.", at: at(dayFrom(-1), "21:30"), tags: ["parking"], photo: { url: "/tiles/night-stride.jpg", alt: "A player in full stride on a floodlit pitch" } },
  { id: "rv_3", arenaId: C.id, player: { name: "Femi Oladipo" }, rating: 3, text: "Pitch C's far-side lights flicker after 9. Staff were kind about it.", at: at(dayFrom(-2), "22:10"), tags: ["lighting", "staff"] },
  { id: "rv_4", arenaId: A.id, player: { name: "Rotimi Ajayi" }, rating: 5, text: "Smooth. Booked at lunch, played at 8. Lights on point.", at: at(dayFrom(-3), "21:15"), tags: ["lighting", "booking"], reply: { text: "Thanks Rotimi. Same time next week?", at: at(dayFrom(-3), "22:00") } },
  { id: "rv_5", arenaId: B.id, player: { name: "Kemi Balogun" }, rating: 4, text: "Changing rooms could use a mirror. Turf and lights are great.", at: at(dayFrom(-5), "19:40"), tags: ["changing_rooms", "lighting", "turf"], reply: { text: "Mirror's going in this week. Thank you.", at: at(dayFrom(-4), "09:10") } },
  { id: "rv_6", arenaId: C.id, player: { name: "Uche Nnamdi" }, rating: 2, text: "₦11,000 is steep for a Tuesday. Fine pitch though.", at: at(dayFrom(-7), "20:05"), tags: ["price"] },
  { id: "rv_7", arenaId: A.id, player: { name: "Blessing Okon" }, rating: 5, text: "Refund came back the same day when I cancelled. Respect.", at: at(dayFrom(-9), "11:20"), tags: ["booking"], reply: { text: "That's how it should be. See you soon.", at: at(dayFrom(-9), "12:00") } },
  { id: "rv_8", arenaId: B.id, player: { name: "Seun Bakare" }, rating: 4, text: "Walked in at 5, played at 5. Parking was easy that early.", at: at(dayFrom(-12), "18:30"), tags: ["parking", "booking"], photo: { url: "/tiles/day-touch.jpg", alt: "A player controlling the ball on an artificial pitch" } },
  { id: "rv_9", arenaId: A.id, player: { name: "Ngozi Eze" }, rating: 5, text: "Our team's home now. Lights, turf, staff: all of it.", at: at(dayFrom(-16), "21:50"), tags: ["lighting", "turf", "staff"], reply: { text: "Welcome home.", at: at(dayFrom(-16), "22:30") } },
];

// ── Payouts (W15). Every payment goes to ARENA first and is held in escrow; a booking's money is released when its game
// ends, and every day ARENA pays each owner what was released the day before, by Paystack Transfer (owner, 23 Dec 2026,
// 02:13: "Payout should happen everyday.. holding the money in escrow"). A payout dated D covers the games played on D − 1.
// Refunds come out of the held payments, so no payout ever takes money back. Every payout sums its lines.
export type PayoutStatus = "paid" | "scheduled";
export type PayoutLineKind = "bookings" | "commission" | "paystack" | "refunds";
export interface PayoutLine { kind: PayoutLineKind; count?: number; amount: Money }
export interface Payout { id: string; at: string; amount: Money; status: PayoutStatus; reference: string; lines: PayoutLine[] }

const payout = (id: string, day: number, status: PayoutStatus, lines: PayoutLine[]): Payout => ({
  id,
  at: at(dayFrom(day), "09:00"),
  amount: kobo(lines.reduce((t, l) => t + l.amount.amount, 0) / 100),
  status,
  reference: `PAY-${String(240_000 + (day + 40) * 13 + id.length).slice(-6)}`,
  lines,
});
/** A past day's payout from its takings: the slots, ARENA's fee (5 %), Paystack's fees (1.5 %), and any refunds taken out of the held payments. */
const daily = (day: number, count: number, gross: number, refunds?: { count: number; naira: number }): Payout =>
  payout(`po_${1 - day}`, day, "paid", [
    { kind: "bookings", count, amount: kobo(gross) },
    { kind: "commission", amount: kobo(-gross * 0.05) },
    { kind: "paystack", amount: kobo(-Math.round(gross * 0.015)) },
    ...(refunds ? [{ kind: "refunds" as const, count: refunds.count, amount: kobo(-refunds.naira) }] : []),
  ]);
// Today's released games go out tomorrow: the same sum the phone shows as Next payout.
const released = payoutOf(OWNER_BOOKINGS.filter(isReleased));
const tomorrow = payout("po_0", 1, "scheduled", [
  { kind: "bookings", count: released.count, amount: released.gross },
  { kind: "commission", amount: kobo(-released.commission.amount / 100) },
  { kind: "paystack", amount: kobo(-released.paystack.amount / 100) },
]);
// Newest first: tomorrow's, then the last 14 days. The gross of the payout on day d is what was played on d − 1.
export const PAYOUTS: Payout[] = [
  tomorrow,
  daily(0, 9, 112_500),
  daily(-1, 6, 67_000, { count: 1, naira: 12_500 }),
  daily(-2, 12, 143_500),
  daily(-3, 8, 98_000),
  daily(-4, 10, 121_500),
  daily(-5, 7, 86_000),
  daily(-6, 9, 104_000),
  daily(-7, 11, 131_500),
  daily(-8, 8, 92_500, { count: 2, naira: 23_500 }),
  daily(-9, 10, 118_000),
  daily(-10, 7, 77_500),
  daily(-11, 12, 149_000),
  daily(-12, 9, 101_500),
  daily(-13, 10, 126_000),
];
const paidNet = PAYOUTS.filter((p) => p.status === "paid").reduce((t, p) => t + p.amount.amount, 0);
export const BALANCE = {
  /** Paid by players and held by ARENA until their games are played. */
  held: earnings().held,
  /** Released today, lands tomorrow. */
  nextPayout: tomorrow.amount,
  nextPayoutAt: tomorrow.at,
  /** The 14 days listed, plus 1 to 9 Dec (not listed). */
  paidThisMonth: kobo(Math.round(paidNet / 100) + 905_000),
  method: { bank: "GTBank", last4: "4417", holder: "Legends Court Sports Ltd" },
};

// ── Blocked players (W12)
export interface BlockedPlayer { id: string; name: string; phone: string; reason: string; at: string; by: string }
export const BLOCKED_PLAYERS: BlockedPlayer[] = [
  { id: "bp_1", name: "Victor Agu", phone: "+2348033334444", reason: "Abuse towards staff at the gate", at: at(dayFrom(-18), "20:45"), by: "Seyi" },
  { id: "bp_2", name: "Sammy Idowu", phone: "+2348055556666", reason: "Fight on Pitch B, 2 November", at: at(dayFrom(-47), "21:30"), by: "Kemi" },
  { id: "bp_3", name: "Gbenga Oke", phone: "+2348077778888", reason: "Three no-shows in a month", at: at(dayFrom(-63), "10:15"), by: "Seyi" },
];

// ── Analytics (W14)
export interface Analytics {
  /** Share of open hours booked for one arena, weekday (0 Sun … 6 Sat) and hour, 0 to 1. */
  fill: (arenaId: string, weekday: number, hourOfDay: number) => number;
  /** Daily revenue, oldest first (90 days ending today). */
  revenue: Array<{ date: string; amount: Money }>;
  noShow: { rate: number; count: number; weekly: number[] };
  sources: Record<BookingSource, number>;
  topPlayers: Array<{ name: string; games: number; spent: Money }>;
}
function fill(arenaId: string, weekday: number, hourOfDay: number): number {
  const ai = Math.max(0, OWNER_ARENAS.findIndex((a) => a.id === arenaId));
  const weekend = weekday === 0 || weekday === 6;
  let v: number;
  if (hourOfDay >= 17 && hourOfDay <= 21) v = 0.78 + 0.05 * ((hourOfDay + ai) % 3);
  else if (hourOfDay >= 15) v = hourOfDay === 22 ? 0.22 : 0.46;
  else if (weekend && hourOfDay >= 8 && hourOfDay <= 12) v = 0.62;
  else if (hourOfDay >= 6 && hourOfDay <= 14) v = weekend ? 0.3 : 0.12;
  else v = 0.1;
  v -= ai * 0.06;
  if (weekday === 1) v -= 0.1;
  if (weekday === 5) v += 0.08;
  return Math.max(0, Math.min(1, Math.round(v * 100) / 100));
}
export const ANALYTICS: Analytics = {
  fill,
  revenue: Array.from({ length: 90 }, (_, i) => {
    const date = dayFrom(i - 89);
    const wd = weekdayOf(date);
    const weekend = wd === 0 || wd === 6;
    const n = Math.round(noon(date) / 864e5);
    const base = weekend ? 168_000 : wd === 1 ? 74_000 : 102_000;
    return { date, amount: kobo(base + ((n * 37) % 23) * 1_750 - ((n * 11) % 7) * 2_000) };
  }),
  noShow: { rate: 0.04, count: 6, weekly: [5, 4, 6, 3, 4, 5, 3, 4, 2, 3, 4, 3] },
  sources: { online: 124, payment_link: 18, offline: 36, walk_in: 24 },
  topPlayers: [
    { name: "Surulere Stars", games: 14, spent: kobo(175_000) },
    { name: "Emeka Obi", games: 11, spent: kobo(137_500) },
    { name: "Bisi Lawal", games: 9, spent: kobo(112_500) },
    { name: "Office Ballers", games: 8, spent: kobo(100_000) },
    { name: "Ngozi Eze", games: 7, spent: kobo(77_000) },
  ],
};

// ── Tournaments as the organiser sees them (W08, W09)
// Every owner publishes at once, so nothing waits for ARENA (owner, 22 Dec 2026, 13:33).
export type OwnerTournamentStatus = "draft" | "published" | "live" | "finished" | "cancelled";
export interface OwnerTeam { id: string; name: string; captain: string; phone: string; paid: boolean; approved: boolean }
export interface Announcement { id: string; at: string; text: string }
export interface OwnerTournament extends Tournament {
  ownerStatus: OwnerTournamentStatus;
  teamsDetail: OwnerTeam[];
  announcements: Announcement[];
  /** Teams registered, per day since registration opened. */
  registrations: number[];
}
const surulere5s = TOURNAMENTS.find((t) => t.id === "t_1")!;
export const OWNER_TOURNAMENTS: OwnerTournament[] = [
  {
    ...surulere5s,
    ownerStatus: "published",
    teamsDetail: surulere5s.teams.map((t, i) => ({ id: `tm_${i + 1}`, name: t.name, captain: t.captain, phone: `+23480${String(21_000_000 + i * 1_234_567).slice(0, 8)}`, paid: i < 8, approved: i < 9 })),
    announcements: [{ id: "an_1", at: at(dayFrom(-1), "18:02"), text: "Kick-off is 9 am sharp. Bring both kits." }],
    registrations: [1, 2, 2, 3, 5, 6, 8, 9, 10, 10],
  },
  {
    ...surulere5s,
    id: "t_draft_1",
    name: "Legends Night League",
    start: at(dayFrom(21), "18:00"),
    end: at(dayFrom(49), "21:00"),
    feeKobo: 4_000_000,
    prizeKobo: 20_000_000,
    format: "league",
    teamsTotal: 8,
    teamsTaken: 0,
    status: "open",
    rules: [],
    teams: [],
    rounds: undefined,
    standings: undefined,
    ownerStatus: "draft",
    teamsDetail: [],
    announcements: [],
    registrations: [],
  },
];

// ── Live Feed at the owner's arenas (W11)
export interface OwnerFeedPost extends FeedPostFixture { highlighted?: boolean; reported?: boolean }
const ownerArenaIds = new Set(OWNER_ARENAS.map((a) => a.id));
const basePost = FEED_POSTS[0]!;
export const OWNER_FEED: OwnerFeedPost[] = [
  ...FEED_POSTS.filter((p) => ownerArenaIds.has(p.arenaId)).map((p, i) => ({ ...p, highlighted: i === 0 })),
  { ...basePost, id: "post_lc_1", user: { name: "Bisi Lawal" }, arenaId: B.id, at: at(dayFrom(-1), "20:50"), following: false, likes: 19, caption: "Pitch B under the lights. 4-3, we took it.", media: { kind: "photo", url: "/tiles/night-stride.jpg", alt: "A player in full stride on a floodlit pitch", bytes: 240_000 } },
  { ...basePost, id: "post_lc_2", user: { name: "Dayo Ola" }, arenaId: C.id, at: at(dayFrom(-3), "19:30"), following: false, likes: 33, caption: "Sunday 5s at Legends. Same time next week.", media: { kind: "photo", url: "/tiles/day-touch.jpg", alt: "A player controlling the ball on an artificial pitch", bytes: 210_000 } },
  { ...basePost, id: "post_lc_3", user: { name: "Emeka Obi" }, arenaId: A.id, at: at(dayFrom(-4), "21:05"), following: false, likes: 27, caption: "Pitch A, 8 pm, lights on. That's the evening.", media: { kind: "photo", url: "/tiles/night-run.jpg", alt: "A player running across a floodlit pitch at night", bytes: 230_000 } },
];

// ── Verified badge (W13): a paid badge, two months from renewal.
export const BADGE = { price: kobo(25_000), since: at(dayFrom(-300), "12:00"), validTill: at(dayFrom(65), "12:00"), autoRenew: true };

// ── Settings & support (W16)
export type ContactRole = "owner" | "manager" | "pitch";
export interface Contact { id: string; role: ContactRole; name: string; phone: string; email?: string }
export interface SupportMessage { id: string; from: "you" | "admin"; at: string; text: string }
export const SETTINGS = {
  business: { name: "Legends Court", legalName: "Legends Court Sports Ltd", rcNumber: "RC 1842207", address: "14 Adeniran Ogunsanya Street, Surulere, Lagos" },
  contacts: [
    { id: "ct_1", role: "owner", name: "Seyi Bakare", phone: "+2348012345678", email: "seyi@legendscourt.ng" },
    { id: "ct_2", role: "manager", name: "Kemi Balogun", phone: "+2348098765432", email: "kemi@legendscourt.ng" },
    { id: "ct_3", role: "pitch", name: "Musa Ibrahim", phone: "+2348076543210" },
  ] as Contact[],
  security: {
    phone: "+2348012345678",
    devices: [
      { id: "dv_1", name: "MacBook Pro · Chrome", lastSeen: at(TODAY, "17:18"), current: true },
      { id: "dv_2", name: "iPhone · ARENA app", lastSeen: at(dayFrom(-1), "21:02"), current: false },
    ],
  },
  csv: {
    columns: ["arena", "date", "start", "hours", "player", "phone", "source", "paid"],
    ok: 22,
    errors: [
      { row: 4, line: "Start must be a time like 18:00" },
      { row: 9, line: "Pitch D isn't one of your arenas" },
    ],
  },
  marketing: { audience: 312, lastSentAt: at(dayFrom(-12), "10:00") },
  support: [
    { id: "sp_1", from: "you", at: at(dayFrom(-1), "09:40"), text: "Our payout from the 12th hasn't landed yet." },
    { id: "sp_2", from: "admin", at: at(dayFrom(-1), "10:05"), text: "Checked with Paystack: it settles today before 6 pm. Sorry for the wait." },
    { id: "sp_3", from: "you", at: at(dayFrom(-1), "18:20"), text: "Landed. Thanks." },
  ] as SupportMessage[],
};
