// The /emails/ page's catalogue: every template, filled with the demo world (@arena/mocks), in the order the page shows
// them. Built once on the server, so every date and amount is fixed when the site is exported (as the push prototype).
// The same scenes as the rest of the prototype: tonight's game at Legends Court, Surulere 5s tomorrow, Tobi's code, the
// owner of Legends Court. The pictures and links point at this site ("" origin) so the page works wherever it's served;
// Copy HTML (EmailView.tsx) swaps in the full origin.
import { SHARE_BASE, shareImagePath, shareKindImagePath, type Booking, type ShareItem, type ShareKind } from "@arena/api";
import { emails as E, en } from "@arena/copy";
import {
  ARENAS,
  BADGE,
  BALANCE,
  BOOKING_MORE_UPCOMING,
  CARD_LAST4,
  ME,
  OWNER_ARENAS,
  OWNER_REFERRAL,
  OWNER_REFERRAL_HISTORY,
  PLAYER_REFERRAL,
  PLAYER_REFERRAL_HISTORY,
  REFERRAL_REWARD,
  SETTINGS,
  TOURNAMENTS,
  paystackFee,
  priceBreakdown,
  refundPreview,
  shareFallback,
  shareItems,
  showcase,
} from "@arena/mocks";
import type { Ctx, Email, ShareCard } from "./kit";
import * as T from "./templates";

export type Group = "account" | "waitlist" | "players" | "owners";
export const GROUPS: readonly Group[] = ["account", "waitlist", "players", "owners"];

export interface Entry {
  id: string;
  group: Group;
  name: string;
  to: string;
  when: string;
  email: Email;
}

const NOW = showcase.NOW;
const P = E.page.audience;
const MIN = 60_000;
const HOUR = 60 * MIN;
const DAY = 24 * HOUR;
const iso = (ms: number) => new Date(ms).toISOString();

/** Links and pictures on this site. The public website is still in design: its one live page is the coming-soon page. */
export const PREVIEW: Ctx = { assets: "", app: (route) => `/phone${route}`, web: (path) => path, site: () => "/coming-soon/", now: NOW };
/** Copy HTML: the same addresses, absolute, on the prototype site. Production swaps in https://arena.ng and the app's links. */
export const ORIGIN = SHARE_BASE;

/** A Paystack-style reference, steady for a seed ("PSK-7Q2K41"), as in the admin fixtures. */
function reference(seed: string): string {
  let h = 7;
  for (const ch of seed) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return `PSK-${h.toString(36).toUpperCase().padStart(6, "0").slice(-6)}`;
}

/** A Paystack-style payout reference ("PAY-4K7Q2X"), steady for a seed. */
const payoutRef = (seed: string) => reference(seed).replace("PSK-", "PAY-");

/** A slot's price split. Every booking is paid online (owner, 23 Dec 2026), so the flag is always on; the cast keeps this
 *  working if the rules drop it. */
const split = (slot: number) => (priceBreakdown as (kobo: number, opts: { online: boolean }) => ReturnType<typeof priceBreakdown>)(slot, { online: true });

/** A shared thing's own card: its picture from the build (or the kind's card) and its public page. */
function share(kind: ShareKind, id: string): ShareCard {
  const item: ShareItem = shareItems(kind).find((i) => i.id === id) ?? shareFallback(kind);
  return { image: item.built ? shareImagePath(item.kind, item.id, "og") : shareKindImagePath(item.kind, "og"), href: item.url, alt: item.alt };
}

/** A booking from the demo as the emails take it: what the player paid, check-in 15 minutes before. */
function bookingOf(b: Booking): T.BookingEmail {
  const full = ARENAS.find((a) => a.id === b.arena.id);
  return {
    id: b.id,
    code: b.code,
    arena: { id: b.arena.id, name: b.arena.name, venueName: b.arena.venueName, address: full?.address },
    start: b.start,
    end: b.end,
    players: b.players,
    total: b.price.total.amount,
    checkInOpens: b.checkIn.opensAt,
  };
}

// The waitlist sample is its own address, not the coming-soon form's placeholder: the emails don't lean on page copy.
const WAITLIST_SAMPLE = "tobi@example.com";

export function buildCatalog(ctx: Ctx = PREVIEW): Entry[] {
  const unsubscribe = `mailto:${E.chrome.help}?subject=${encodeURIComponent(E.chrome.unsubscribe)}`;
  const owner = SETTINGS.contacts[0]!;
  const ownerFirst = owner.name.split(" ")[0] ?? owner.name;
  const first = (name: string) => name.split(" ")[0] ?? name;

  // Players: tonight at Legends Court, tomorrow at Yaba, the padel game they cancelled, the team game the arena called off.
  const [tonight, tomorrow, padel] = showcase.BOOKINGS;
  const teamGame = BOOKING_MORE_UPCOMING.find((b) => b.id === "booking_team") ?? BOOKING_MORE_UPCOMING[0]!;
  const tb = bookingOf(tonight!);
  const pb = bookingOf(padel!);
  const padelArena = ARENAS.find((a) => a.id === padel!.arena.id);
  const policy = padelArena?.cancellationPreset ?? "moderate";
  // The exact refund the cancel screen showed: cancelled now, the slot days away. Every booking is paid online (owner, 23 Dec).
  const refund = refundPreview({ totalKobo: pb.total, paid: true, preset: policy, hoursBefore: (Date.parse(pb.start) - NOW.getTime()) / HOUR, cancelledBy: "player" } as Parameters<typeof refundPreview>[0]);

  // Tournaments: Surulere 5s (tomorrow, at Legends Court), Ikeja Christmas 5s (called off), Ikeja Winter League (over).
  const t1 = TOURNAMENTS.find((t) => t.id === "t_1")!;
  const t3 = TOURNAMENTS.find((t) => t.id === "t_3")!;
  const t5 = TOURNAMENTS.find((t) => t.id === "t_5")!;
  const venueOf = (arenaId: string) => {
    const a = ARENAS.find((x) => x.id === arenaId);
    return a ? (a.venueName ?? a.name) : "";
  };
  const team = ME.teams[0]!;
  const firstMatch = t1.rounds?.[0]?.matches.find((m) => m.a.name === t1.joinedAs || m.b.name === t1.joinedAs);
  const runnerUp = t5.standings?.[1];
  const badgeId = "streak_4";
  const awardItem = shareItems("award").find((i) => i.id === badgeId);
  const awardCard = awardItem?.card.kind === "award" ? awardItem.card : undefined;
  // The reward emails name the friend, so the entry is one that earned it (a name is only known once they've joined).
  const friend = PLAYER_REFERRAL_HISTORY.find((i) => i.stage === "earned" && i.name) ?? PLAYER_REFERRAL_HISTORY.find((i) => i.name);

  // Owners: Legends Court (Pitch A, B and C).
  const pitchC = OWNER_ARENAS[2] ?? OWNER_ARENAS[0]!;
  const pitchA = showcase.A.live;
  const newSlot = split(pitchC.priceWeekday.amount);
  const newStart = showcase.at(showcase.TODAY, "20:00");
  // A player cancels tomorrow's 7 pm more than a day ahead: as the push prototype's owner alert (features/push/alerts.ts).
  const cancelAt = showcase.at(showcase.DAYS[1]!.date, "19:00");
  const cancelPaid = split(pitchA.priceWeekday.amount).total.amount;
  const cancelBack = refundPreview({ totalKobo: cancelPaid, paid: true, preset: pitchA.cancellationPreset, hoursBefore: (Date.parse(cancelAt) - NOW.getTime()) / HOUR, cancelledBy: "player" } as Parameters<typeof refundPreview>[0]).youGetBack.amount;
  // Yesterday's games at Legends Court, paid out this morning (owner, 23 Dec 2026, 02:13: "Payout should happen everyday..
  // holding the money in escrow"): six hours across Pitch A, B and C, less ARENA's fee and Paystack's on each.
  const played = iso(NOW.getTime() - DAY);
  const [pa, pbt = pa, pc = pa] = OWNER_ARENAS;
  const games = [pa, pa, pa, pbt, pbt, pc].map((a) => a!.priceWeekday.amount);
  const gross = games.reduce((t, k) => t + k, 0);
  const commission = games.reduce((t, k) => t + (split(k).commission?.amount ?? 0), 0);
  const paystack = games.reduce((t, k) => t + paystackFee(k), 0);
  const referred = OWNER_REFERRAL_HISTORY.find((r) => r.stage === "earned" && r.name) ?? OWNER_REFERRAL_HISTORY.find((r) => r.name) ?? OWNER_REFERRAL_HISTORY[0]!;
  const [referredArena = referred.arena ?? ""] = (referred.arena ?? "").split(",");

  const entries: Omit<Entry, "email">[] = [];
  const emails: Email[] = [];
  const add = (group: Group, id: string, copy: { name: string; sent: string }, to: string, email: Email) => {
    entries.push({ id, group, name: copy.name, to, when: copy.sent });
    emails.push(email);
  };

  // ── Account
  add("account", "welcome-player", E.welcomePlayer, P.players, T.welcomePlayer({ firstName: first(ME.name) }, ctx));
  add("account", "welcome-owner", E.welcomeOwner, P.owners, T.welcomeOwner({ firstName: ownerFirst }, ctx));
  add("account", "reset", E.reset, P.both, T.reset({ email: owner.email ?? E.chrome.help, link: ctx.app(`/reset-password?token=${reference("reset").slice(4)}`) }, ctx));
  add("account", "password-changed", E.passwordChanged, P.both, T.passwordChanged({ at: iso(NOW.getTime() - 2 * MIN), resetLink: ctx.app("/reset-password") }, ctx));

  // ── Waitlist
  add("waitlist", "waitlist-joined", E.waitlistJoined, P.waitlist, T.waitlistJoined({ email: WAITLIST_SAMPLE, role: "play", unsubscribe }, ctx));
  add("waitlist", "launch-players", E.launchPlayers, P.waitlist, T.launchPlayers({ unsubscribe }, ctx));
  add("waitlist", "launch-owners", E.launchOwners, P.waitlist, T.launchOwners({ unsubscribe }, ctx));

  // ── Players
  add("players", "booked", E.booked, P.players, T.booked(tb, ctx));
  add(
    "players",
    "receipt",
    E.receipt,
    P.players,
    T.receipt({ ...tb, slot: tonight!.price.slot.amount, serviceFee: tonight!.price.serviceFee.amount, length: en.book.oneHour, last4: CARD_LAST4, reference: reference(tb.code), paidAt: iso(Date.parse(tonight!.start) - 10 * HOUR) }, ctx),
  );
  add("players", "reminder", E.reminder, P.players, T.reminder(bookingOf(tomorrow!), ctx));
  add(
    "players",
    "cancelled",
    E.cancelled,
    P.players,
    T.cancelled({ ...pb, arenaBack: refund.refundable.amount, paystackFee: refund.paystackFee.amount, youGetBack: refund.youGetBack.amount, policy, last4: CARD_LAST4 }, ctx),
  );
  add("players", "arena-cancelled", E.arenaCancelled, P.players, T.arenaCancelled({ ...bookingOf(teamGame), last4: CARD_LAST4 }, ctx));
  add("players", "refund-sent", E.refundSent, P.players, T.refundSent({ ...pb, amount: refund.youGetBack.amount, last4: CARD_LAST4, reference: reference(`${pb.code}-refund`) }, ctx));
  add(
    "players",
    "tournament-entry",
    E.entry,
    P.players,
    T.entry({ tournament: { id: t1.id, name: t1.name, start: t1.start, venue: venueOf(t1.arenaId) }, team: team.name, players: team.members, fee: t1.feeKobo, last4: CARD_LAST4, reference: reference(t1.id), share: share("tournament", t1.id) }, ctx),
  );
  add(
    "players",
    "tournament-tomorrow",
    E.tournamentTomorrow,
    P.players,
    T.tournamentTomorrow(
      {
        tournament: { id: t1.id, name: t1.name, start: t1.start, venue: venueOf(t1.arenaId) },
        team: t1.joinedAs ?? team.name,
        first: { at: firstMatch?.at ?? t1.start, opponent: (firstMatch?.a.name === t1.joinedAs ? firstMatch?.b.name : firstMatch?.a.name) ?? "", round: t1.rounds?.[0]?.name ?? "" },
      },
      ctx,
    ),
  );
  add(
    "players",
    "tournament-off",
    E.tournamentOff,
    P.players,
    T.tournamentOff({ tournament: { id: t3.id, name: t3.name, start: t3.start, venue: venueOf(t3.arenaId), organiser: t3.organiser.name }, fee: t3.feeKobo, last4: CARD_LAST4 }, ctx),
  );
  add(
    "players",
    "results",
    E.results,
    P.players,
    T.results({ tournament: { id: t5.id, name: t5.name }, champion: t5.winner ?? t5.standings?.[0]?.team ?? "", team: runnerUp?.team ?? team.name, place: runnerUp?.pos ?? 2, share: share("results", t5.id) }, ctx),
  );
  add("players", "award", E.award, P.players, T.award({ badge: awardCard?.name ?? "", how: awardCard?.how ?? "", share: share("award", badgeId) }, ctx));
  add("players", "referral", E.referral, P.players, T.referral({ friend: first(friend?.name ?? ""), reward: REFERRAL_REWARD.player.amount, share: share("invite", PLAYER_REFERRAL.code) }, ctx));
  add(
    "players",
    "news",
    E.news,
    P.players,
    T.news({ venue: pitchA.venueName ?? pitchA.name, arenaId: pitchA.id, subject: en.merchantWeb.settingsDesk.email.subjectPlaceholder, message: en.merchantWeb.settingsDesk.email.messagePlaceholder, unsubscribe }, ctx),
  );

  // ── Owners
  add("owners", "verified", E.verified, P.owners, T.verified({ name: owner.name, at: iso(NOW.getTime() - 3 * MIN) }, ctx));
  add("owners", "arena-live", E.arenaLive, P.owners, T.arenaLive({ arena: { id: pitchC.id, name: pitchC.name, venueName: pitchC.venueName, area: pitchC.area }, share: share("arena", pitchC.id) }, ctx));
  add(
    "owners",
    "new-booking",
    E.newBooking,
    P.owners,
    T.newBooking({ player: "Dayo Ola", arena: { name: pitchC.name, venueName: pitchC.venueName }, start: newStart, end: iso(Date.parse(newStart) + HOUR), source: "online", slot: pitchC.priceWeekday.amount, fee: newSlot.commission?.amount ?? 0, net: newSlot.ownerNet?.amount ?? pitchC.priceWeekday.amount }, ctx),
  );
  add(
    "owners",
    "player-cancelled",
    E.playerCancelled,
    P.owners,
    T.playerCancelled({ player: "Blessing Okon", arena: { name: pitchA.name, venueName: pitchA.venueName }, start: cancelAt, paid: cancelPaid, refunded: cancelBack, policy: pitchA.cancellationPreset }, ctx),
  );
  add(
    "owners",
    "payout",
    E.payout,
    P.owners,
    T.payout(
      {
        amount: gross - commission - paystack,
        bank: BALANCE.method.bank,
        last4: BALANCE.method.last4,
        played,
        lines: [
          { kind: "bookings", count: games.length, amount: gross },
          { kind: "commission", amount: -commission },
          { kind: "paystack", amount: -paystack },
        ],
        reference: payoutRef(`payout-${played.slice(0, 10)}`),
      },
      ctx,
    ),
  );
  add(
    "owners",
    "tournament-live",
    E.tournamentLive,
    P.owners,
    T.tournamentLive({ tournament: { id: t1.id, name: t1.name, start: t1.start, end: t1.end, venue: venueOf(t1.arenaId) }, teams: t1.teamsTotal, fee: t1.feeKobo, share: share("tournament", t1.id) }, ctx),
  );
  add(
    "owners",
    "owner-referral",
    E.ownerReferral,
    P.owners,
    T.ownerReferral({ owner: referred.name ?? "", arena: referredArena.trim(), till: iso(NOW.getTime() + REFERRAL_REWARD.ownerFreeDays * DAY), share: share("invite", OWNER_REFERRAL.code) }, ctx),
  );
  add("owners", "badge", E.badge, P.owners, T.badge({ price: BADGE.price.amount, till: BADGE.validTill, renews: BADGE.autoRenew, last4: CARD_LAST4, reference: reference("badge") }, ctx));

  return entries.map((e, i) => ({ ...e, email: emails[i]! }));
}
