// The alerts the /push page sends, built from the demo world (@arena/mocks) with the team's own notification words:
// en.push (the pushes), en.notify (the brand's Live now) and en.merchant.alerts (the owner's Alerts screen). Player rows are
// the five types Profile switches (apps/mobile/src/features/account/data.ts); owner rows are the Alerts screen's kinds.
// Built once on the server, so every date and amount is fixed at build time and the page hydrates to the same text.
import type { Status } from "@arena/brand";
import type { PushBannerProps } from "@arena/ui-web";
import { en } from "@arena/copy";
import { arenaName, clock, km, naira, time, weekday, when } from "@arena/format";
import { ARENAS, ME, OWNER_BOOKINGS, OWNER_NOTIFICATIONS, PAYOUTS, priceBreakdown, refundPreview, showcase } from "@arena/mocks";

export type Audience = "players" | "owners";
export interface PushAlert {
  id: string;
  audience: Audience;
  /** The row's name: the Profile switch for players, the Alerts kind for owners. */
  label: string;
  line: string;
  /** Off until the player switches it on in Profile. */
  off?: boolean;
  status?: Status;
  title: string;
  body: string;
  action?: string;
  /** Where a tap goes: a route of the phone app, served at /phone. */
  href: string;
}

const P = en.pushPage;
const NOW = showcase.NOW;
const PHONE = "/phone";
/** "7 pm" never breaks across lines (docs/research/notifications.md). */
const keep = (text: string) => text.replace(/(\d) (am|pm)\b/g, "$1\u00a0$2");
const at = (iso: string) => `${when(iso, NOW)}, ${clock(iso)}`;
const arena = (id: string) => ARENAS.find((a) => a.id === id) ?? showcase.A.live;
const owner = (kind: (typeof OWNER_NOTIFICATIONS)[number]["kind"]) => OWNER_NOTIFICATIONS.find((n) => n.kind === kind)!;

export function buildAlerts(): PushAlert[] {
  const tonight = showcase.TONIGHT;
  const venue = showcase.A.live;
  const yaba = arena("arena_04");
  const padel = arena("arena_13");
  const semi = showcase.at(showcase.DAYS[4]!.date, "10:00");
  const types = en.account.alertTypes;

  const players: PushAlert[] = [
    { id: "p-bookings", audience: "players", label: types.bookings, line: P.players.lines.bookings, status: en.push.lockedIn.status, title: en.push.lockedIn.title(at(tonight.start)), body: en.push.lockedIn.body(venue.venueName ?? venue.name), action: P.players.actions.bookings, href: `${PHONE}/booking/${tonight.id}` },
    { id: "p-checkin", audience: "players", label: types.checkIn, line: P.players.lines.checkIn, status: en.push.checkIn.status, title: en.push.checkIn.title, body: en.push.checkIn.body(arenaName(venue), time("19:00")), action: P.players.actions.checkIn, href: `${PHONE}/booking/${tonight.id}/check-in` },
    { id: "p-live", audience: "players", label: types.live, line: P.players.lines.live, status: en.notify.liveNow.status, title: en.notify.liveNow.title, body: en.notify.liveNow.body(6, en.sport[yaba.sport].toLowerCase(), yaba.venueName ?? yaba.name, km(yaba.distanceKm ?? 2.8)), action: P.players.actions.live, href: `${PHONE}/arena/${yaba.id}` },
    { id: "p-tournaments", audience: "players", label: types.tournaments, line: P.players.lines.tournaments, title: en.push.result.title("3–1"), body: en.push.result.body(ME.teams?.[0]?.name ?? "Your team", `${en.tournaments.run.round(4)} on ${weekday(semi)}, ${clock(semi)}`), action: P.players.actions.tournaments, href: `${PHONE}/tournaments/t_1` },
    { id: "p-offers", audience: "players", label: types.offers, line: P.players.lines.offers, off: true, title: P.players.offer.title(en.sport[padel.sport], padel.area ?? "Ikoyi", naira(200_000)), body: P.players.offer.body, action: P.players.actions.offers, href: `${PHONE}/arena/${padel.id}` },
  ];

  const a = en.merchant.alerts;
  const booked = owner("new_booking");
  const cancelled = owner("cancellation");
  const review = owner("review");
  // The exact refund: the player cancels more than a day ahead at an arena on the moderate policy, so the slot comes back in full less the Paystack fee.
  const slot = showcase.at(showcase.DAYS[1]!.date, "19:00");
  const total = priceBreakdown(venue.priceWeekday.amount, { online: true }).total.amount;
  const refund = refundPreview({ totalKobo: total, paid: true, preset: "moderate", hoursBefore: (Date.parse(slot) - NOW.getTime()) / 36e5, cancelledBy: "player" }).youGetBack.amount;
  const game = OWNER_BOOKINGS.find((b) => b.code === tonight.code)!;

  const owners: PushAlert[] = [
    { id: "o-booking", audience: "owners", label: P.owners.labels.newBooking, line: P.owners.lines.newBooking, status: "booked", title: a.new_booking.title(booked.player ?? "", booked.arenaName ?? ""), body: a.new_booking.body(`${when(booked.time!, NOW)} · ${clock(booked.time!)}`), action: P.owners.actions.newBooking, href: `${PHONE}/merchant-booking/${booked.bookingId}` },
    { id: "o-cancel", audience: "owners", label: P.owners.labels.cancellation, line: P.owners.lines.cancellation, status: "closed", title: a.cancellation.title(cancelled.player ?? ""), body: P.owners.cancelled(naira(refund), cancelled.arenaName ?? "", at(slot)), href: `${PHONE}/alerts` },
    { id: "o-payout", audience: "owners", label: P.owners.labels.payout, line: P.owners.lines.payout, title: P.owners.payout(naira(PAYOUTS.find((p) => p.status === "paid")!.amount.amount)), body: a.admin.body, action: P.owners.actions.payout, href: `${PHONE}/earnings` },
    { id: "o-checkin", audience: "owners", label: P.owners.labels.checkIn, line: P.owners.lines.checkIn, title: P.owners.checkedIn.title(game.players), body: P.owners.checkedIn.body(game.arena.name, clock(game.start)), action: P.owners.actions.checkIn, href: `${PHONE}/merchant-booking/${game.id}` },
    { id: "o-review", audience: "owners", label: P.owners.labels.review, line: P.owners.lines.review, title: a.review.title(review.player ?? "", review.rating ?? 5), body: a.review.body(review.arenaName ?? ""), href: `${PHONE}/alerts` },
  ];

  return [...players, ...owners].map((x) => ({ ...x, title: keep(x.title), body: keep(x.body) }));
}

/** An alert as the lock screen draws it: "now" over the banner, one action when it has one. */
export const bannerOf = (a: PushAlert): PushBannerProps => ({
  app: en.brand.name, time: P.lock.now, title: a.title, body: a.body, status: a.status,
  actions: a.action ? [a.action] : undefined, href: a.href, newTab: P.newTab,
});
