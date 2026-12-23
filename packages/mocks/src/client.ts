// The mock adapter: the whole ApiClient on fixtures, with real latency, the BRD rules and every scenario. The demo runs on this;
// the front-end team swaps it for createHttpClient at the app root and nothing else changes.
import { ApiError, type ApiClient, type Arena, type Booking, type Hold, type PlayerPrefs, type RealtimeEvent, type Slot } from "@arena/api";
import { arenaSummary, ARENAS, ME, demoBooking } from "./fixtures";
import { teamSummaries } from "./teams";
import { HOLD_MINUTES, afterNoShow, priceBreakdown, refundPreview } from "./rules";
import { emit, startAmbient, subscribe } from "./realtime";
import { is } from "./scenarios";
import { OWNER_REFERRAL_HISTORY, PLAYER_REFERRAL_HISTORY } from "./fixtures.referral";

/** Arenas per page of `arenas.search` when the caller sets no `limit`. */
const PAGE = 8;

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** The player's preferences (P05), kept in module memory for the session like the backend would keep them on the user. */
let prefs: PlayerPrefs | undefined;

/** Every call goes through here: latency, then the network scenarios. */
async function net<T>(fn: () => T | Promise<T>): Promise<T> {
  await wait(is("slow_network") ? 3000 + Math.random() * 2000 : 250 + Math.random() * 650);
  if (is("offline")) throw new ApiError("offline");
  if (is("server_error")) throw new ApiError("server_error");
  return fn();
}

const pad = (n: number) => String(n).padStart(2, "0");
// Everything is on the Lagos clock (UTC+1 all year), whatever timezone the demo device is in.
const lagos = (d: Date) => new Date(d.getTime() + 36e5);
const ymd = (d: Date) => { const l = lagos(d); return `${l.getUTCFullYear()}-${pad(l.getUTCMonth() + 1)}-${pad(l.getUTCDate())}`; };
const at = (date: string, hhmm: string) => new Date(`${date}T${hhmm}:00+01:00`);
const isWeekend = (d: Date) => [0, 6].includes(lagos(d).getUTCDay());

/** A stable pseudo-random number in [0, 1) from a string, so the same arena and day always show the same taken hours. */
function seeded(key: string): number {
  let h = 2166136261;
  for (let i = 0; i < key.length; i++) h = Math.imul(h ^ key.charCodeAt(i), 16777619);
  return ((h >>> 0) % 1000) / 1000;
}

export interface MockOptions {
  /** Start the ambient Live changes (off in tests and screenshots). */
  ambient?: boolean;
}

export function createMockClient(opts: MockOptions = {}): ApiClient {
  const arenas = new Map<string, Arena>(ARENAS.map((a) => [a.id, structuredClone(a)]));
  const holds = new Map<string, Hold>();
  const bookings = new Map<string, Booking>();
  let standing = { ...ME.standing };

  const seedBookings = () => {
    bookings.clear();
    if (is("new_user") || is("empty_everything")) return;
    const b = demoBooking(arenas.get(ARENAS[0]!.id)!);
    if (is("owner_cancelled_booking")) {
      b.status = "cancelled";
      b.refund = { amount: b.price.total, status: "pending", reasonLine: "The arena cancelled, so you get everything back" };
    }
    bookings.set(b.id, b);
  };
  seedBookings();
  if (is("strike_1")) standing = { ...standing, strikesIn30Days: 1, strikesClearOn: new Date(Date.now() + 23 * 864e5).toISOString() };
  if (is("prepay_required")) standing = { ...standing, strikesIn30Days: 2, strikesClearOn: new Date(Date.now() + 9 * 864e5).toISOString(), prepayRequiredUntil: new Date(Date.now() + 60 * 864e5).toISOString() };
  if (is("blocked_by_arena")) standing = { ...standing, blockedByArenaIds: [ARENAS[0]!.id] };

  if (opts.ambient) {
    startAmbient((): RealtimeEvent | undefined => {
      const list = [...arenas.values()].filter((a) => a.state !== "closed");
      const a = list[Math.floor(Math.random() * list.length)];
      if (!a) return undefined;
      const goLive = a.state !== "live";
      Object.assign(a, goLive ? { state: "live", status: "live", liveCount: 6 + Math.floor(Math.random() * 6) } : { state: "available", status: "available", liveCount: 0 });
      return { type: "arena.changed", arenaId: a.id, status: a.status, state: a.state, liveCount: a.liveCount };
    });
  }

  const getArena = (id: string) => {
    const a = arenas.get(id);
    if (!a) throw new ApiError("not_found");
    return a;
  };

  return {
    auth: {
      // Demo rules (owner, 22 Dec 2026, 14:10: passwords, no codes): any password of 8 or more characters makes an
      // account, and any password logs in. The failures stay reachable through the password_wrong, account_exists and
      // provider_cancelled scenarios. Apple, Google and Facebook return the sample player's name, ready to confirm.
      signUp: (_id, password) =>
        net(() => {
          if (password.length < 8) throw new ApiError("password_weak");
          if (is("account_exists")) throw new ApiError("account_exists");
          return { token: "mock-token", user: { ...ME, name: "", standing, prefs } };
        }),
      logIn: (_id, password) =>
        net(() => {
          if (is("password_wrong") || !password) throw new ApiError("password_wrong");
          return { token: "mock-token", user: { ...ME, standing, prefs } };
        }),
      withProvider: () =>
        net(() => {
          if (is("provider_cancelled")) throw new ApiError("provider_cancelled");
          return { token: "mock-token", user: { ...ME, standing, prefs }, isNew: !is("returning_user") };
        }),
      requestPasswordReset: () => net(() => undefined),
      resetPassword: (_token, password) =>
        net(() => {
          if (password.length < 8) throw new ApiError("password_weak");
          return { token: "mock-token", user: { ...ME, standing, prefs } };
        }),
      me: () => net(() => (is("new_user") ? { ...ME, name: "", standing, prefs, teams: teamSummaries() } : { ...ME, standing, prefs, teams: teamSummaries() })),
      savePrefs: (next) =>
        net(() => {
          prefs = structuredClone(next);
          return { ...ME, standing, prefs };
        }),
    },

    arenas: {
      search: (q) =>
        net(() => {
          if (is("empty_everything")) return { items: [] };
          let items = [...arenas.values()];
          if (q.sport) items = items.filter((a) => a.sport === q.sport);
          if (q.text) {
            const t = q.text.toLowerCase();
            items = items.filter((a) => `${a.name} ${a.venueName ?? ""} ${a.area}`.toLowerCase().includes(t));
          }
          const live = (a: Arena) => (a.status === "live" ? 0 : a.status === "available" ? 1 : 2);
          const by = q.sort ?? "now";
          items.sort((x, y) =>
            by === "price" ? x.priceFrom.amount - y.priceFrom.amount
            : by === "rating" ? y.rating.avg - x.rating.avg
            : by === "distance" ? (x.distanceKm ?? 0) - (y.distanceKm ?? 0)
            : live(x) - live(y) || (x.distanceKm ?? 0) - (y.distanceKm ?? 0),
          );
          // Cursor paging, as the real endpoint does: `next` is where the following page starts, absent on the last page.
          const from = Number(q.cursor ?? 0) || 0;
          const size = Math.min(Math.max(q.limit ?? PAGE, 1), 50);
          const end = from + size;
          return end < items.length ? { items: items.slice(from, end), next: String(end) } : { items: items.slice(from) };
        }),
      get: (id) => net(() => getArena(id)),
      availability: (arenaId, date, durationMin) =>
        net(() => {
          const a = getArena(arenaId);
          const day = at(date, "00:00");
          const price = isWeekend(day) ? a.priceWeekend : a.priceWeekday;
          const now = new Date();
          const [fromH = 6] = a.openFrom.split(":").map(Number);
          const [tillH = 23] = a.openTill.split(":").map(Number);
          const step = Math.max(60, durationMin);
          const slots: Slot[] = [];
          for (let h = fromH; h + step / 60 <= tillH; h += 1) {
            const start = at(date, `${pad(h)}:00`);
            const end = new Date(start.getTime() + step * 60000);
            let state: Slot["state"] = seeded(`${arenaId}${date}${h}`) < 0.3 ? "taken" : "free";
            if (end <= now) state = "past";
            else if (start <= now && a.state === "live") state = "live";
            if (is("empty_everything") && state === "free") state = "taken";
            slots.push({ arenaId, start: start.toISOString(), end: end.toISOString(), state, price: { amount: price.amount * (step / 60), currency: "NGN" } });
          }
          return slots;
        }),
    },

    bookings: {
      hold: (slot, bookFor = { kind: "me" }) =>
        net(() => {
          const team = bookFor.kind === "team" ? teamSummaries().find((t) => t.id === bookFor.teamId) : undefined;
          if (bookFor.kind === "team" && !team) throw new ApiError("not_found");
          if (standing.blockedByArenaIds.includes(slot.arenaId)) throw new ApiError("blocked_by_arena");
          if (is("slot_conflict_realtime")) throw new ApiError("slot_taken");
          const a = getArena(slot.arenaId);
          const hours = (new Date(slot.end).getTime() - new Date(slot.start).getTime()) / 36e5;
          const slotKobo = (isWeekend(new Date(slot.start)) ? a.priceWeekend : a.priceWeekday).amount * hours;
          const ms = is("hold_expiring") ? 65000 : HOLD_MINUTES * 60000;
          const hold: Hold = {
            id: `hold_${Date.now()}`,
            slot: { ...slot, state: "held_by_me", price: { amount: slotKobo, currency: "NGN" } },
            price: priceBreakdown(slotKobo, { online: a.paymentMode === "prepay" || standing.strikesIn30Days >= 2 }),
            expiresAt: new Date(Date.now() + ms).toISOString(),
            bookedFor: team ? { kind: "team", team } : { kind: "me" },
          };
          holds.set(hold.id, hold);
          return hold;
        }),
      pay: (holdId) =>
        net(() => {
          const h = holds.get(holdId);
          if (!h || is("hold_expired") || new Date(h.expiresAt) < new Date()) throw new ApiError("hold_expired");
          return { authorizationUrl: `https://checkout.paystack.com/mock-${holdId}`, reference: `ref_${holdId}` };
        }),
      confirmPayment: (holdId) =>
        net(() => {
          if (is("payment_failed")) throw new ApiError("payment_failed");
          const h = holds.get(holdId);
          if (!h) throw new ApiError("hold_expired");
          const b = demoBooking(getArena(h.slot.arenaId), { start: h.slot.start, end: h.slot.end, price: h.price, paid: true, paymentMode: "prepay", bookedFor: h.bookedFor });
          if (is("late_payment_refund")) {
            b.status = "cancelled";
            b.refund = { amount: h.price.total, status: "pending", reasonLine: "Someone else booked this slot first, so your payment is on its way back" };
          }
          bookings.set(b.id, b);
          holds.delete(holdId);
          emit({ type: "booking.changed", bookingId: b.id, status: b.status });
          return b;
        }),
      confirmPayAtVenue: (holdId) =>
        net(() => {
          if (standing.strikesIn30Days >= 2) throw new ApiError("prepay_required");
          const h = holds.get(holdId);
          if (!h) throw new ApiError("hold_expired");
          const b = demoBooking(getArena(h.slot.arenaId), { start: h.slot.start, end: h.slot.end, price: h.price, paid: false, paymentMode: "pay_at_venue", bookedFor: h.bookedFor });
          bookings.set(b.id, b);
          holds.delete(holdId);
          return b;
        }),
      list: (filter) =>
        net(() => {
          const now = Date.now();
          const all = [...bookings.values()].sort((x, y) => x.start.localeCompare(y.start));
          if (filter === "all") return all;
          return all.filter((b) => (filter === "upcoming" ? new Date(b.end).getTime() > now && b.status !== "cancelled" : new Date(b.end).getTime() <= now || b.status === "cancelled"));
        }),
      get: (id) =>
        net(() => {
          const b = bookings.get(id);
          if (!b) throw new ApiError("not_found");
          return b;
        }),
      refundPreview: (id) =>
        net(() => {
          const b = bookings.get(id);
          if (!b) throw new ApiError("not_found");
          const hoursBefore = (new Date(b.start).getTime() - Date.now()) / 36e5;
          return refundPreview({ totalKobo: b.price.total.amount, paid: b.paid, preset: b.policy, hoursBefore, cancelledBy: "player" });
        }),
      cancel: (id) =>
        net(() => {
          const b = bookings.get(id);
          if (!b) throw new ApiError("not_found");
          b.status = "cancelled";
          emit({ type: "booking.changed", bookingId: b.id, status: b.status });
          return b;
        }),
      checkIn: (id) =>
        net(() => {
          if (is("location_denied")) throw new ApiError("location_denied");
          if (is("checkin_too_early")) throw new ApiError("checkin_too_early");
          if (is("checkin_far")) throw new ApiError("checkin_far");
          if (is("checkin_closed")) {
            const b = bookings.get(id);
            if (b && b.paymentMode === "pay_at_venue") {
              const s = afterNoShow({ paymentMode: b.paymentMode, strikesIn30Days: standing.strikesIn30Days });
              standing = { ...standing, strikesIn30Days: s.strikes as 0 | 1 | 2, strikesClearOn: standing.strikesClearOn ?? new Date(Date.now() + 30 * 864e5).toISOString() };
            }
            throw new ApiError("checkin_closed");
          }
          const b = bookings.get(id);
          if (!b) throw new ApiError("not_found");
          b.status = "live";
          b.checkIn.checkedInAt = new Date().toISOString();
          return b;
        }),
    },

    merchant: {
      markInUse: (arenaId, minutes) =>
        net(() => {
          const a = getArena(arenaId);
          Object.assign(a, { state: "live", status: "live", liveCount: Math.max(a.liveCount, 10), liveUntil: new Date(Date.now() + minutes * 60000).toISOString() });
          emit({ type: "arena.changed", arenaId, status: a.status, state: a.state, liveCount: a.liveCount, liveUntil: a.liveUntil });
          return a;
        }),
      release: (arenaId) =>
        net(() => {
          const a = getArena(arenaId);
          Object.assign(a, { state: "available", status: "available", liveCount: 0, liveUntil: undefined });
          emit({ type: "arena.changed", arenaId, status: a.status, state: a.state, liveCount: 0 });
          return a;
        }),
      // The owners this owner invited, newest first. A new owner (and the empty world) has none. One page: the mock has no more.
      referralHistory: () => net(() => ({ items: is("new_user") || is("empty_everything") || is("merchant_new") ? [] : structuredClone(OWNER_REFERRAL_HISTORY) })),
    },

    referral: {
      // The friends this player invited, newest first. A new player has none.
      history: () => net(() => ({ items: is("new_user") || is("empty_everything") ? [] : structuredClone(PLAYER_REFERRAL_HISTORY) })),
    },

    realtime: { subscribe },
  };
}

export { arenaSummary, ymd };
