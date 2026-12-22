// TODO(api): the ApiClient (packages/api/src/client.ts) has no owner endpoints yet. The backend must add these, and
// this file then becomes thin calls on `api().merchant` (HANDOFF.md §3 lists them with their proposed paths):
//   GET    /merchant/me                                          owner(): the signed-in owner, their venue and arenas
//   GET    /merchant/overview?date=YYYY-MM-DD                    overview(): the KPI row with its 7-day series and last-week deltas
//   GET    /merchant/needs-you                                   needsYou(): late check-ins, cash to collect, links waiting, reviews, the badge
//   GET    /merchant/bookings?date=YYYY-MM-DD                    bookingsOnDay(date): { bookings, blocks }
//   GET    /merchant/bookings?from=YYYY-MM-DD&to=YYYY-MM-DD      bookingsInWeek(monday)
//   GET    /merchant/bookings/:id                                ownerBooking(id)
//   POST   /merchant/bookings/:id/arrival                        confirmArrival(id)
//   POST   /merchant/bookings/:id/paid  (+ DELETE)               markPaid(id, paid)
//   POST   /merchant/bookings/:id/release  (+ DELETE to undo)    releaseBooking(id, undo)
//   POST   /merchant/bookings/:id/cancel                         cancelBooking(id)        (full refund; the owner pays the Paystack fee)
//   POST   /merchant/bookings                                    addOfflineBooking(input) (phone bookings; pay at the venue)
//   POST   /merchant/payment-links/:bookingId/resend             resendPaymentLink(bookingId)
//   POST   /merchant/players/:id/block                           blockPlayer(playerId)
//   GET    /merchant/arenas                                      ownerArenas(): each with `listed` (Show in search) and `fillRate` this week
//   PATCH  /merchant/arenas  {ids, listed}                       setListed(ids, listed)
//   GET    /merchant/availability                                availability(): weekly hours, one-offs and blackout dates per arena
//   PUT    /merchant/availability                                publishAvailability(items)
//   GET    /merchant/policies                                    policies(): payment mode and cancellation preset per arena, the change log,
//                                                                            and the worked refund examples (money is never computed on the client)
//   PUT    /merchant/arenas/:id/policies                         savePolicies(arenaId, next)
//   GET    /merchant/payouts                                     payouts(): balance, account, history with line items
//   PUT    /merchant/payouts/account                             savePayoutAccount(account)
//   GET    /merchant/payouts/:id/statement.csv                   statement(id)
//   GET    /merchant/tournaments                                 ownerTournaments()
//   realtime "merchant:<ownerId>" must carry booking.changed and payment events for the owner's bookings.
// Until then this module serves @arena/mocks fixtures with the mock client's latency and network scenarios, kept in
// memory for the session so an action sticks across screens. Offline, reads fail with `offline` (the screens keep what
// they had and say so) and writes apply locally with `queued`.
import { useMutation, useQuery } from "@tanstack/react-query";
import { ApiError, type Arena, type BookingSource, type CancellationPreset, type Money, type PaymentMode, type RealtimeEvent } from "@arena/api";
import {
  ANALYTICS, AVAILABILITY, BADGE, BALANCE, OWNER, OWNER_ARENAS, OWNER_BLOCKS, OWNER_REVIEWS, OWNER_TOURNAMENTS, PAYOUTS, POLICY_LOG, SETTINGS,
  arenaSummary, bookingsOn, dayFrom, earnings as earningsOf, is, priceBreakdown, refundShare, showcase, weekOf, weekdayOf,
  type ArenaAvailability, type ArenaBlock, type OwnerBooking, type OwnerTournament, type Payout, type PayoutMethod, type PolicyChange,
} from "@arena/mocks";
import { api } from "@/lib/api";
import { queryClient } from "@/lib/query";

export const TODAY = showcase.TODAY;
export const ownerId = OWNER.id;

// ── Session state (the mock's database)
const state = {
  days: new Map<string, OwnerBooking[]>(),
  blocks: [...OWNER_BLOCKS] as ArenaBlock[],
  listed: new Map<string, boolean>(OWNER_ARENAS.map((a) => [a.id, true])),
  availability: new Map<string, ArenaAvailability>(AVAILABILITY.map((a) => [a.arenaId, structuredClone(a)])),
  policies: new Map<string, ArenaPolicies>(OWNER_ARENAS.map((a) => [a.id, { paymentMode: a.paymentMode, cancellationPreset: a.cancellationPreset }])),
  policyLog: [...POLICY_LOG],
  payouts: PAYOUTS.map((p) => structuredClone(p)),
  account: { ...BALANCE.method },
  blockedPlayers: new Set<string>(),
  linksResent: new Set<string>(),
};

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
/** Latency and the network scenarios, as the mock client does them. Writes still land while offline, marked `queued`. */
async function net<T>(fn: () => T, write = false): Promise<T> {
  await wait(is("slow_network") ? 3000 + Math.random() * 2000 : 250 + Math.random() * 400);
  if (is("server_error")) throw new ApiError("server_error");
  if (is("offline") && !write) throw new ApiError("offline");
  return fn();
}
const queuedIfOffline = <T extends { queued?: boolean }>(x: T): T => {
  if (is("offline")) x.queued = true;
  else delete x.queued;
  return x;
};
const empty = () => is("empty_everything");

/** The bookings of one day, seeded from the fixtures the first time the day is asked for. */
function day(date: string): OwnerBooking[] {
  let list = state.days.get(date);
  if (!list) {
    list = bookingsOn(date).map((b) => structuredClone(b));
    state.days.set(date, list);
  }
  return list;
}
const arenaOf = (id: string) => {
  const a = OWNER_ARENAS.find((x) => x.id === id);
  if (!a) throw new ApiError("not_found");
  return a;
};
const findBooking = (id: string) => {
  for (const list of state.days.values()) {
    const b = list.find((x) => x.id === id);
    if (b) return b;
  }
  throw new ApiError("not_found");
};
const ENDED = new Set<OwnerBooking["status"]>(["completed", "cancelled", "released", "no_show"]);
const counts = (b: OwnerBooking) => !["cancelled", "released", "no_show"].includes(b.status);
const minutesOf = (b: OwnerBooking) => (Date.parse(b.end) - Date.parse(b.start)) / 60_000;

// ── Reads
export interface Owner { id: string; name: string; venue: string; verified: boolean; arenas: Arena[] }
export async function owner(): Promise<Owner> {
  return net(() => ({
    id: OWNER.id,
    name: SETTINGS.contacts[0]?.name ?? OWNER.name,
    venue: OWNER.name,
    verified: !(is("merchant_unverified") || is("merchant_pending") || is("merchant_rejected")),
    arenas: empty() ? [] : OWNER_ARENAS.map((a) => structuredClone(a)),
  }));
}

export type ArenaListingStatus = "active" | "pending" | "suspended";
export interface OwnerArena extends Arena { listed: boolean; listingStatus: ArenaListingStatus; fillRate: number }
/** Open minutes in one week for an arena, from its weekly hours less its blocked hours. */
function openMinutesPerWeek(arenaId: string): number {
  const a = state.availability.get(arenaId);
  if (!a) return 0;
  return a.weekly.reduce((t, h) => t + (h.kind === "open" ? h.end - h.start : -(h.end - h.start)), 0);
}
function fillRate(arenaId: string, week: string[]): number {
  const open = openMinutesPerWeek(arenaId);
  if (!open) return 0;
  const booked = week.reduce((t, d) => t + day(d).filter((b) => b.arena.id === arenaId && counts(b)).reduce((s, b) => s + minutesOf(b), 0), 0);
  return Math.min(1, booked / open);
}
export async function ownerArenas(): Promise<OwnerArena[]> {
  return net(() => {
    if (empty()) return [];
    const week = weekOf(TODAY);
    const pending = is("merchant_unverified") || is("merchant_pending") || is("merchant_rejected");
    return OWNER_ARENAS.map((a) => ({
      ...structuredClone(a),
      listed: state.listed.get(a.id) ?? true,
      listingStatus: a.state === "closed" ? "suspended" : pending ? "pending" : "active",
      fillRate: fillRate(a.id, week),
    }));
  });
}

export interface Kpi { value: number; delta: number; series: number[] }
export interface Overview {
  bookingsToday: Kpi;
  /** 0 to 1 for the week so far, with last week's figure for the delta. */
  fill: Kpi;
  earnings: { value: Money; deltaPct: number; series: number[] };
  noShow: Kpi;
}
export async function overview(): Promise<Overview> {
  return net(() => {
    if (empty()) {
      const zero = { value: 0, delta: 0, series: [0, 0, 0, 0, 0, 0, 0] };
      return { bookingsToday: zero, fill: zero, earnings: { value: { amount: 0, currency: "NGN" }, deltaPct: 0, series: zero.series }, noShow: zero };
    }
    const count = (d: string) => day(d).filter(counts).length;
    const last7 = Array.from({ length: 7 }, (_, i) => dayFrom(i - 6));
    const thisWeek = weekOf(TODAY);
    const lastWeek = weekOf(dayFrom(-7));
    const fillOf = (week: string[]) => OWNER_ARENAS.reduce((t, a) => t + fillRate(a.id, week), 0) / Math.max(1, OWNER_ARENAS.length);
    const gross = (days: string[]) => days.reduce((t, d) => t + day(d).filter((b) => counts(b) && b.paid).reduce((s, b) => s + b.price.slot.amount, 0), 0);
    const e = earningsOf(day(TODAY));
    const lastGross = gross(lastWeek);
    const thisGross = e.week.amount;
    return {
      bookingsToday: { value: count(TODAY), delta: count(TODAY) - count(dayFrom(-7)), series: last7.map(count) },
      fill: { value: fillOf(thisWeek), delta: fillOf(thisWeek) - fillOf(lastWeek), series: last7.map((d) => Math.min(1, fillOf([d]) * 7)) },
      earnings: { value: e.week, deltaPct: lastGross ? Math.round(((thisGross - lastGross) / lastGross) * 100) : 0, series: e.days.map((d) => d.amount.amount) },
      noShow: { value: ANALYTICS.noShow.rate, delta: ANALYTICS.noShow.rate - 0.05, series: ANALYTICS.noShow.weekly.slice(-7).map((n) => n / 100) },
    };
  });
}

export type Need =
  | { kind: "release"; booking: OwnerBooking; minutesLate: number }
  | { kind: "unpaid"; booking: OwnerBooking }
  | { kind: "link"; booking: OwnerBooking }
  | { kind: "reviews"; count: number }
  | { kind: "badge"; days: number };
/** What the owner must act on now, at the given clock (the dashboard pins it to the showcase evening). */
export async function needsYou(now: number): Promise<Need[]> {
  return net(() => {
    if (empty()) return [];
    const out: Need[] = [];
    for (const b of day(TODAY)) {
      const st = bookingState(b, now);
      if (st === "late") out.push({ kind: "release", booking: structuredClone(b), minutesLate: Math.max(1, Math.floor((now - Date.parse(b.start)) / 60_000)) });
      else if (st === "live" && b.paymentMode === "pay_at_venue" && !b.paid && b.source !== "walk_in") out.push({ kind: "unpaid", booking: structuredClone(b) });
      else if (b.source === "payment_link" && !b.paid && st === "confirmed") out.push({ kind: "link", booking: structuredClone(b) });
    }
    const reviews = OWNER_REVIEWS.filter((r) => !r.reply).length;
    if (reviews) out.push({ kind: "reviews", count: reviews });
    const days = Math.ceil((Date.parse(BADGE.validTill) - now) / 864e5);
    if (days <= 90) out.push({ kind: "badge", days });
    return out;
  });
}

export interface DayData { bookings: OwnerBooking[]; blocks: ArenaBlock[] }
export async function bookingsOnDay(date: string): Promise<DayData> {
  return net(() => (empty() ? { bookings: [], blocks: [] } : { bookings: day(date).map((b) => structuredClone(b)), blocks: state.blocks.filter((k) => k.start.startsWith(date) || date === TODAY) }));
}
export async function bookingsInWeek(monday: string): Promise<DayData> {
  return net(() => {
    if (empty()) return { bookings: [], blocks: [] };
    const days = weekOf(monday);
    return { bookings: days.flatMap((d) => day(d).map((b) => structuredClone(b))), blocks: days.includes(TODAY) ? [...state.blocks] : [] };
  });
}
export const ownerBooking = (id: string) => net(() => structuredClone(findBooking(id)));

export async function availability(): Promise<ArenaAvailability[]> {
  return net(() => (empty() ? [] : OWNER_ARENAS.map((a) => structuredClone(state.availability.get(a.id)!))));
}

export interface ArenaPolicies { paymentMode: PaymentMode; cancellationPreset: CancellationPreset }
export interface PolicyExample { preset: CancellationPreset; total: Money; hours: number; back: Money }
export interface Policies { byArena: Record<string, ArenaPolicies>; log: PolicyChange[]; examples: Record<string, PolicyExample[]> }
/** The worked refund example per preset: a weekday booking at the arena's price, cancelled 6 hours before. */
function examplesFor(a: Arena): PolicyExample[] {
  const hours = 6;
  return (["flexible", "moderate", "strict"] as const).map((preset) => {
    const share = refundShare(preset, hours);
    return { preset, total: a.priceWeekday, hours, back: { amount: Math.round((a.priceWeekday.amount * share) / 100) * 100, currency: "NGN" } };
  });
}
export async function policies(): Promise<Policies> {
  return net(() => ({
    byArena: empty() ? {} : Object.fromEntries(OWNER_ARENAS.map((a) => [a.id, { ...state.policies.get(a.id)! }])),
    log: empty() ? [] : state.policyLog.map((l) => ({ ...l })).sort((x, y) => y.at.localeCompare(x.at)),
    examples: empty() ? {} : Object.fromEntries(OWNER_ARENAS.map((a) => [a.id, examplesFor(a)])),
  }));
}

export interface PayoutAccount { kind: PayoutMethod; bank: string; last4: string; holder: string }
export interface Payouts { balance: { pending: Money; nextPayoutAt: string; paidThisMonth: Money }; account: PayoutAccount; history: Payout[] }
export async function payouts(): Promise<Payouts> {
  return net(() => ({
    balance: empty() ? { pending: { amount: 0, currency: "NGN" }, nextPayoutAt: BALANCE.nextPayoutAt, paidThisMonth: { amount: 0, currency: "NGN" } } : { pending: BALANCE.pending, nextPayoutAt: BALANCE.nextPayoutAt, paidThisMonth: BALANCE.paidThisMonth },
    account: { ...state.account },
    history: empty() ? [] : state.payouts.map((p) => structuredClone(p)),
  }));
}

export const ownerTournaments = (): Promise<OwnerTournament[]> => net(() => (empty() ? [] : OWNER_TOURNAMENTS.filter((t) => t.ownerStatus !== "draft" && t.ownerStatus !== "cancelled").map((t) => structuredClone(t))));

// ── Writes
const push = (b: OwnerBooking, kind: OwnerBooking["timeline"][number]["kind"]) => b.timeline.push({ at: new Date().toISOString(), kind });

export async function confirmArrival(id: string) {
  return net(() => {
    const b = findBooking(id);
    const now = new Date().toISOString();
    b.checkIn.confirmedByOwnerAt = now;
    b.checkIn.checkedInAt ??= now;
    b.status = "live";
    push(b, "arrival_confirmed");
    const left = Math.max(5, Math.round((Date.parse(b.end) - Date.now()) / 60_000));
    if (!is("offline")) void api().merchant.markInUse(b.arena.id, left).catch(() => {});
    return structuredClone(queuedIfOffline(b));
  }, true);
}
export async function markPaid(id: string, paid: boolean) {
  return net(() => {
    const b = findBooking(id);
    b.paid = paid;
    if (paid) push(b, "marked_paid");
    else b.timeline = b.timeline.filter((e) => e.kind !== "marked_paid");
    return structuredClone(queuedIfOffline(b));
  }, true);
}
export async function releaseBooking(id: string, undo = false) {
  return net(() => {
    const b = findBooking(id);
    if (undo) {
      b.status = "confirmed";
      b.timeline = b.timeline.filter((e) => e.kind !== "released");
    } else {
      b.status = "released";
      push(b, "released");
      if (!is("offline")) void api().merchant.release(b.arena.id).catch(() => {});
    }
    return structuredClone(queuedIfOffline(b));
  }, true);
}
export async function cancelBooking(id: string) {
  return net(() => {
    const b = findBooking(id);
    b.status = "cancelled";
    if (b.paid) b.refund = { amount: b.price.total, status: "pending", reasonLine: "The arena cancelled, so you get everything back" };
    push(b, "cancelled");
    return structuredClone(queuedIfOffline(b));
  }, true);
}
export async function resendPaymentLink(bookingId: string) {
  return net(() => {
    const b = findBooking(bookingId);
    state.linksResent.add(bookingId);
    push(b, "link_sent");
    return structuredClone(queuedIfOffline(b));
  }, true);
}
export async function blockPlayer(playerId: string) {
  return net(() => { state.blockedPlayers.add(playerId); return [...state.blockedPlayers]; }, true);
}
export const isBlocked = (playerId: string) => state.blockedPlayers.has(playerId);

export interface OfflineBookingInput { arenaId: string; date: string; hhmm: string; hours: number; name: string; phone: string; paid: boolean }
export async function addOfflineBooking(input: OfflineBookingInput) {
  return net(() => {
    const a = arenaOf(input.arenaId);
    const start = showcase.at(input.date, input.hhmm);
    const s = Date.parse(start);
    const weekend = [0, 6].includes(weekdayOf(input.date));
    const rate = (weekend ? a.priceWeekend : a.priceWeekday).amount;
    const b: OwnerBooking = {
      id: `ph_${s}_${a.id}`,
      code: `ARN-${(Math.floor(s / 60_000) * 3 + a.id.charCodeAt(a.id.length - 1)).toString(36).toUpperCase().slice(-4).padStart(4, "0")}`,
      arena: arenaSummary(a),
      start,
      end: new Date(s + input.hours * 3_600_000).toISOString(),
      status: "confirmed",
      source: "offline",
      paymentMode: "pay_at_venue",
      paid: input.paid,
      price: priceBreakdown(rate * input.hours, { online: false }),
      policy: a.cancellationPreset,
      players: 10,
      checkIn: { opensAt: new Date(s - 15 * 60_000).toISOString(), closesAt: new Date(s + 15 * 60_000).toISOString() },
      player: { id: `ph_${s}`, name: input.name.trim() },
      bookedFor: { kind: "me" },
      playerPhone: input.phone,
      playerStrikes: 0,
      timeline: [{ at: new Date().toISOString(), kind: "booked_phone" }, ...(input.paid ? [{ at: new Date().toISOString(), kind: "marked_paid" as const }] : [])],
    };
    day(input.date).push(queuedIfOffline(b));
    return structuredClone(b);
  }, true);
}

export async function setListed(ids: string[], listed: boolean) {
  return net(() => { ids.forEach((id) => state.listed.set(id, listed)); return ids; }, true);
}

export async function publishAvailability(items: ArenaAvailability[]) {
  return net(() => { items.forEach((a) => state.availability.set(a.arenaId, structuredClone(a))); return items.map((a) => a.arenaId); }, true);
}

export async function savePolicies(arenaId: string, next: ArenaPolicies, by: string) {
  return net(() => {
    const was = state.policies.get(arenaId) ?? next;
    const at = new Date().toISOString();
    if (was.paymentMode !== next.paymentMode) state.policyLog.push({ id: `pc_${Date.now()}_p`, at, by, field: "payment", from: was.paymentMode, to: next.paymentMode });
    if (was.cancellationPreset !== next.cancellationPreset) state.policyLog.push({ id: `pc_${Date.now()}_c`, at, by, field: "cancellation", from: was.cancellationPreset, to: next.cancellationPreset });
    state.policies.set(arenaId, { ...next });
    return { ...next };
  }, true);
}

export async function savePayoutAccount(account: PayoutAccount) {
  return net(() => { state.account = { ...account }; return { ...account }; }, true);
}

/** A payout's statement as CSV text, for the browser to download. */
export async function statement(id: string): Promise<string> {
  return net(() => {
    const p = state.payouts.find((x) => x.id === id);
    if (!p) throw new ApiError("not_found");
    const rows = [["line", "count", "amount_kobo"], ...p.lines.map((l) => [l.kind, String(l.count ?? ""), String(l.amount.amount)]), ["total", "", String(p.amount.amount)]];
    return rows.map((r) => r.join(",")).join("\n");
  });
}

/** Another tab marked an arena in use or released it: mirror it in today's bookings. */
export function applyArenaEvent(e: RealtimeEvent) {
  if (e.type !== "arena.changed") return;
  const today = day(TODAY);
  const here = today.filter((b) => b.arena.id === e.arenaId);
  const live = here.filter((b) => b.source === "walk_in" && b.status === "live");
  const busy = here.some((b) => !ENDED.has(b.status) && (b.status === "live" || !!b.checkIn.confirmedByOwnerAt || !!b.checkIn.checkedInAt));
  if (e.state === "live" && e.liveUntil && !busy) {
    const a = OWNER_ARENAS.find((x) => x.id === e.arenaId);
    if (!a) return;
    const now = Date.now();
    const start = new Date(now).toISOString();
    today.push({
      id: `rt_${now}`, code: "ARN-RT", arena: arenaSummary(a), start, end: e.liveUntil, status: "live", source: "walk_in", paymentMode: "pay_at_venue", paid: false,
      price: priceBreakdown(0, { online: false }), policy: a.cancellationPreset, players: e.liveCount, checkIn: { opensAt: start, closesAt: start, checkedInAt: start },
      player: { id: `rt_${now}`, name: "Walk-in" }, bookedFor: { kind: "me" }, playerPhone: "", playerStrikes: 0, timeline: [{ at: start, kind: "walk_in" }],
    });
  } else if (e.state !== "live") {
    for (const b of live) { b.status = "completed"; b.end = new Date().toISOString(); }
  }
}

// ── The day as the screens read it (no money is computed here; it formats what the API sent)
export type BookingState = "confirmed" | "checkin" | "late" | "live" | "completed" | "cancelled";
export function bookingState(b: OwnerBooking, now: number): BookingState {
  if (b.status === "cancelled" || b.status === "released" || b.status === "no_show") return "cancelled";
  const end = Date.parse(b.end);
  if (b.status === "completed" || now >= end) return "completed";
  if (b.status === "live" || b.checkIn.confirmedByOwnerAt || b.checkIn.checkedInAt) return "live";
  if (now >= Date.parse(b.checkIn.closesAt)) return "late";
  if (now >= Date.parse(b.checkIn.opensAt)) return "checkin";
  return "confirmed";
}
export const SOURCES: BookingSource[] = ["online", "offline", "walk_in", "payment_link"];

// ── Query hooks
export const mk = {
  all: ["m"] as const,
  owner: ["m", "owner"] as const,
  arenas: ["m", "arenas"] as const,
  overview: ["m", "overview"] as const,
  needs: (now: number) => ["m", "needs", now] as const,
  day: (date: string) => ["m", "day", date] as const,
  week: (monday: string) => ["m", "week", monday] as const,
  booking: (id: string) => ["m", "booking", id] as const,
  availability: ["m", "availability"] as const,
  policies: ["m", "policies"] as const,
  payouts: ["m", "payouts"] as const,
  tournaments: ["m", "tournaments"] as const,
};
export const invalidateMerchant = () => queryClient.invalidateQueries({ queryKey: mk.all });

export const useOwner = () => useQuery({ queryKey: mk.owner, queryFn: owner, staleTime: Infinity });
export const useOwnerArenas = () => useQuery({ queryKey: mk.arenas, queryFn: ownerArenas });
export const useOverview = () => useQuery({ queryKey: mk.overview, queryFn: overview });
export const useNeedsYou = (now: number) => useQuery({ queryKey: mk.needs(now), queryFn: () => needsYou(now) });
export const useDay = (date: string) => useQuery({ queryKey: mk.day(date), queryFn: () => bookingsOnDay(date) });
export const useWeek = (monday: string) => useQuery({ queryKey: mk.week(monday), queryFn: () => bookingsInWeek(monday) });
export const useOwnerBooking = (id: string | null) => useQuery({ queryKey: mk.booking(id ?? ""), queryFn: () => ownerBooking(id!), enabled: !!id });
export const useAvailability = () => useQuery({ queryKey: mk.availability, queryFn: availability });
export const usePolicies = () => useQuery({ queryKey: mk.policies, queryFn: policies });
export const usePayouts = () => useQuery({ queryKey: mk.payouts, queryFn: payouts });
export const useOwnerTournaments = () => useQuery({ queryKey: mk.tournaments, queryFn: ownerTournaments });

/** One mutation shape for every owner action: run, then refresh everything merchant. */
export function useOwnerAction<A extends unknown[], R>(fn: (...args: A) => Promise<R>, onDone?: (r: R, ...args: A) => void, onFail?: (e: unknown) => void) {
  return useMutation({
    mutationFn: (args: A) => fn(...args),
    onSuccess: (r, args) => {
      void invalidateMerchant();
      onDone?.(r, ...args);
    },
    onError: (e) => onFail?.(e),
  });
}
/** A toast's Undo: the reverse call, then the screens refresh. */
export const undoAction = <A extends unknown[]>(fn: (...args: A) => Promise<unknown>, ...args: A) => () => { void fn(...args).then(() => invalidateMerchant()); };

/** The error code of a failed query, for the state views. */
export const errorCode = (e: unknown) => (e instanceof ApiError ? e.code : "server_error");
