// TODO(api): the ApiClient (packages/api/src/client.ts) has no owner endpoints yet. The backend must add these, and
// this file then becomes thin calls on `api().merchant`:
//   GET    /merchant/arenas                         ownerArenas()            (Your arenas and Add arena: arenas.ts)
//   GET    /merchant/bookings?date=YYYY-MM-DD       todayBookings(): { bookings: OwnerBooking[], blocks: ArenaBlock[], takings: Money }
//   GET    /merchant/bookings/:id                   ownerBooking(id)
//   POST   /merchant/bookings/:id/arrival           confirmArrival(id)
//   POST   /merchant/bookings/:id/paid  (+ DELETE)  markPaid(id, paid)
//   POST   /merchant/bookings/:id/release           releaseBooking(id)       (also api().merchant.release(arenaId), which exists)
//   POST   /merchant/bookings/:id/cancel            cancelBooking(id)        (full refund; the owner pays the Paystack fee)
//   POST   /merchant/bookings                       addOfflineBooking(input) (phone bookings; pay at the venue)
//   POST   /merchant/walk-ins                       walkIn(arenaId, minutes, name) (with api().merchant.markInUse, which exists)
//   POST   /merchant/payment-links                  createPaymentLink(bookingId) · GET /merchant/payment-links/:id for its status
//   POST   /merchant/players/:id/block              blockPlayer(playerId)
//   GET    /merchant/earnings?days=7                earnings()
//   GET    /merchant/notifications  (+ POST read)   notifications(), markRead(id)
//   GET    /merchant/verification                   verification()
//   POST   /merchant/kyc                            submitKyc(draft)
//   POST   /merchant/badge                          buyBadge()               (Paystack)
//   realtime "merchant:<ownerId>" must carry booking.changed and payment events for the owner's bookings.
// Until then this adapter serves @arena/mocks fixtures.merchant with the mock client's latency and network scenarios,
// kept in memory for the session so an action sticks across screens. Offline, writes apply locally with `queued`.
import { useMutation, useQuery } from "@tanstack/react-query";
import { ApiError, type Money, type RealtimeEvent } from "@arena/api";
import {
  OWNER, OWNER_ARENAS, OWNER_BLOCKS, OWNER_BOOKINGS, OWNER_NOTIFICATIONS, arenaSummary, badgeFromToday, earnings as earningsOf, is, onScenarios, paymentLinkFor,
  priceBreakdown, verification as verificationOf, type ArenaBlock, type Earnings, type MerchantNotification, type OwnerBooking, type PaymentLink, type Verification,
} from "@arena/mocks";
import { en } from "@arena/copy";
import { naira } from "@arena/format";
import type { LaneBlock, LaneStatus } from "@arena/ui-native";
import { api } from "@/lib/api";
import { queryClient } from "@/lib/query";
import { allMyArenas, bookableArenas, currentOwnerName, isNewOwner, ownerProfile } from "./arenas";
import { merchantNowIso } from "./ui";

// ── Session state (the mock's database)
const state = {
  bookings: new Map<string, OwnerBooking>(OWNER_BOOKINGS.map((b) => [b.id, structuredClone(b)])),
  blocks: [...OWNER_BLOCKS] as ArenaBlock[],
  notifications: OWNER_NOTIFICATIONS.map((n) => ({ ...n })),
  links: new Map<string, PaymentLink>(),
  badge: undefined as Verification["badge"],
  kycSubmitted: false,
  kycAt: undefined as string | undefined,
  blockedPlayers: new Set<string>(),
};

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
/** Latency and the network scenarios, as the mock client does them. Reads stay available offline (the phone's cache); writes queue. */
async function net<T>(fn: () => T, write = false): Promise<T> {
  await wait(is("slow_network") ? 3000 + Math.random() * 2000 : 250 + Math.random() * 400);
  if (is("server_error")) throw new ApiError("server_error");
  if (is("offline") && !write) return fn();
  return fn();
}
const queuedIfOffline = <T extends { queued?: boolean }>(x: T): T => {
  if (is("offline")) x.queued = true;
  else delete x.queued;
  return x;
};

const arenaOf = (id: string) => {
  const a = bookableArenas().find((x) => x.id === id);
  if (!a) throw new ApiError("not_found");
  return a;
};
const bookingOf = (id: string) => {
  const b = state.bookings.get(id);
  if (!b) throw new ApiError("not_found");
  return b;
};

/** The pill's words: the venue, or the one arena the owner chose to run (one they just added too, in review). */
export const arenaLabel = (merchantArenaId: string | null) => allMyArenas().find((a) => a.id === merchantArenaId)?.name ?? currentOwnerName();
export const ownerId = OWNER.id;
/** The business: the demo owner's, or a new owner's from M02. A live binding, kept current as the scenario or the profile changes. */
export let ownerName = currentOwnerName();
export const refreshOwnerName = () => { ownerName = currentOwnerName(); };
onScenarios(refreshOwnerName);
/** A new owner from the owner start (scenario merchant_new): nothing booked, nothing earned, no alerts yet. */
const emptyDay = () => is("empty_everything") || isNewOwner();

// ── Reads
/** The owner's arenas: the demo pitches with this phone's edits, and any published on this phone (live at once). */
export async function ownerArenas() {
  return net(() => bookableArenas());
}

export interface TodayData { bookings: OwnerBooking[]; blocks: ArenaBlock[]; takings: Money }
export async function todayBookings(): Promise<TodayData> {
  return net(() => {
    if (emptyDay()) return { bookings: [], blocks: [], takings: { amount: 0, currency: "NGN" } };
    const bookings = [...state.bookings.values()].map((b) => structuredClone(b));
    return { bookings, blocks: [...state.blocks], takings: earningsOf(bookings).today };
  });
}
export const ownerBooking = (id: string) => net(() => structuredClone(bookingOf(id)));
export const earnings = (): Promise<Earnings> =>
  net(() => (emptyDay() ? { ...earningsOf([]), days: earningsOf([]).days.map((d) => ({ ...d, amount: { amount: 0, currency: "NGN" as const } })), week: { amount: 0, currency: "NGN" }, pendingPayout: { amount: 0, currency: "NGN" }, paidOut: { amount: 0, currency: "NGN" }, transactions: [] } : earningsOf([...state.bookings.values()])));
export const notifications = (): Promise<MerchantNotification[]> => net(() => (emptyDay() ? [] : state.notifications.map((n) => ({ ...n }))));
export const verification = (): Promise<Verification> =>
  // Checked on the spot (owner, 22 Dec 2026, 13:33: nothing waits for review): finished sign-up means verified; "Needs a
  // fix" only when the instant NIN or photo check failed. No pending state.
  net(() => {
    const v = verificationOf({ unverified: is("merchant_unverified") && !state.kycSubmitted && !isNewOwner(), rejected: is("merchant_rejected") && !state.kycSubmitted });
    // Checked on the spot: the time is when this owner finished, not the fixture's.
    const checkedAt = state.kycAt ?? (isNewOwner() ? ownerProfile()?.checkedAt : undefined);
    return { ...v, ...(checkedAt && v.status === "approved" ? { submittedAt: checkedAt } : {}), badge: state.badge };
  });
export const paymentLink = (bookingId: string) => net(() => state.links.get(bookingId) ?? null);

// ── Writes
const push = (b: OwnerBooking, kind: OwnerBooking["timeline"][number]["kind"]) => b.timeline.push({ at: new Date().toISOString(), kind });

export async function confirmArrival(id: string) {
  return net(() => {
    const b = bookingOf(id);
    const now = new Date().toISOString();
    b.checkIn.confirmedByOwnerAt = now;
    b.checkIn.checkedInAt ??= now;
    b.status = "live";
    push(b, "arrival_confirmed");
    const left = Math.max(5, Math.round((Date.parse(b.end) - Date.now()) / 60_000));
    void api().merchant.markInUse(b.arena.id, left).catch(() => {});
    return structuredClone(queuedIfOffline(b));
  }, true);
}

export async function markPaid(id: string, paid: boolean) {
  return net(() => {
    const b = bookingOf(id);
    b.paid = paid;
    if (paid) push(b, "marked_paid");
    else b.timeline = b.timeline.filter((e) => e.kind !== "marked_paid");
    return structuredClone(queuedIfOffline(b));
  }, true);
}

export async function releaseBooking(id: string, undo = false) {
  return net(() => {
    const b = bookingOf(id);
    if (undo) {
      b.status = "confirmed";
      b.timeline = b.timeline.filter((e) => e.kind !== "released");
    } else {
      b.status = "released";
      push(b, "released");
      void api().merchant.release(b.arena.id).catch(() => {});
    }
    return structuredClone(queuedIfOffline(b));
  }, true);
}

export async function cancelBooking(id: string) {
  return net(() => {
    const b = bookingOf(id);
    b.status = "cancelled";
    if (b.paid) b.refund = { amount: b.price.total, status: "pending", reasonLine: en.cancel.ownerCancelled };
    push(b, "cancelled");
    return structuredClone(queuedIfOffline(b));
  }, true);
}

export async function blockPlayer(playerId: string) {
  return net(() => { state.blockedPlayers.add(playerId); return [...state.blockedPlayers]; }, true);
}
export const isBlocked = (playerId: string) => state.blockedPlayers.has(playerId);

/** A walk-in: the arena goes live everywhere (the real markInUse) and the owner's day gets a block for it. */
export async function walkIn(arenaId: string, minutes: number, name: string, now: number) {
  const a = arenaOf(arenaId);
  // An arena published on this phone isn't in the mock API yet: its walk-in lives in the owner's day only.
  if (!is("offline") && OWNER_ARENAS.some((x) => x.id === arenaId)) await api().merchant.markInUse(arenaId, minutes);
  else await wait(300);
  const start = new Date(now).toISOString();
  const end = new Date(now + minutes * 60_000).toISOString();
  const b: OwnerBooking = {
    id: `wi_${now}`,
    code: `ARN-${(now % 1e6).toString(36).toUpperCase().slice(-4)}`,
    arena: arenaSummary(a),
    start,
    end,
    status: "live",
    source: "walk_in",
    paymentMode: "pay_at_venue",
    paid: false,
    price: priceBreakdown(Math.round((a.priceWeekday.amount * minutes) / 60), { online: false }),
    policy: a.cancellationPreset,
    players: 10,
    checkIn: { opensAt: start, closesAt: start, checkedInAt: start, confirmedByOwnerAt: start },
    player: { id: `walk_${now}`, name: name.trim() || en.merchant.lanes.walkIn },
    bookedFor: { kind: "me" },
    playerPhone: "",
    playerStrikes: 0,
    timeline: [{ at: start, kind: "walk_in" }],
  };
  state.bookings.set(b.id, queuedIfOffline(b));
  return structuredClone(b);
}

export interface OfflineBookingInput { arenaId: string; start: string; end: string; name: string; phone: string; priceKobo: number; note?: string }
export async function addOfflineBooking(input: OfflineBookingInput) {
  return net(() => {
    const a = arenaOf(input.arenaId);
    const s = Date.parse(input.start);
    const b: OwnerBooking = {
      id: `ph_${s}`,
      code: `ARN-${(s % 1e6).toString(36).toUpperCase().slice(-4)}`,
      arena: arenaSummary(a),
      start: input.start,
      end: input.end,
      status: "confirmed",
      source: "offline",
      paymentMode: "pay_at_venue",
      paid: false,
      price: priceBreakdown(input.priceKobo, { online: false }),
      policy: a.cancellationPreset,
      players: 10,
      checkIn: { opensAt: new Date(s - 15 * 60_000).toISOString(), closesAt: new Date(s + 15 * 60_000).toISOString() },
      player: { id: `ph_${s}`, name: input.name.trim() },
      bookedFor: { kind: "me" },
      playerPhone: input.phone,
      playerStrikes: 0,
      note: input.note?.trim() || undefined,
      timeline: [{ at: new Date().toISOString(), kind: "booked_phone" }],
    };
    state.bookings.set(b.id, queuedIfOffline(b));
    return structuredClone(b);
  }, true);
}

export async function createPaymentLink(bookingId: string) {
  return net(() => {
    const b = bookingOf(bookingId);
    const existing = state.links.get(bookingId);
    if (existing) return existing;
    const link = { ...paymentLinkFor(b), amount: b.price.slot };
    state.links.set(bookingId, link);
    if (!b.timeline.some((e) => e.kind === "link_sent")) push(b, "link_sent");
    return link;
  }, true);
}

/** The demo's "player pays": a few seconds after the link goes out, the payment lands (the real one is a webhook). */
export function sharePaymentLink(bookingId: string, afterMs = 6000) {
  setTimeout(() => {
    const link = state.links.get(bookingId);
    const b = state.bookings.get(bookingId);
    if (!link || !b || link.status === "paid") return;
    link.status = "paid";
    b.paid = true;
    push(b, "link_paid");
    state.notifications.unshift({ id: `mn_${Date.now()}`, kind: "link_paid", at: new Date().toISOString(), read: false, bookingId, arenaName: b.arena.name, player: b.player.name, amount: b.price.slot });
    void queryClient.invalidateQueries({ queryKey: ["m"] });
  }, afterMs);
}

export async function markRead(id: string) {
  const n = state.notifications.find((x) => x.id === id);
  if (n) n.read = true;
  return true;
}

export interface KycDraft { name: string; type: string; phone: string; email: string; address: string; nin: string; photo: boolean }
export async function submitKyc(_draft: KycDraft) {
  return net(() => { state.kycSubmitted = true; state.kycAt = merchantNowIso(); return true; }, true);
}
export async function buyBadge() {
  await wait(1500);
  if (is("server_error")) throw new ApiError("payment_failed");
  state.badge = badgeFromToday();
  return state.badge;
}

/** Another tab marked an arena in use or released it: mirror it in the owner's day. */
const ENDED = new Set<OwnerBooking["status"]>(["completed", "cancelled", "released", "no_show"]);
export function applyArenaEvent(e: RealtimeEvent) {
  if (e.type !== "arena.changed") return;
  const here = [...state.bookings.values()].filter((b) => b.arena.id === e.arenaId);
  const live = here.filter((b) => b.source === "walk_in" && b.status === "live");
  // A game already on here (a confirmed arrival sends this same event): no extra walk-in.
  const busy = here.some((b) => !ENDED.has(b.status) && (b.status === "live" || !!b.checkIn.confirmedByOwnerAt || !!b.checkIn.checkedInAt));
  if (e.state === "live" && e.liveUntil && !busy) {
    const a = bookableArenas().find((x) => x.id === e.arenaId);
    if (!a) return;
    const now = Date.now();
    const start = new Date(now).toISOString();
    state.bookings.set(`rt_${now}`, {
      id: `rt_${now}`, code: `ARN-RT`, arena: arenaSummary(a), start, end: e.liveUntil, status: "live", source: "walk_in", paymentMode: "pay_at_venue", paid: false,
      price: priceBreakdown(0, { online: false }), policy: a.cancellationPreset, players: e.liveCount, checkIn: { opensAt: start, closesAt: start, checkedInAt: start },
      player: { id: `rt_${now}`, name: en.merchant.lanes.walkIn }, bookedFor: { kind: "me" }, playerPhone: "", playerStrikes: 0, timeline: [{ at: start, kind: "walk_in" }],
    });
  } else if (e.state !== "live") {
    for (const b of live) { b.status = "completed"; b.end = new Date().toISOString(); }
  }
}

// ── The day as the screen reads it (no money is computed here; it formats what the API sent)
export type BookingState = LaneStatus | "cancelled";
export function bookingState(b: OwnerBooking, now: number): BookingState {
  if (b.status === "cancelled" || b.status === "released" || b.status === "no_show") return "cancelled";
  const end = Date.parse(b.end);
  if (b.status === "completed" || now >= end) return "completed";
  if (b.status === "live" || b.checkIn.confirmedByOwnerAt || b.checkIn.checkedInAt) return "live";
  if (now >= Date.parse(b.checkIn.closesAt)) return "late";
  if (now >= Date.parse(b.checkIn.opensAt)) return "checkin";
  return "confirmed";
}

export function toLaneBlocks(bookings: readonly OwnerBooking[], blocks: readonly ArenaBlock[], now: number): LaneBlock[] {
  const out: LaneBlock[] = [];
  for (const b of bookings) {
    const st = bookingState(b, now);
    if (st === "cancelled") continue;
    const meta = b.queued ? en.merchant.today.willSync : b.paid ? en.merchant.lanes.paid : naira(b.price.slot.amount);
    out.push({ id: b.id, arenaId: b.arena.id, start: b.start, end: b.end, source: b.source, label: b.player.name, meta, status: st });
  }
  for (const k of blocks) out.push({ id: k.id, arenaId: k.arenaId, start: k.start, end: k.end, source: "blocked", label: en.merchant.lanes.blocked[k.reason], status: "blocked" });
  return out;
}

export type Need = { kind: "release"; booking: OwnerBooking; minutesLate: number } | { kind: "paid"; booking: OwnerBooking };
/** What the owner must act on now: a late booking (release or confirm) and cash still owed on a game that's on. */
export function needsYou(bookings: readonly OwnerBooking[], now: number): Need[] {
  const out: Need[] = [];
  for (const b of bookings) {
    const st = bookingState(b, now);
    if (st === "late") out.push({ kind: "release", booking: b, minutesLate: Math.max(1, Math.floor((now - Date.parse(b.start)) / 60_000)) });
    else if (st === "live" && b.paymentMode === "pay_at_venue" && !b.paid && b.source !== "walk_in") out.push({ kind: "paid", booking: b });
  }
  return out;
}

export function todaySummary(bookings: readonly OwnerBooking[], now: number) {
  const states = bookings.map((b) => bookingState(b, now));
  return { bookings: states.filter((s) => s !== "cancelled").length, live: states.filter((s) => s === "live").length, toConfirm: needsYou(bookings, now).length };
}

/** The next booking on an arena after `now`, for the walk-in conflict line. */
export function nextBookingOn(bookings: readonly OwnerBooking[], arenaId: string, now: number) {
  return bookings
    .filter((b) => b.arena.id === arenaId && Date.parse(b.start) > now && bookingState(b, now) !== "cancelled")
    .sort((x, y) => x.start.localeCompare(y.start))[0];
}

// ── Query hooks
export const mk = {
  all: ["m"] as const,
  arenas: ["m", "arenas"] as const,
  today: ["m", "today"] as const,
  booking: (id: string) => ["m", "booking", id] as const,
  earnings: ["m", "earnings"] as const,
  alerts: ["m", "alerts"] as const,
  verification: ["m", "verification"] as const,
  link: (id: string) => ["m", "link", id] as const,
};
export const invalidateMerchant = () => queryClient.invalidateQueries({ queryKey: mk.all });

export const useOwnerArenas = () => useQuery({ queryKey: mk.arenas, queryFn: ownerArenas, staleTime: Infinity });
export const useToday = () => useQuery({ queryKey: mk.today, queryFn: todayBookings });
export const useOwnerBooking = (id: string) => useQuery({ queryKey: mk.booking(id), queryFn: () => ownerBooking(id), enabled: !!id });
export const useEarnings = () => useQuery({ queryKey: mk.earnings, queryFn: earnings });
export const useAlerts = () => useQuery({ queryKey: mk.alerts, queryFn: notifications });
export const useVerification = () => useQuery({ queryKey: mk.verification, queryFn: verification });
export const usePaymentLink = (bookingId: string, live: boolean) => useQuery({ queryKey: mk.link(bookingId), queryFn: () => paymentLink(bookingId), enabled: !!bookingId, refetchInterval: live ? 2000 : false });

/** One mutation shape for every owner action: run, then refresh everything merchant. */
export function useOwnerAction<A extends unknown[], R>(fn: (...args: A) => Promise<R>, onDone?: (r: R, ...args: A) => void) {
  return useMutation({
    mutationFn: (args: A) => fn(...args),
    onSuccess: (r, args) => {
      // The changed booking goes straight into the day, so the row moves with its toast; the refetch then settles takings.
      if (isBooking(r)) queryClient.setQueryData<TodayData>(mk.today, (d) => d && { ...d, bookings: d.bookings.map((b) => (b.id === r.id ? r : b)) });
      void invalidateMerchant();
      onDone?.(r, ...args);
    },
  });
}
function isBooking(r: unknown): r is OwnerBooking {
  return !!r && typeof r === "object" && "id" in r && "arena" in r && "checkIn" in r;
}

/** A toast's Undo: the reverse call, then the screens refresh. Plain function, so an action can name it inside its own onDone. */
export const undoAction = <A extends unknown[]>(fn: (...args: A) => Promise<unknown>, ...args: A) => () => { void fn(...args).then(() => invalidateMerchant()); };
