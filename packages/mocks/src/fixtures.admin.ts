// Admin console fixtures (Phase 9, A01 to A09): the ARENA team's view across every venue. Lagos content only: Legends
// Court (owner_1 in venues.json), and three venues the console sees that the player fixtures don't need yet (Ilupeju
// Arena, Unity Courts, Lekki Padel Club). Money is kobo integers through format.naira; times are ISO instants on the
// showcase day through format.time and format.clock. Read through apps/web/features/admin/data.ts, whose top comment
// names the endpoints the backend adds (HANDOFF.md §3, Admin).
//
// Every decision an admin makes carries who and when (`Decision`), so a queue can say "Removed by Ada · 7:42 pm".
import type { Money, Sport } from "@arena/api";
import { lagosDay } from "./fixtures.history";
import { at } from "./showcase";

const kobo = (naira: number): Money => ({ amount: Math.round(naira * 100), currency: "NGN" });
/** `on(-1, "17:00")`: yesterday at 5 pm Lagos, as an ISO instant. */
const on = (dayOffset: number, hhmm: string) => at(lagosDay(dayOffset), hhmm);
const shift = (iso: string, minutes: number) => new Date(Date.parse(iso) + minutes * 60_000).toISOString();

// ── The team
export type AdminRole = "lead" | "trust" | "finance" | "ops";
export interface AdminUser { id: string; name: string; email: string; role: AdminRole }
export const ADMINS: readonly AdminUser[] = [
  { id: "adm_1", name: "Kemi Balogun", email: "kemi@arena.ng", role: "lead" },
  { id: "adm_2", name: "Ada Okonkwo", email: "ada@arena.ng", role: "trust" },
  { id: "adm_3", name: "Femi Adeyemi", email: "femi@arena.ng", role: "finance" },
];
/** Who the demo signs in as (A01). */
export const ADMIN_ME: AdminUser = ADMINS[0]!;

/** Who decided, when, and why: stamped on every action the console takes. */
export interface Decision { by: string; at: string; reason?: string; note?: string }
const ada = (iso: string, reason?: string, note?: string): Decision => ({ by: "Ada", at: iso, reason, note });
const kemi = (iso: string, reason?: string, note?: string): Decision => ({ by: "Kemi", at: iso, reason, note });
const femi = (iso: string, reason?: string, note?: string): Decision => ({ by: "Femi", at: iso, reason, note });

// ── Venues the console sees
export interface AdminVenue { id: string; name: string; area: string; location: { lat: number; lng: number }; ownerId: string }
export const ADMIN_VENUES = {
  legends: { id: "v_legends", name: "Legends Court", area: "Surulere", location: { lat: 6.4952, lng: 3.3561 }, ownerId: "owner_1" },
  ilupeju: { id: "v_ilupeju", name: "Ilupeju Arena", area: "Ilupeju", location: { lat: 6.5532, lng: 3.3587 }, ownerId: "owner_il" },
  unity: { id: "v_unity", name: "Unity Courts", area: "Yaba", location: { lat: 6.5121, lng: 3.3779 }, ownerId: "owner_un" },
  lekki: { id: "v_lekki", name: "Lekki Padel Club", area: "Lekki Phase 1", location: { lat: 6.4441, lng: 3.4762 }, ownerId: "owner_lp" },
} as const satisfies Record<string, AdminVenue>;
export const ADMIN_VENUE_LIST: readonly AdminVenue[] = Object.values(ADMIN_VENUES);
const V = ADMIN_VENUES;

// ── A05 Moderation
export type FlagReason = "nudity" | "violence" | "hate" | "harassment" | "spam" | "off_topic";
export type ModRisk = "high" | "medium" | "low";
export type ModKind = "post" | "comment" | "review" | "photo";
export type ModOutcome = "approved" | "deleted" | "banned";
export interface ModUser { id: string; name: string; joined: string; posts: number; removed: number; strikes: 0 | 1 | 2 }
export interface ModItem {
  id: string;
  kind: ModKind;
  postedAt: string;
  media?: { url: string; alt: string; video?: boolean };
  text?: string;
  /** What the model saw and how sure it was, 0 to 1 ("Possible nudity · 0.82"). */
  flag: { reason: FlagReason; score: number };
  /** High-risk previews stay covered until the admin clicks. */
  risk: ModRisk;
  /** How many players reported it (0 when only the model flagged it). */
  reports: number;
  venue?: AdminVenue;
  user: ModUser;
  decision?: Decision & { outcome: ModOutcome };
}

const u = (id: string, name: string, joinedDays: number, posts: number, removed: number, strikes: 0 | 1 | 2 = 0): ModUser => ({ id, name, joined: on(-joinedDays, "12:00"), posts, removed, strikes });

export const MODERATION: readonly ModItem[] = [
  { id: "M-2041", kind: "post", postedAt: on(0, "15:48"), media: { url: "/tiles/night-run.jpg", alt: "Players on a floodlit pitch at night" }, text: "Scenes after the 9 pm game. Nobody got hurt", flag: { reason: "violence", score: 0.71 }, risk: "medium", reports: 3, venue: V.legends, user: u("pl_seun", "Seun Bakare", 212, 14, 0) },
  { id: "M-2040", kind: "photo", postedAt: on(0, "15:21"), media: { url: "/tiles/day-touch.jpg", alt: "A profile photo" }, flag: { reason: "nudity", score: 0.82 }, risk: "high", reports: 1, user: u("pl_dare", "Dare Olumide", 9, 2, 1) },
  { id: "M-2039", kind: "comment", postedAt: on(0, "14:55"), text: "Your pitch is a dump and so is everyone who plays there. Watch your back on Friday.", flag: { reason: "harassment", score: 0.88 }, risk: "high", reports: 4, venue: V.ilupeju, user: u("pl_victor", "Victor Agu", 301, 41, 2, 1) },
  { id: "M-2038", kind: "review", postedAt: on(0, "14:02"), text: "Best turf in Lagos. Visit bestpitchdeals dot com for 50% off every booking, code TURF50", flag: { reason: "spam", score: 0.93 }, risk: "low", reports: 0, venue: V.unity, user: u("pl_bola", "Bola Adeniran", 1, 1, 0) },
  { id: "M-2037", kind: "post", postedAt: on(0, "13:30"), media: { url: "/tiles/hoops-night.jpg", alt: "A basketball court at night" }, text: "Yaba boys don't belong on this court", flag: { reason: "hate", score: 0.64 }, risk: "medium", reports: 2, venue: V.unity, user: u("pl_chuka", "Chuka Obi", 88, 23, 0) },
  { id: "M-2036", kind: "post", postedAt: on(0, "12:12"), media: { url: "/tiles/pitch-player.jpg", alt: "A short video from the court", video: true }, text: "New phone, who dis. Selling the old one, good price, DM", flag: { reason: "off_topic", score: 0.58 }, risk: "low", reports: 1, venue: V.lekki, user: u("pl_ifeoma", "Ifeoma Nwosu", 40, 6, 0) },
  { id: "M-2035", kind: "photo", postedAt: on(0, "11:40"), media: { url: "/tiles/night-stride.jpg", alt: "A player in full stride" }, text: "Shirts vs skins, Pitch B", flag: { reason: "nudity", score: 0.41 }, risk: "low", reports: 2, venue: V.legends, user: u("pl_kunle", "Kunle Ojo", 150, 31, 0) },
  { id: "M-2034", kind: "comment", postedAt: on(0, "10:05"), text: "Keep booking the 7 pm slot and you'll see what happens", flag: { reason: "harassment", score: 0.66 }, risk: "medium", reports: 1, venue: V.ilupeju, user: u("pl_tunde", "Tunde Alabi", 120, 9, 0, 1) },
  { id: "M-2033", kind: "post", postedAt: on(-1, "21:15"), media: { url: "/tiles/pitch-lights.jpg", alt: "Floodlights over a pitch" }, text: "Tackle of the night. He's fine", flag: { reason: "violence", score: 0.52 }, risk: "low", reports: 1, venue: V.legends, user: u("pl_ngozi", "Ngozi Eze", 400, 58, 0) },
  // Decided today: the activity line shows who and when.
  { id: "M-2032", kind: "comment", postedAt: on(0, "09:12"), text: "[removed]", flag: { reason: "hate", score: 0.91 }, risk: "high", reports: 5, venue: V.unity, user: u("pl_sammy", "Sammy Idowu", 260, 12, 1), decision: { ...ada(on(0, "16:42"), "Hate speech"), outcome: "deleted" } },
  { id: "M-2031", kind: "photo", postedAt: on(0, "08:40"), media: { url: "/tiles/turf-calm.jpg", alt: "An empty pitch by day" }, text: "Morning run before the heat", flag: { reason: "nudity", score: 0.37 }, risk: "low", reports: 1, venue: V.legends, user: u("pl_femi", "Femi Kolade", 77, 4, 0), decision: { ...kemi(on(0, "16:10")), outcome: "approved" } },
  { id: "M-2030", kind: "comment", postedAt: on(-1, "22:30"), text: "[removed]", flag: { reason: "harassment", score: 0.95 }, risk: "high", reports: 6, venue: V.ilupeju, user: u("pl_gbenga", "Gbenga Oke", 190, 17, 3, 2), decision: { ...ada(on(0, "15:55"), "Threats after a warning"), outcome: "banned" } },
];

// ── A06 Strike disputes
export type CheckInResult = "ok" | "too_far" | "too_early" | "closed";
export interface CheckInAttempt { at: string; distanceM: number; accuracyM: number; result: CheckInResult; location: { lat: number; lng: number } }
export type OwnerLogKind = "release_prompt" | "released" | "arrival_confirmed" | "no_action" | "note";
export interface OwnerLogEntry { at: string; kind: OwnerLogKind; by?: string; note?: string }
export type DisputeOutcome = "upheld" | "removed";
export interface DisputePlayer { id: string; name: string; phone: string; area: string; gamesPlayed: number; onTimeRate: number; strikesIn30Days: 0 | 1 | 2; totalStrikes: number; priorDisputes: number }
export interface DisputeCase {
  id: string;
  openedAt: string;
  player: DisputePlayer;
  /** The player's words, as typed in the app. */
  statement: string;
  booking: { id: string; code: string; venue: AdminVenue; arenaName: string; start: string; end: string; price: Money; source: "online" | "offline" | "payment_link" };
  checkIns: CheckInAttempt[];
  ownerLog: OwnerLogEntry[];
  strike: { count: 1 | 2; issuedAt: string; expiresAt: string };
  /** Sent to the lead with a note; the case stays open. */
  escalated?: Decision;
  decision?: Decision & { outcome: DisputeOutcome };
}

/** A GPS point `metres` from a venue pin on a `bearing` in degrees (0 north, 90 east). */
function near(venue: AdminVenue, metres: number, bearing: number) {
  const r = (bearing * Math.PI) / 180;
  const dLat = (metres * Math.cos(r)) / 110_540;
  const dLng = (metres * Math.sin(r)) / (111_320 * Math.cos((venue.location.lat * Math.PI) / 180));
  return { lat: venue.location.lat + dLat, lng: venue.location.lng + dLng };
}
const attempt = (venue: AdminVenue, iso: string, metres: number, bearing: number, accuracyM: number, result: CheckInResult): CheckInAttempt => ({ at: iso, distanceM: metres, accuracyM, result, location: near(venue, metres, bearing) });
const strikeAt = (iso: string, count: 1 | 2) => ({ count, issuedAt: iso, expiresAt: shift(iso, 30 * 24 * 60) });

export const DISPUTES: readonly DisputeCase[] = [
  {
    id: "D-1042", openedAt: on(-1, "17:52"),
    player: { id: "pl_tunde", name: "Tunde Alabi", phone: "+2348078901706", area: "Surulere", gamesPlayed: 23, onTimeRate: 0.91, strikesIn30Days: 1, totalStrikes: 1, priorDisputes: 0 },
    statement: "I was at the gate at 4:58 but the app kept saying I was 640 m away. The gateman saw me come in. I played the full hour on Pitch B.",
    booking: { id: "ob_07", code: "ARN-5K2M", venue: V.legends, arenaName: "Pitch B", start: on(-1, "17:00"), end: on(-1, "18:00"), price: kobo(12500), source: "online" },
    checkIns: [
      attempt(V.legends, on(-1, "16:52"), 640, 215, 35, "too_far"),
      attempt(V.legends, on(-1, "16:58"), 310, 220, 48, "too_far"),
      attempt(V.legends, on(-1, "17:16"), 90, 230, 22, "closed"),
    ],
    ownerLog: [
      { at: on(-1, "17:15"), kind: "release_prompt" },
      { at: on(-1, "17:21"), kind: "released", by: "Seyi" },
      { at: on(-1, "18:02"), kind: "note", by: "Seyi", note: "Pitch B was empty at 5:20. I checked myself." },
    ],
    strike: strikeAt(on(-1, "17:15"), 1),
  },
  {
    id: "D-1041", openedAt: on(-2, "20:10"),
    player: { id: "pl_amaka", name: "Amaka Udo", phone: "+2348134567812", area: "Ilupeju", gamesPlayed: 11, onTimeRate: 0.73, strikesIn30Days: 2, totalStrikes: 3, priorDisputes: 1 },
    statement: "Traffic on Ikorodu Road. I messaged the owner on WhatsApp and he said it was fine to come at 7:30. I got there at 7:25 and we played.",
    booking: { id: "ob_il_19", code: "ARN-9P4D", venue: V.ilupeju, arenaName: "Pitch A", start: on(-2, "19:00"), end: on(-2, "20:00"), price: kobo(11000), source: "online" },
    checkIns: [
      attempt(V.ilupeju, on(-2, "19:14"), 2400, 160, 30, "too_far"),
      attempt(V.ilupeju, on(-2, "19:26"), 40, 40, 18, "closed"),
    ],
    ownerLog: [
      { at: on(-2, "19:15"), kind: "release_prompt" },
      { at: on(-2, "19:27"), kind: "arrival_confirmed", by: "Dele" },
    ],
    strike: strikeAt(on(-2, "19:15"), 2),
  },
  {
    id: "D-1040", openedAt: on(-3, "09:30"),
    player: { id: "pl_emeka", name: "Emeka Obi", phone: "+2348045678703", area: "Yaba", gamesPlayed: 6, onTimeRate: 1, strikesIn30Days: 1, totalStrikes: 1, priorDisputes: 0 },
    statement: "I never booked this. I was in Abuja all week. Someone used my number.",
    booking: { id: "ob_un_04", code: "ARN-2W8R", venue: V.unity, arenaName: "Court 1", start: on(-3, "06:00"), end: on(-3, "07:00"), price: kobo(6000), source: "online" },
    checkIns: [],
    ownerLog: [
      { at: on(-3, "06:15"), kind: "release_prompt" },
      { at: on(-3, "06:16"), kind: "released", by: "Chinedu" },
    ],
    strike: strikeAt(on(-3, "06:15"), 1),
  },
  {
    id: "D-1039", openedAt: on(-4, "10:02"),
    player: { id: "pl_bisi", name: "Bisi Lawal", phone: "+2348089012707", area: "Lekki", gamesPlayed: 34, onTimeRate: 0.97, strikesIn30Days: 1, totalStrikes: 1, priorDisputes: 0 },
    statement: "My phone died on the way. We played the hour. Ask the club.",
    booking: { id: "ob_lp_11", code: "ARN-6T3Q", venue: V.lekki, arenaName: "Court 2", start: on(-4, "08:00"), end: on(-4, "09:00"), price: kobo(18000), source: "online" },
    checkIns: [],
    ownerLog: [
      { at: on(-4, "08:15"), kind: "release_prompt" },
      { at: on(-4, "08:40"), kind: "note", by: "Tope", note: "They came at 8:05 and played the hour." },
    ],
    strike: strikeAt(on(-4, "08:15"), 1),
  },
  {
    id: "D-1038", openedAt: on(-5, "21:04"),
    player: { id: "pl_kola", name: "Kola Bankole", phone: "+2348023456790", area: "Surulere", gamesPlayed: 17, onTimeRate: 0.88, strikesIn30Days: 1, totalStrikes: 2, priorDisputes: 1 },
    statement: "The check-in button was greyed out the whole time. I have a screenshot. We were on the pitch from 8.",
    booking: { id: "ob_12", code: "ARN-8N1V", venue: V.legends, arenaName: "Pitch A", start: on(-5, "20:00"), end: on(-5, "21:00"), price: kobo(12500), source: "online" },
    checkIns: [attempt(V.legends, on(-5, "19:40"), 130, 300, 25, "too_early")],
    ownerLog: [
      { at: on(-5, "20:15"), kind: "release_prompt" },
      { at: on(-5, "20:18"), kind: "no_action" },
      { at: on(-5, "20:31"), kind: "released", by: "Seyi" },
    ],
    strike: strikeAt(on(-5, "20:15"), 1),
  },
  // Decided.
  {
    id: "D-1037", openedAt: on(-2, "08:15"),
    player: { id: "pl_dayo", name: "Dayo Ola", phone: "+2348123456711", area: "Surulere", gamesPlayed: 9, onTimeRate: 0.89, strikesIn30Days: 0, totalStrikes: 1, priorDisputes: 1 },
    statement: "The owner confirmed I arrived, but the strike stayed.",
    booking: { id: "ob_14", code: "ARN-3H7C", venue: V.legends, arenaName: "Pitch C", start: on(-3, "20:00"), end: on(-3, "21:00"), price: kobo(11000), source: "online" },
    checkIns: [attempt(V.legends, on(-3, "20:19"), 60, 120, 20, "closed")],
    ownerLog: [{ at: on(-3, "20:15"), kind: "release_prompt" }, { at: on(-3, "20:22"), kind: "arrival_confirmed", by: "Seyi" }],
    strike: strikeAt(on(-3, "20:15"), 1),
    decision: { ...ada(on(-1, "14:05"), "Owner confirmed arrival late"), outcome: "removed" },
  },
  {
    id: "D-1036", openedAt: on(-4, "19:40"),
    player: { id: "pl_seun", name: "Seun Bakare", phone: "+2348034567702", area: "Surulere", gamesPlayed: 41, onTimeRate: 0.85, strikesIn30Days: 1, totalStrikes: 2, priorDisputes: 0 },
    statement: "I forgot to check in but I was there.",
    booking: { id: "ob_16", code: "ARN-4M8P", venue: V.legends, arenaName: "Pitch A", start: on(-5, "18:00"), end: on(-5, "19:00"), price: kobo(12500), source: "online" },
    checkIns: [],
    ownerLog: [{ at: on(-5, "18:15"), kind: "release_prompt" }, { at: on(-5, "18:17"), kind: "released", by: "Seyi" }],
    strike: strikeAt(on(-5, "18:15"), 1),
    decision: { ...kemi(on(-2, "11:30"), "No attempt within the window"), outcome: "upheld" },
  },
];

// ── A07 Payments
export type TxState = "matched" | "mismatch" | "refunded" | "pending" | "failed";
export type MismatchKind = "amount_differs" | "missing_booking" | "late_payment";
export type TxChannel = "card" | "transfer" | "ussd";
export type WebhookStatus = "ok" | "failed" | "late";
export type Resolution = "refunded" | "matched" | "written_off";
export interface PaystackTx {
  id: string;
  reference: string;
  at: string;
  amount: Money;
  /** Paystack's fee on this charge. */
  fee: Money;
  channel: TxChannel;
  payer: string;
  venue: AdminVenue;
  state: TxState;
  matched?: { kind: "booking" | "tournament"; id: string; label: string; expected: Money };
  mismatch?: { kind: MismatchKind; expected?: Money };
  webhook: { status: WebhookStatus; attempts: number; lastAt: string };
  resolution?: Decision & { how: Resolution };
}

const fee = (naira: number) => kobo(Math.min(2000, Math.round(naira * 0.015 + (naira >= 2500 ? 100 : 0))));
let txSeq = 0;
function tx(dayOffset: number, hhmm: string, naira: number, channel: TxChannel, payer: string, venue: AdminVenue, o: Partial<Omit<PaystackTx, "id" | "at" | "amount" | "fee" | "channel" | "payer" | "venue">> & { label?: string; expected?: number; kind?: "booking" | "tournament" } = {}): PaystackTx {
  txSeq += 1;
  const iso = on(dayOffset, hhmm);
  const ref = `PSK-${(Date.parse(iso) / 1000 + txSeq * 7919).toString(36).toUpperCase().slice(-6)}`;
  const state = o.state ?? "matched";
  const matched = o.matched ?? (state === "matched" || state === "refunded" || o.label ? { kind: o.kind ?? "booking", id: `${o.kind === "tournament" ? "t" : "b"}_${txSeq}`, label: o.label ?? `${venue.name} · ${o.kind === "tournament" ? "Tournament" : "Booking"}`, expected: kobo(o.expected ?? naira) } : undefined);
  return {
    id: `tx_${String(txSeq).padStart(2, "0")}`,
    reference: ref,
    at: iso,
    amount: kobo(naira),
    fee: fee(naira),
    channel,
    payer,
    venue,
    state,
    matched,
    mismatch: o.mismatch,
    webhook: o.webhook ?? { status: "ok", attempts: 1, lastAt: shift(iso, 1) },
    resolution: o.resolution,
  };
}

export const TRANSACTIONS: readonly PaystackTx[] = [
  tx(0, "16:58", 12875, "card", "Emeka Obi", V.legends, { label: "Legends Court · Pitch A · 6 pm" }),
  tx(0, "16:31", 12875, "transfer", "Funke Ade", V.legends, { label: "Legends Court · Pitch C · 7 pm", webhook: { status: "late", attempts: 3, lastAt: on(0, "16:49") } }),
  tx(0, "15:40", 18540, "card", "Bisi Lawal", V.lekki, { label: "Lekki Padel Club · Court 1 · 8 pm" }),
  tx(0, "15:12", 15000, "card", "Yemi Adewale", V.legends, { state: "mismatch", mismatch: { kind: "amount_differs", expected: kobo(12875) }, label: "Legends Court · Pitch A · 9 pm", expected: 12875 }),
  tx(0, "14:47", 50000, "transfer", "Surulere Stars", V.legends, { kind: "tournament", label: "Surulere 5s · entry fee" }),
  tx(0, "14:05", 6180, "ussd", "Chuka Obi", V.unity, { state: "mismatch", mismatch: { kind: "missing_booking" }, webhook: { status: "failed", attempts: 5, lastAt: on(0, "14:36") } }),
  tx(0, "13:22", 11330, "card", "Amaka Udo", V.ilupeju, { label: "Ilupeju Arena · Pitch A · 7 pm" }),
  tx(0, "12:50", 12875, "card", "Dayo Ola", V.legends, { state: "pending", label: "Legends Court · Pitch C · 8 pm", webhook: { status: "failed", attempts: 4, lastAt: on(0, "13:10") } }),
  tx(0, "11:08", 11330, "card", "Kola Bankole", V.ilupeju, { state: "refunded", mismatch: { kind: "late_payment" }, label: "Ilupeju Arena · Pitch B · 6 pm", resolution: { ...femi(on(0, "11:20"), "Paid after the hold ended"), how: "refunded" } }),
  tx(-1, "20:14", 18540, "card", "Tope Alade", V.lekki, { label: "Lekki Padel Club · Court 2 · 9 pm" }),
  tx(-1, "19:02", 12875, "transfer", "Tobi Adeyemi", V.legends, { label: "Legends Court · Pitch A · 7 pm" }),
  tx(-1, "17:45", 6180, "card", "Ngozi Eze", V.unity, { label: "Unity Courts · Court 2 · 6 pm" }),
  tx(-1, "16:30", 2500, "card", "Seun Bakare", V.legends, { state: "mismatch", mismatch: { kind: "amount_differs", expected: kobo(12875) }, label: "Legends Court · Pitch B · 5 pm", expected: 12875 }),
  tx(-2, "21:10", 11330, "card", "Ifeoma Nwosu", V.ilupeju, { label: "Ilupeju Arena · Pitch A · 9 pm" }),
  tx(-2, "18:20", 30000, "transfer", "Yaba Ballers", V.unity, { kind: "tournament", label: "Yaba 3x3 · entry fee" }),
  tx(-3, "09:15", 18540, "card", "Dapo Raji", V.lekki, { state: "failed", label: "Lekki Padel Club · Court 1 · 10 am" }),
  tx(-4, "19:33", 12875, "card", "Kunle Ojo", V.legends, { label: "Legends Court · Pitch B · 8 pm" }),
  tx(-5, "17:02", 6180, "ussd", "Bola Adeniran", V.unity, { state: "mismatch", mismatch: { kind: "late_payment" }, label: "Unity Courts · Court 1 · 7 pm" }),
  tx(-6, "20:40", 11330, "card", "Victor Agu", V.ilupeju, { label: "Ilupeju Arena · Pitch B · 9 pm" }),
];

// The daily payout run (owner, 23 Dec 2026, 02:13: "Payout should happen everyday.. holding the money in escrow"): on its
// date ARENA pays every arena what was released the day before, by Paystack Transfer.
export type PayoutReportStatus = "paid" | "scheduled";
export interface PayoutReport { id: string; date: string; venues: number; gross: Money; commission: Money; paystackFees: Money; refunds: Money; net: Money; status: PayoutReportStatus; paidAt?: string }
const payout = (id: string, date: string, venues: number, gross: number, commission: number, fees: number, refunds: number, status: PayoutReportStatus, paidAt?: string): PayoutReport => ({ id, date, venues, gross: kobo(gross), commission: kobo(commission), paystackFees: kobo(fees), refunds: kobo(refunds), net: kobo(gross - commission - fees - refunds), status, paidAt });
export const PAYOUT_REPORTS: readonly PayoutReport[] = [
  payout("po_58", lagosDay(1), 38, 731_250, 73_125, 10_970, 12_500, "scheduled"),
  payout("po_57", lagosDay(0), 38, 688_500, 68_850, 10_330, 0, "paid", on(0, "09:00")),
  payout("po_56", lagosDay(-1), 37, 742_000, 74_200, 11_130, 25_000, "paid", on(-1, "09:00")),
  payout("po_55", lagosDay(-2), 37, 655_250, 65_525, 9_830, 0, "paid", on(-2, "09:00")),
  payout("po_54", lagosDay(-3), 36, 719_750, 71_975, 10_800, 12_500, "paid", on(-3, "09:00")),
  payout("po_53", lagosDay(-4), 36, 611_000, 61_100, 9_165, 0, "paid", on(-4, "09:00")),
  payout("po_52", lagosDay(-5), 36, 804_500, 80_450, 12_070, 37_500, "paid", on(-5, "09:00")),
  payout("po_51", lagosDay(-6), 35, 698_250, 69_825, 10_475, 0, "paid", on(-6, "09:00")),
];
/** Everything players have paid for games not yet played: ARENA holds it until the game ends. */
export const ESCROW_HELD = kobo(3_486_500);

// ── A08 People
export type PersonKind = "player" | "owner";
export type HistoryKind = "booking" | "strike" | "review" | "post" | "payment" | "dispute" | "suspension" | "arena";
export interface HistoryEntry { id: string; at: string; kind: HistoryKind; line: string; amount?: Money; ref?: string }
export type ListingState = "live" | "hidden" | "suspended";
export interface OwnedArena { id: string; name: string; venue: string; area: string; sport: Sport; listing: ListingState; decision?: Decision }
export interface Person {
  id: string;
  kind: PersonKind;
  name: string;
  phone: string;
  email?: string;
  area: string;
  joined: string;
  standing: { strikesIn30Days: 0 | 1 | 2; suspended?: Decision };
  figures: { bookings: number; noShows: number; reviews: number; posts: number; paid: Money };
  history: HistoryEntry[];
  /** Owners only. */
  verified?: boolean;
  arenas?: OwnedArena[];
}

let hSeq = 0;
const h = (at: string, kind: HistoryKind, line: string, extra: { amount?: number; ref?: string } = {}): HistoryEntry => ({ id: `h_${++hSeq}`, at, kind, line, amount: extra.amount === undefined ? undefined : kobo(extra.amount), ref: extra.ref });

export const PEOPLE: readonly Person[] = [
  {
    id: "pl_tunde", kind: "player", name: "Tunde Alabi", phone: "+2348078901706", email: "tunde.alabi@gmail.com", area: "Surulere", joined: on(-120, "12:00"),
    standing: { strikesIn30Days: 1 },
    figures: { bookings: 23, noShows: 1, reviews: 4, posts: 9, paid: kobo(214_500) },
    history: [
      h(on(-1, "17:52"), "dispute", "Disputed the strike on Pitch B · D-1042", { ref: "D-1042" }),
      h(on(-1, "17:15"), "strike", "Strike 1 of 2 · no check-in at Legends Court", { ref: "ob_07" }),
      h(on(-1, "11:02"), "booking", "Booked Pitch B at Legends Court · 5 pm", { ref: "ob_07" }),
      h(on(-4, "20:10"), "review", "Rated Legends Court 4 · \"Lights are proper\""),
      h(on(-6, "19:05"), "payment", "Paid for Pitch A at Legends Court", { amount: 12875, ref: "PSK-7F2A91" }),
      h(on(-9, "21:30"), "post", "Posted a photo at Legends Court · 14 likes"),
      h(on(-13, "18:00"), "booking", "Played Pitch A at Legends Court · 6 pm", { ref: "ob_01" }),
    ],
  },
  {
    id: "pl_amaka", kind: "player", name: "Amaka Udo", phone: "+2348134567812", area: "Ilupeju", joined: on(-70, "12:00"),
    standing: { strikesIn30Days: 2 },
    figures: { bookings: 11, noShows: 3, reviews: 1, posts: 2, paid: kobo(96_000) },
    history: [
      h(on(-2, "20:10"), "dispute", "Disputed the strike on Pitch A · D-1041", { ref: "D-1041" }),
      h(on(-2, "19:15"), "strike", "Strike 2 of 2 · no check-in at Ilupeju Arena", { ref: "ob_il_19" }),
      h(on(-16, "18:15"), "strike", "Strike 1 of 2 · no check-in at Ilupeju Arena"),
      h(on(-20, "19:00"), "booking", "Played Pitch A at Ilupeju Arena · 7 pm"),
      h(on(-20, "13:40"), "payment", "Paid for Pitch A at Ilupeju Arena", { amount: 11330 }),
    ],
  },
  {
    id: "pl_seun", kind: "player", name: "Seun Bakare", phone: "+2348034567702", email: "seunb@yahoo.com", area: "Surulere", joined: on(-212, "12:00"),
    standing: { strikesIn30Days: 1 },
    figures: { bookings: 41, noShows: 2, reviews: 7, posts: 14, paid: kobo(488_750) },
    history: [
      h(on(0, "15:48"), "post", "Posted a photo at Legends Court · flagged, waiting · M-2041", { ref: "M-2041" }),
      h(on(0, "17:00"), "booking", "Walk-in at Pitch A, Legends Court · 5 pm · live now"),
      h(on(-2, "11:30"), "dispute", "Strike upheld by Kemi · D-1036", { ref: "D-1036" }),
      h(on(-5, "18:15"), "strike", "Strike 1 of 2 · no check-in at Legends Court"),
      h(on(-7, "20:00"), "review", "Rated Legends Court 5 · \"The 7 pm slot starts on time\""),
    ],
  },
  {
    id: "player_1", kind: "player", name: "Tobi Adeyemi", phone: "+2348031234417", area: "Surulere", joined: on(-95, "12:00"),
    standing: { strikesIn30Days: 0 },
    figures: { bookings: 18, noShows: 0, reviews: 3, posts: 6, paid: kobo(231_750) },
    history: [
      h(on(0, "19:00"), "booking", "Booked Pitch A at Legends Court · 7 pm · 4 players", { ref: "ARN-7Q2K" }),
      h(on(-1, "19:02"), "payment", "Paid for Pitch A at Legends Court", { amount: 12875 }),
      h(on(-8, "20:30"), "review", "Rated Legends Court 5 · \"Easy check-in\""),
      h(on(-9, "21:00"), "booking", "Played Court 1 at Yaba Sports Hub · 6 pm"),
    ],
  },
  {
    id: "pl_victor", kind: "player", name: "Victor Agu", phone: "+2348033334444", area: "Ilupeju", joined: on(-301, "12:00"),
    standing: { strikesIn30Days: 1, suspended: ada(on(0, "16:48"), "Threats in comments", "Second warning this month") },
    figures: { bookings: 29, noShows: 4, reviews: 2, posts: 41, paid: kobo(312_400) },
    history: [
      h(on(0, "16:48"), "suspension", "Suspended by Ada · Threats in comments"),
      h(on(0, "14:55"), "post", "Comment at Ilupeju Arena · flagged, waiting · M-2039", { ref: "M-2039" }),
      h(on(-18, "20:45"), "suspension", "Blocked by Legends Court · Abuse towards staff at the gate"),
      h(on(-22, "19:00"), "strike", "Strike 1 of 2 · no check-in at Ilupeju Arena"),
    ],
  },
  {
    id: "pl_ngozi", kind: "player", name: "Ngozi Eze", phone: "+2348090123708", area: "Yaba", joined: on(-400, "12:00"),
    standing: { strikesIn30Days: 0 },
    figures: { bookings: 66, noShows: 1, reviews: 12, posts: 58, paid: kobo(702_000) },
    history: [
      h(on(-1, "21:15"), "post", "Posted a photo at Legends Court · flagged, waiting · M-2033", { ref: "M-2033" }),
      h(on(-1, "17:45"), "payment", "Paid for Court 2 at Unity Courts", { amount: 6180 }),
      h(on(-1, "18:00"), "booking", "Played Court 2 at Unity Courts · 6 pm"),
      h(on(-3, "14:00"), "booking", "Played Pitch C at Legends Court · 2 pm"),
    ],
  },
  {
    id: "owner_1", kind: "owner", name: "Seyi Bakare", phone: "+2348012345678", email: "seyi@legendscourt.ng", area: "Surulere", joined: on(-380, "12:00"),
    standing: { strikesIn30Days: 0 }, verified: true,
    figures: { bookings: 1_240, noShows: 31, reviews: 184, posts: 22, paid: kobo(14_880_000) },
    history: [
      h(on(-1, "17:21"), "booking", "Released Pitch B at 5:21 pm · Tunde Alabi's booking", { ref: "ob_07" }),
      h(on(-1, "09:00"), "payment", "Payout for 21 Dec", { amount: 51_480, ref: "PAY-239900" }),
      h(on(-12, "10:15"), "arena", "Hid Pitch C from search · resurfacing"),
      h(on(-40, "12:00"), "arena", "Verified badge renewed"),
    ],
    arenas: [
      { id: "arena_01", name: "Pitch A", venue: "Legends Court", area: "Surulere", sport: "football5", listing: "live" },
      { id: "arena_02", name: "Pitch B", venue: "Legends Court", area: "Surulere", sport: "football5", listing: "live" },
      { id: "arena_03", name: "Pitch C", venue: "Legends Court", area: "Surulere", sport: "football5", listing: "hidden" },
    ],
  },
  {
    id: "owner_il", kind: "owner", name: "Dele Ogunbiyi", phone: "+2348056781234", email: "dele@ilupejuarena.ng", area: "Ilupeju", joined: on(-150, "12:00"),
    standing: { strikesIn30Days: 0 }, verified: true,
    figures: { bookings: 412, noShows: 19, reviews: 61, posts: 8, paid: kobo(4_210_000) },
    history: [
      h(on(-2, "19:27"), "booking", "Confirmed Amaka Udo's arrival at 7:27 pm · Pitch A", { ref: "ob_il_19" }),
      h(on(-3, "15:20"), "suspension", "Pitch B suspended by Kemi · Photos aren't of this pitch"),
      h(on(-8, "09:00"), "payment", "Payout for 14 Dec", { amount: 28_300 }),
    ],
    arenas: [
      { id: "arena_il_1", name: "Pitch A", venue: "Ilupeju Arena", area: "Ilupeju", sport: "football5", listing: "live" },
      { id: "arena_il_2", name: "Pitch B", venue: "Ilupeju Arena", area: "Ilupeju", sport: "football5", listing: "suspended", decision: kemi(on(-3, "15:20"), "Photos aren't of this pitch") },
    ],
  },
  {
    id: "owner_lp", kind: "owner", name: "Tope Alade", phone: "+2348098765432", email: "tope@lekkipadel.club", area: "Lekki Phase 1", joined: on(-60, "12:00"),
    standing: { strikesIn30Days: 0 }, verified: true,
    figures: { bookings: 188, noShows: 3, reviews: 29, posts: 15, paid: kobo(3_312_000) },
    history: [
      h(on(-4, "08:40"), "booking", "Noted Bisi Lawal came at 8:05 and played the hour · Court 2", { ref: "ob_lp_11" }),
      h(on(-8, "09:00"), "payment", "Payout for 14 Dec", { amount: 69_400 }),
      h(on(-60, "12:00"), "arena", "Listed Court 1 and Court 2 · live at once"),
    ],
    arenas: [
      { id: "arena_lp_1", name: "Court 1", venue: "Lekki Padel Club", area: "Lekki Phase 1", sport: "padel", listing: "live" },
      { id: "arena_lp_2", name: "Court 2", venue: "Lekki Padel Club", area: "Lekki Phase 1", sport: "padel", listing: "live" },
    ],
  },
  {
    id: "owner_un", kind: "owner", name: "Chinedu Okeke", phone: "+2348067894321", email: "chinedu@unitycourts.ng", area: "Yaba", joined: on(-220, "12:00"),
    standing: { strikesIn30Days: 0 }, verified: false,
    figures: { bookings: 530, noShows: 44, reviews: 73, posts: 4, paid: kobo(2_940_000) },
    history: [
      h(on(-3, "06:16"), "booking", "Released Court 1 at 6:16 am · Emeka Obi's booking", { ref: "ob_un_04" }),
      h(on(-8, "09:00"), "payment", "Payout for 14 Dec", { amount: 20_200 }),
      h(on(-30, "11:00"), "review", "Replied to 6 reviews"),
    ],
    arenas: [
      { id: "arena_un_1", name: "Court 1", venue: "Unity Courts", area: "Yaba", sport: "basketball", listing: "live" },
      { id: "arena_un_2", name: "Court 2", venue: "Unity Courts", area: "Yaba", sport: "basketball", listing: "live" },
    ],
  },
];

// ── A09 Reports
export interface DailyReport {
  date: string;
  figures: {
    bookings: number; bookingsDelta: number;
    gmv: Money; gmvDeltaPct: number;
    commission: Money;
    newPlayers: number; newArenas: number;
    noShowRate: number;
    refunds: Money;
    disputesOpened: number; disputesClosed: number;
    moderationCleared: number;
    failedWebhooks: number;
  };
  topVenues: Array<{ name: string; area: string; bookings: number; gmv: Money }>;
  byArea: Array<{ area: string; bookings: number }>;
}
export const DAILY_REPORT: DailyReport = {
  date: lagosDay(-1),
  figures: { bookings: 218, bookingsDelta: 14, gmv: kobo(2_604_250), gmvDeltaPct: 6, commission: kobo(260_425), newPlayers: 37, newArenas: 2, noShowRate: 0.04, refunds: kobo(24_205), disputesOpened: 3, disputesClosed: 2, moderationCleared: 11, failedWebhooks: 2 },
  topVenues: [
    { name: "Legends Court", area: "Surulere", bookings: 31, gmv: kobo(386_250) },
    { name: "Lekki Sports Park", area: "Lekki Phase 1", bookings: 27, gmv: kobo(391_500) },
    { name: "Ilupeju Arena", area: "Ilupeju", bookings: 22, gmv: kobo(249_260) },
    { name: "Unity Courts", area: "Yaba", bookings: 19, gmv: kobo(117_420) },
    { name: "Lekki Padel Club", area: "Lekki Phase 1", bookings: 16, gmv: kobo(296_640) },
  ],
  byArea: [
    { area: "Surulere", bookings: 48 }, { area: "Lekki Phase 1", bookings: 43 }, { area: "Yaba", bookings: 29 }, { area: "Ikeja", bookings: 26 },
    { area: "Ilupeju", bookings: 22 }, { area: "Victoria Island", bookings: 17 }, { area: "Gbagada", bookings: 14 }, { area: "Elsewhere", bookings: 19 },
  ],
};

export const REPORT_METRICS = ["bookings", "gmv", "commission", "no_shows", "new_players", "refunds"] as const;
export const REPORT_DIMENSIONS = ["venue", "area", "sport", "day"] as const;
export const REPORT_RANGES = ["7d", "30d", "90d"] as const;
export type ReportMetric = (typeof REPORT_METRICS)[number];
export type ReportDimension = (typeof REPORT_DIMENSIONS)[number];
export type ReportRange = (typeof REPORT_RANGES)[number];
export interface ReportRow { key: string; value: number | Money; share: number }

const MONEY_METRICS: ReadonlySet<ReportMetric> = new Set(["gmv", "commission", "refunds"]);
export const isMoneyMetric = (m: ReportMetric) => MONEY_METRICS.has(m);
const DIM_KEYS: Record<ReportDimension, string[]> = {
  venue: ["Legends Court", "Lekki Sports Park", "Ilupeju Arena", "Unity Courts", "Lekki Padel Club", "Ikeja Turf", "Yaba Sports Hub", "Gbagada Sports Centre"],
  area: ["Surulere", "Lekki Phase 1", "Yaba", "Ikeja", "Ilupeju", "Victoria Island", "Gbagada", "Elsewhere"],
  sport: ["5-a-side", "11-a-side", "Basketball", "Padel", "Tennis", "Volleyball", "Track"],
  day: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
};
const RANGE_DAYS: Record<ReportRange, number> = { "7d": 7, "30d": 30, "90d": 90 };
/** A day's total per metric, so a report adds up to something believable (naira for money metrics). */
const PER_DAY: Record<ReportMetric, number> = { bookings: 212, gmv: 2_520_000, commission: 252_000, no_shows: 9, new_players: 34, refunds: 21_000 };

/**
 * TODO(api): GET /admin/reports?metric&dimension&from&to. Until then a deterministic split of the metric's total over the
 * dimension's keys (a small seeded wave, so the numbers differ by metric without random noise between renders).
 */
export function buildReport(metric: ReportMetric, dimension: ReportDimension, range: ReportRange): ReportRow[] {
  const keys = DIM_KEYS[dimension];
  const total = PER_DAY[metric] * RANGE_DAYS[range];
  const seed = REPORT_METRICS.indexOf(metric) * 3 + REPORT_DIMENSIONS.indexOf(dimension) * 7;
  const weights = keys.map((_, i) => 1 + (keys.length - i) * 0.45 + 0.35 * Math.sin(seed + i * 1.7));
  const sum = weights.reduce((a, b) => a + b, 0);
  return keys.map((key, i) => {
    const share = weights[i]! / sum;
    const n = Math.round(total * share);
    return { key, value: isMoneyMetric(metric) ? kobo(n) : n, share };
  });
}

export type Cadence = "daily" | "weekly" | "monthly";
export interface ScheduledReport { id: string; name: string; cadence: Cadence; nextAt: string; recipients: string[]; format: "csv" | "pdf"; paused?: boolean; createdBy: string }
export const SCHEDULED_REPORTS: readonly ScheduledReport[] = [
  { id: "sr_1", name: "Daily report", cadence: "daily", nextAt: on(1, "07:00"), recipients: ["team@arena.ng"], format: "pdf", createdBy: "Kemi" },
  { id: "sr_2", name: "Payouts and mismatches", cadence: "weekly", nextAt: on(6, "08:00"), recipients: ["femi@arena.ng", "finance@arena.ng"], format: "csv", createdBy: "Femi" },
  { id: "sr_3", name: "Strikes and disputes", cadence: "weekly", nextAt: on(6, "08:00"), recipients: ["ada@arena.ng"], format: "csv", createdBy: "Ada" },
  { id: "sr_4", name: "Venues by area", cadence: "monthly", nextAt: on(10, "07:00"), recipients: ["team@arena.ng", "growth@arena.ng"], format: "pdf", paused: true, createdBy: "Kemi" },
];

// ── A02 Overview: service health and the day's numbers
export type HealthKey = "api" | "realtime" | "paystack" | "queue";
export type HealthStatus = "ok" | "degraded" | "down";
export interface HealthRow { key: HealthKey; status: HealthStatus; detail: string; checkedAt: string }
export const HEALTH_OK: readonly HealthRow[] = [
  { key: "api", status: "ok", detail: "p95 180 ms", checkedAt: on(0, "17:19") },
  { key: "realtime", status: "ok", detail: "1,204 open channels", checkedAt: on(0, "17:19") },
  { key: "paystack", status: "ok", detail: "Last webhook 40 s ago", checkedAt: on(0, "17:19") },
  { key: "queue", status: "ok", detail: "Lag 2 s", checkedAt: on(0, "17:19") },
];
/** The `admin_incident` scenario: webhooks failing, realtime behind. */
export const HEALTH_INCIDENT: readonly HealthRow[] = [
  { key: "api", status: "ok", detail: "p95 240 ms", checkedAt: on(0, "17:19") },
  { key: "realtime", status: "degraded", detail: "Lag 48 s · reconnecting", checkedAt: on(0, "17:19") },
  { key: "paystack", status: "down", detail: "No webhook for 14 min · 9 retries", checkedAt: on(0, "17:19") },
  { key: "queue", status: "degraded", detail: "Lag 31 s", checkedAt: on(0, "17:19") },
];
export const BOOKINGS_TODAY = { count: 212, live: 23, delta: 11 } as const;
