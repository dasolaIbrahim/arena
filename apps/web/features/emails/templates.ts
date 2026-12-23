// Every email ARENA sends, as typed functions: data in, an Email out (subject, inbox preview, HTML, plain text).
// Owner, 23 Dec 2026, 01:32: "the last card should me imail templates, for all email templates scenerios".
// Built from the kit (kit.ts) and worded from @arena/copy (emails.ts). Money comes in as kobo and is written by
// format.naira; times come in as ISO instants and are written in Lagos time by format ("7 pm", "Tomorrow").
// No React or Next here, so the backend team can port the file as it is (docs/screens/emails.md).
//
// What the product sends, read from it (fixtures.notifications, the push prototype, docs/screens, endpoints.md):
//   Account   welcomePlayer · welcomeOwner · reset · passwordChanged
//   Waitlist  waitlistJoined · launchPlayers · launchOwners
//   Players   booked · receipt · reminder · cancelled · arenaCancelled · refundSent · entry · tournamentTomorrow ·
//             tournamentOff · results · award · referral · news
//   Owners    verified · arenaLive · newBooking · playerCancelled · payout · tournamentLive · ownerReferral · badge
// Every booking is paid online with Paystack when it is made (owner, 23 Dec 2026, 01:49), so no email speaks of paying
// at the arena. Links only, never a code. Nothing an owner makes waits for review.
import type { CancellationPreset } from "@arena/api";
import { emails as E } from "@arena/copy";
import { arenaName, clock, clockRange, day, dayMonth, naira, weekday, when } from "@arena/format";
import { button, card, facts, from, headline, link, maskEmail, message, note, render, rows, steps, text, ticket, title, type Ctx, type Email, type ShareCard } from "./kit";

/** Money in kobo, as the API sends it. */
type Kobo = number;
/** An instant from the API (ISO 8601, UTC). */
type ISO = string;
const W = E.chrome.why;

/** "Tonight, 7 pm" · "Tomorrow, 6 pm" · "Sat 26 Dec, 7 pm": for subject lines. */
const at = (iso: ISO, now: Date) => `${when(iso, now)}, ${clock(iso)}`;
/** "tonight at 7 pm" · "tomorrow at 6 pm" · "Sat 26 Dec at 7 pm": inside a sentence. */
const inline = (iso: ISO, now: Date) => {
  const rel = when(iso, now);
  return `${/^(Tonight|Today|Tomorrow)$/.test(rel) ? rel.toLowerCase() : rel} at ${clock(iso)}`;
};
/** The ticket's date: "Tonight · Wed 23 Dec", or just "Sat 26 Dec" further out. */
const dateLine = (iso: ISO, now: Date) => {
  const rel = when(iso, now);
  const d = day(iso);
  return rel === d ? d : `${rel} · ${d}`;
};
/** A headline's day word: "Tonight", "Tomorrow", or the weekday, so the line stays within six words. */
const dayWord = (iso: ISO, now: Date) => {
  const rel = when(iso, now);
  return /^(Tonight|Today|Tomorrow)$/.test(rel) ? rel : weekday(iso);
};

// ── Account ────────────────────────────────────────────────────────────────────────────────────────────────────────

export function welcomePlayer(d: { firstName: string }, ctx: Ctx): Email {
  const t = E.welcomePlayer;
  return render({ subject: t.subject, preview: t.preview, why: W.account, parts: [headline(t.headline), text(t.body(d.firstName)), steps(t.steps), button(t.action, ctx.app("/explore"))] }, ctx);
}

export function welcomeOwner(d: { firstName: string }, ctx: Ctx): Email {
  const t = E.welcomeOwner;
  return render({ subject: t.subject, preview: t.preview, why: W.account, parts: [headline(t.headline), text(t.body(d.firstName)), steps(t.steps), button(t.action, ctx.web("/m/start/"))] }, ctx);
}

/** The reset link (never a code). `link` is the server's one-time address, which opens Set a new password. */
export function reset(d: { email: string; link: string }, ctx: Ctx): Email {
  const t = E.reset;
  return render({ subject: t.subject, preview: t.preview, why: W.account, parts: [headline(t.headline), text(t.body(maskEmail(d.email))), button(t.action, d.link), note(t.note, 24)] }, ctx);
}

export function passwordChanged(d: { at: ISO; resetLink: string }, ctx: Ctx): Email {
  const t = E.passwordChanged;
  return render({ subject: t.subject, preview: t.preview, why: W.account, parts: [headline(t.headline), text(t.body(`on ${day(d.at)} at ${clock(d.at)}`)), link(t.notYou, t.link, d.resetLink)] }, ctx);
}

// ── Waitlist ───────────────────────────────────────────────────────────────────────────────────────────────────────

export function waitlistJoined(d: { email: string; role?: "play" | "own"; unsubscribe: string }, ctx: Ctx): Email {
  const t = E.waitlistJoined;
  const parts = [headline(t.headline), text(t.body(d.email)), ...(d.role ? [text(t.role[d.role], "muted", 4)] : []), note(t.note, 32)];
  return render({ subject: t.subject, preview: t.preview, why: W.waitlist, unsubscribe: d.unsubscribe, parts }, ctx);
}

export function launchPlayers(d: { unsubscribe: string }, ctx: Ctx): Email {
  const t = E.launchPlayers;
  return render({ subject: t.subject, preview: t.preview, why: W.waitlist, unsubscribe: d.unsubscribe, parts: [headline(t.headline), text(t.body), button(t.action, ctx.site("/"))] }, ctx);
}

export function launchOwners(d: { unsubscribe: string }, ctx: Ctx): Email {
  const t = E.launchOwners;
  return render({ subject: t.subject, preview: t.preview, why: W.waitlist, unsubscribe: d.unsubscribe, parts: [headline(t.headline), text(t.body), button(t.action, ctx.web("/m/start/"))] }, ctx);
}

// ── Players: bookings and money ────────────────────────────────────────────────────────────────────────────────────

/** A booking as the emails need it. Every booking is paid online when it's made, so `total` is what the player paid. */
export interface BookingEmail {
  id: string;
  code: string;
  arena: { id: string; name: string; venueName?: string; address?: string };
  start: ISO;
  end: ISO;
  players: number;
  total: Kobo;
  /** When check-in opens: 15 minutes before kick-off (BRD). */
  checkInOpens: ISO;
}
const venueOf = (b: BookingEmail) => b.arena.venueName ?? b.arena.name;
function ticketOf(b: BookingEmail, ctx: Ctx) {
  const k = E.ticket;
  return ticket(
    {
      arena: b.arena.name,
      venue: b.arena.venueName,
      status: k.booked,
      time: clock(b.start),
      until: k.to(clock(b.end)),
      rows: [
        { label: k.date, value: dateLine(b.start, ctx.now) },
        ...(b.arena.address ? [{ label: k.where, value: b.arena.address }] : []),
        { label: k.players, value: String(b.players) },
        { label: k.paid, value: naira(b.total) },
      ],
      codeLabel: k.code,
      code: b.code,
    },
    ctx,
  );
}

export function booked(b: BookingEmail, ctx: Ctx): Email {
  const t = E.booked;
  const opens = clock(b.checkInOpens);
  return render(
    { subject: t.subject(at(b.start, ctx.now), venueOf(b)), preview: t.preview(opens), why: W.booking, parts: [headline(t.headline), text(t.body(venueOf(b))), ticketOf(b, ctx), note(t.note(opens)), button(t.action, ctx.app(`/booking/${b.id}`))] },
    ctx,
  );
}

export function receipt(b: BookingEmail & { slot: Kobo; serviceFee: Kobo; discount?: Kobo; length: string; last4: string; reference: string; paidAt: ISO }, ctx: Ctx): Email {
  const t = E.receipt;
  const lines = [
    { label: t.slot(b.length), value: naira(b.slot) },
    { label: t.serviceFee, value: naira(b.serviceFee) },
    ...(b.discount ? [{ label: E.ticket.discount, value: naira(-b.discount) }] : []),
  ];
  return render(
    {
      subject: t.subject(naira(b.total), venueOf(b)),
      preview: t.preview(b.last4),
      why: W.booking,
      parts: [
        headline(t.headline),
        text(t.body(arenaName(b.arena), `${day(b.start)}, ${clockRange(b.start, b.end)}`)),
        rows(lines, { label: t.total, value: naira(b.total) }),
        facts([t.card(b.last4), t.reference(b.reference), t.paidAt(`${day(b.paidAt)}, ${clock(b.paidAt)}`)]),
        note(t.note, 4),
        button(t.action, ctx.app(`/booking/${b.id}`)),
      ],
    },
    ctx,
  );
}

export function reminder(b: BookingEmail, ctx: Ctx): Email {
  const t = E.reminder;
  return render(
    { subject: t.subject(clock(b.start), venueOf(b)), preview: t.preview(clock(b.checkInOpens)), why: W.booking, parts: [headline(t.headline(clock(b.start))), ticketOf(b, ctx), button(t.action, ctx.app(`/booking/${b.id}`)), note(t.body, 24)] },
    ctx,
  );
}

/** The player cancelled: the exact refund, line by line, as the cancel screen showed it. */
export function cancelled(b: BookingEmail & { arenaBack: Kobo; paystackFee: Kobo; youGetBack: Kobo; policy: CancellationPreset; last4: string }, ctx: Ctx): Email {
  const t = E.cancelled;
  return render(
    {
      subject: t.subject(naira(b.youGetBack)),
      preview: t.preview(b.last4),
      why: W.booking,
      parts: [
        headline(t.headline),
        text(t.body(arenaName(b.arena), inline(b.start, ctx.now))),
        rows(
          [
            { label: t.youPaid, value: naira(b.total) },
            { label: t.arenaBack, value: naira(b.arenaBack) },
            { label: t.paystackFee, value: naira(-b.paystackFee) },
          ],
          { label: t.youGetBack, value: naira(b.youGetBack) },
        ),
        note(`${t.refundLine(b.last4)} ${t.policy(b.policy)}`),
        button(t.action, ctx.app(`/arena/${b.arena.id}`)),
      ],
    },
    ctx,
  );
}

/** The arena cancelled: everything back, no fee, nothing to do. */
export function arenaCancelled(b: BookingEmail & { last4: string }, ctx: Ctx): Email {
  const t = E.arenaCancelled;
  return render(
    {
      subject: t.subject(venueOf(b)),
      preview: t.preview(naira(b.total)),
      why: W.booking,
      parts: [
        headline(t.headline),
        text(`${t.body(venueOf(b), naira(b.total))} ${t.nothingToDo}`),
        facts([arenaName(b.arena), at(b.start, ctx.now)], 4),
        rows([{ label: t.youPaid, value: naira(b.total) }], { label: t.youGetBack, value: naira(b.total) }),
        note(t.refundLine(b.last4)),
        button(t.action, ctx.app("/explore")),
      ],
    },
    ctx,
  );
}

export function refundSent(b: BookingEmail & { amount: Kobo; last4: string; reference: string }, ctx: Ctx): Email {
  const t = E.refundSent;
  return render(
    {
      subject: t.subject(naira(b.amount)),
      preview: t.preview(b.last4),
      why: W.booking,
      parts: [
        headline(t.headline),
        text(t.body(naira(b.amount), b.last4)),
        rows([
          { label: t.refund, value: naira(b.amount) },
          { label: t.booking, value: `${b.arena.name} · ${day(b.start)}` },
          { label: t.reference, value: b.reference },
        ]),
        button(t.action, ctx.app(`/booking/${b.id}`)),
      ],
    },
    ctx,
  );
}

// ── Players: tournaments, progress and invites ─────────────────────────────────────────────────────────────────────

export interface TournamentRef {
  id: string;
  name: string;
  start: ISO;
  /** "Legends Court": where it's played. */
  venue: string;
}

/** The team is in: the tournament's own card to share, the entry, and the Paystack facts (it's the receipt too). */
export function entry(d: { tournament: TournamentRef; team: string; players: number; fee: Kobo; last4: string; reference: string; share: ShareCard }, ctx: Ctx): Email {
  const t = E.entry;
  const tt = d.tournament;
  return render(
    {
      subject: t.subject(d.team, tt.name),
      preview: t.preview(inline(tt.start, ctx.now)),
      why: W.tournament,
      parts: [
        headline(t.headline),
        text(t.body(d.team, tt.name)),
        card(d.share, ctx),
        rows(
          [
            { label: t.team, value: `${d.team} · ${E.ticket.playersCount(d.players)}` },
            { label: t.starts, value: `${dateLine(tt.start, ctx.now)}, ${clock(tt.start)}` },
            { label: t.where, value: tt.venue },
          ],
          { label: t.fee, value: naira(d.fee) },
        ),
        facts([E.receipt.card(d.last4), E.receipt.reference(d.reference)]),
        button(t.action, ctx.app(`/tournaments/${tt.id}`)),
      ],
    },
    ctx,
  );
}

export function tournamentTomorrow(d: { tournament: TournamentRef; team: string; first: { at: ISO; opponent: string; round: string } }, ctx: Ctx): Email {
  const t = E.tournamentTomorrow;
  return render(
    {
      subject: t.subject(d.tournament.name),
      preview: t.preview(clock(d.first.at)),
      why: W.tournament,
      parts: [
        headline(t.headline(clock(d.first.at))),
        text(t.body(d.team, d.first.opponent)),
        rows([
          { label: t.kickOff, value: clock(d.first.at) },
          { label: t.against, value: d.first.opponent },
          { label: t.round, value: d.first.round },
          { label: t.where, value: d.tournament.venue },
        ]),
        button(t.action, ctx.app(`/tournaments/${d.tournament.id}`)),
      ],
    },
    ctx,
  );
}

export function tournamentOff(d: { tournament: TournamentRef & { organiser: string }; fee: Kobo; last4: string }, ctx: Ctx): Email {
  const t = E.tournamentOff;
  return render(
    {
      subject: t.subject(d.tournament.name),
      preview: t.preview(naira(d.fee)),
      why: W.tournament,
      parts: [
        headline(t.headline),
        text(t.body(d.tournament.organiser, d.tournament.name)),
        rows([{ label: t.paid, value: naira(d.fee) }], { label: t.youGetBack, value: naira(d.fee) }),
        note(t.refundLine(d.last4)),
        button(t.action, ctx.app("/tournaments")),
      ],
    },
    ctx,
  );
}

export function results(d: { tournament: { id: string; name: string }; champion: string; team: string; place: number; share: ShareCard }, ctx: Ctx): Email {
  const t = E.results;
  const long = t.headline(d.champion).split(/\s+/).length > 6;
  return render(
    {
      subject: t.subject(d.tournament.name, d.champion),
      preview: t.preview(d.team, d.place),
      why: W.tournament,
      parts: [headline(long ? t.headlineLong : t.headline(d.champion)), text(t.body(d.team, d.place)), card(d.share, ctx), button(t.action, ctx.app(`/tournaments/${d.tournament.id}`))],
    },
    ctx,
  );
}

export function award(d: { badge: string; how: string; share: ShareCard }, ctx: Ctx): Email {
  const t = E.award;
  return render({ subject: t.subject(d.badge), preview: t.preview, why: W.play, parts: [headline(t.headline(d.badge)), text(t.body(d.how)), card(d.share, ctx), button(t.action, ctx.app("/trophies"))] }, ctx);
}

/** A friend played their first game with the player's code: the credit, and their invite card to send again. */
export function referral(d: { friend: string; reward: Kobo; share: ShareCard }, ctx: Ctx): Email {
  const t = E.referral;
  const reward = naira(d.reward);
  return render(
    { subject: t.subject(reward, d.friend), preview: t.preview, why: W.play, parts: [headline(t.headline(reward)), text(t.body(d.friend, reward)), card(d.share, ctx), note(t.more), button(t.action, ctx.app("/invite"))] },
    ctx,
  );
}

/** An arena's own email to past players who said yes (POST /merchant/emails): their subject and words, our frame. */
export function news(d: { venue: string; arenaId: string; subject: string; message: string; unsubscribe: string }, ctx: Ctx): Email {
  const t = E.news;
  const first = d.message.split(/\n/)[0] ?? "";
  return render(
    { subject: d.subject, preview: first, why: t.why(d.venue), unsubscribe: d.unsubscribe, parts: [from(t.from(d.venue)), title(d.subject), message(d.message), button(t.action, ctx.app(`/arena/${d.arenaId}`))] },
    ctx,
  );
}

// ── Arena owners ───────────────────────────────────────────────────────────────────────────────────────────────────

/** The NIN matched with NIMC and the ID photo checked out, on the spot (owner, 22 Dec 2026: nothing waits for review). */
export function verified(d: { name: string; at: ISO }, ctx: Ctx): Email {
  const t = E.verified;
  return render(
    {
      subject: t.subject,
      preview: t.preview,
      why: W.owner,
      parts: [
        headline(t.headline),
        text(t.body),
        rows([
          { label: t.nin, value: t.ninValue(d.name) },
          { label: t.photo, value: t.photoValue },
          { label: t.when, value: `${day(d.at)}, ${clock(d.at)}` },
        ]),
        button(t.action, ctx.web("/m/arenas/new/")),
      ],
    },
    ctx,
  );
}

/** A new arena is live at once: its own card, to share. */
export function arenaLive(d: { arena: { id: string; name: string; venueName?: string; area: string }; share: ShareCard }, ctx: Ctx): Email {
  const t = E.arenaLive;
  const name = arenaName(d.arena);
  return render(
    { subject: t.subject(name), preview: t.preview, why: W.owner, parts: [headline(t.headline(d.arena.area)), text(t.body(name)), card(d.share, ctx), button(t.action, ctx.web("/m/arenas/"))] },
    ctx,
  );
}

export function newBooking(d: { player: string; arena: { name: string; venueName?: string }; start: ISO; end: ISO; source: "online" | "payment_link"; slot: Kobo; fee: Kobo; net: Kobo }, ctx: Ctx): Email {
  const t = E.newBooking;
  return render(
    {
      subject: t.subject(d.player, d.arena.name, at(d.start, ctx.now)),
      preview: t.preview(naira(d.net)),
      why: W.owner,
      parts: [
        headline(t.headline(dayWord(d.start, ctx.now), clock(d.start))),
        rows(
          [
            { label: t.player, value: d.player },
            { label: t.when, value: `${dateLine(d.start, ctx.now)} · ${clockRange(d.start, d.end)}` },
            { label: E.entry.where, value: arenaName(d.arena) },
            { label: t.source, value: t.sources[d.source] },
            { label: t.paid, value: naira(d.slot) },
            { label: t.fee, value: naira(-d.fee) },
          ],
          { label: t.youGet, value: naira(d.net) },
        ),
        note(t.held),
        button(t.action, ctx.web("/m/bookings/")),
      ],
    },
    ctx,
  );
}

export function playerCancelled(d: { player: string; arena: { name: string; venueName?: string }; start: ISO; paid: Kobo; refunded: Kobo; policy: CancellationPreset }, ctx: Ctx): Email {
  const t = E.playerCancelled;
  return render(
    {
      subject: t.subject(d.player, d.arena.name, at(d.start, ctx.now)),
      preview: t.preview(naira(d.refunded)),
      why: W.owner,
      parts: [
        headline(t.headline),
        text(t.body(d.player, arenaName(d.arena), inline(d.start, ctx.now))),
        rows([
          { label: t.paid, value: naira(d.paid) },
          { label: t.refunded, value: naira(d.refunded) },
        ]),
        note(t.policy(d.policy)),
        note(t.held, 4),
        button(t.action, ctx.web("/m/bookings/")),
      ],
    },
    ctx,
  );
}

/** The lines of a payout. Refunds come out of the payment ARENA holds, so a payout never takes money back (owner, 23 Dec 2026). */
export type PayoutLineKind = "bookings" | "commission" | "paystack" | "refunds";
/** One day's games, paid out the day after (owner, 23 Dec 2026, 02:13: "Payout should happen everyday.. holding the money in escrow"). */
export function payout(d: { amount: Kobo; bank: string; last4: string; played: ISO; lines: readonly { kind: PayoutLineKind; count?: number; amount: Kobo }[]; reference: string }, ctx: Ctx): Email {
  const t = E.payout;
  const bookings = d.lines.find((l) => l.kind === "bookings")?.count ?? 0;
  const label = (l: (typeof d.lines)[number]) => (l.kind === "bookings" && l.count ? t.bookings(l.count) : l.kind === "refunds" && l.count ? t.refunds(l.count) : t.lines[l.kind]);
  return render(
    {
      subject: t.subject(naira(d.amount), d.bank, d.last4),
      preview: t.preview(bookings, day(d.played)),
      why: W.owner,
      parts: [
        headline(t.headline(naira(d.amount))),
        text(t.body(d.bank, d.last4, day(d.played))),
        rows(
          d.lines.map((l) => ({ label: label(l), value: naira(l.amount) })),
          { label: t.total, value: naira(d.amount) },
        ),
        facts([t.reference(d.reference)]),
        button(t.action, ctx.web("/m/payouts/")),
      ],
    },
    ctx,
  );
}

/** A tournament publishes at once: its card, to fill the spots. */
export function tournamentLive(d: { tournament: TournamentRef & { end: ISO }; teams: number; fee: Kobo; share: ShareCard }, ctx: Ctx): Email {
  const t = E.tournamentLive;
  const tt = d.tournament;
  return render(
    {
      subject: t.subject(tt.name),
      preview: t.preview,
      why: W.owner,
      parts: [
        headline(t.headline),
        text(t.body(tt.name)),
        card(d.share, ctx),
        rows([
          { label: t.when, value: `${dateLine(tt.start, ctx.now)} · ${clockRange(tt.start, tt.end)}` },
          { label: t.where, value: tt.venue },
          { label: t.spots, value: t.spotsValue(d.teams) },
          { label: t.fee, value: naira(d.fee) },
        ]),
        button(t.action, ctx.web(`/m/tournaments/${tt.id}/`)),
      ],
    },
    ctx,
  );
}

/** An owner they brought took a first booking: the free month starts, and their own invite card to send again. */
export function ownerReferral(d: { owner: string; arena: string; till: ISO; share: ShareCard }, ctx: Ctx): Email {
  const t = E.ownerReferral;
  return render(
    {
      subject: t.subject(d.owner),
      preview: t.preview(dayMonth(d.till)),
      why: W.owner,
      parts: [headline(t.headline), text(t.body(d.arena, dayMonth(d.till))), card(d.share, ctx), note(t.more), button(t.action, ctx.web("/m/referrals/"))],
    },
    ctx,
  );
}

/** The Verified badge, bought or renewed through Paystack: the receipt. */
export function badge(d: { price: Kobo; till: ISO; renews: boolean; last4: string; reference: string }, ctx: Ctx): Email {
  const t = E.badge;
  return render(
    {
      subject: t.subject(naira(d.price)),
      preview: t.preview(day(d.till)),
      why: W.owner,
      parts: [
        headline(t.headline),
        text(t.body),
        rows([{ label: t.item, value: naira(d.price) }], { label: t.total, value: naira(d.price) }),
        facts([t.valid(day(d.till)), t.card(d.last4), t.reference(d.reference)]),
        ...(d.renews ? [note(t.renews(day(d.till)), 4)] : []),
        button(t.action, ctx.web("/m/badge/")),
      ],
    },
    ctx,
  );
}
