// The demo's share items (owner, 22 Dec 2026, about 14:36: "whenever user, merchants etc share anything from arena to
// anywhere else, whatever is sent should show in the way its been designed (ie the card visuals, etc)"). shareFor.<kind>
// words one thing as a ShareItem: the card's data, its headline and line, the page's one action. shareItems() lists
// every demo item: the build draws each as two images and a page. Words come from en.share, as the real server's will.
// TODO(api): GET /share/:kind/:id returns the same ShareItem; the server issues the ids (a payment link's is random).
import { shareUrl, type Arena, type Booking, type ShareCardData, type ShareItem, type ShareKind, type Sport, type TeamAvatarData, type TeamSummary } from "@arena/api";
import { en, statusLine } from "@arena/copy";
import { arenaName, clock, clockRange, day, dayMonth, lagosHHMM, naira, time, weekday } from "@arena/format";
import { ARENAS, ME, demoBooking } from "./fixtures";
import { BOOKING_BY_ID, BOOKING_MORE_UPCOMING } from "./fixtures.history";
import { TOURNAMENTS, type Tournament } from "./fixtures.tournaments";
import { playerTournamentSeeds } from "./tournaments.run";
import { ACCOLADE_ART, BADGES, PLAYER_PROGRESS, levelFor, type AccoladeKind, type BadgeId } from "./fixtures.game";
import { FEED_POSTS, type FeedPostFixture } from "./fixtures.feed";
import { OWNER, OWNER_BOOKINGS } from "./fixtures.merchant";
import { TEAM_SEEDS } from "./fixtures.teams";
import { NEW_OWNER_REFERRAL, NEW_PLAYER_REFERRAL, OWNER_REFERRAL, PLAYER_REFERRAL } from "./fixtures.referral";

const S = en.share;
const words = (s: string) => s.trim().split(/\s+/).length;
/** Headlines keep to six words: the short form when the long one runs over. */
const six = (long: string, short: string) => (words(long) <= 6 ? long : short);
const firstWord = (s: string) => s.trim().split(/\s+/)[0] ?? s;
type Parts = Omit<ShareItem, "kind" | "id" | "url" | "built">;
const item = (kind: ShareKind, id: string, built: boolean, p: Parts): ShareItem => ({ kind, id, url: shareUrl(kind, id), built, ...p });

// ── One composer per kind. `built` says whether the build drew this item's images. ──────────────────────────────────

function arena(a: Arena, built: boolean): ShareItem {
  const name = arenaName(a);
  const head = a.status === "live" ? S.arena.headlineLive : S.arena.headline;
  // A shared card never says how far away it is: that was the sharer's distance, not the friend's.
  const { distanceKm: _far, ...rest } = a;
  return item("arena", a.id, built, {
    headline: six(head(a.area), head(firstWord(a.area))),
    line: S.arena.line(en.sport[a.sport], en.arena.open(time(a.openFrom), time(a.openTill)), naira(a.priceFrom.amount)),
    title: S.arena.title(name, a.area),
    text: S.arena.text(name, a.area),
    alt: S.arena.alt(name, statusLine(a)),
    action: { label: S.arena.action, path: `/phone/arena/${a.id}` },
    ground: "black",
    card: { kind: "arena", arena: rest },
  });
}

/** A booking made in the demo has a time-stamped id; its share id is the arena and the hour, so it stays the same each day. */
const gameId = (b: Booking) => (/^booking_\d+$/.test(b.id) ? `${b.arena.slug}-${lagosHHMM(b.start).replace(":", "")}` : b.id);

function game(b: Booking, built: boolean): ShareItem {
  const name = arenaName(b.arena);
  const team = b.bookedFor.kind === "team" ? b.bookedFor.team.name : undefined;
  const d = day(b.start);
  const t = clock(b.start);
  return item("game", gameId(b), built, {
    headline: team ? S.game.headlineTeam(weekday(b.start), t) : S.game.headline(weekday(b.start), t),
    line: S.game.line(name, d, clockRange(b.start, b.end)),
    title: S.game.title(name, d, t),
    text: team ? S.game.textTeam(team, name, `${d}, ${t}`) : S.game.text(name, `${d}, ${t}`),
    alt: S.game.alt(name, d, t),
    action: { label: S.game.action, path: `/phone/arena/${b.arena.id}` },
    ground: "black",
    // Never the booking code or the payment on a public card.
    card: { kind: "game", booking: { ...b, code: "", player: { id: b.player.id, name: "" } } },
  });
}

function team(t: TeamSummary, built: boolean, captain: { name: string; avatarUrl?: string; area?: string } = ME, avatar?: TeamAvatarData, sport?: Sport): ShareItem {
  const st = TOURNAMENTS.flatMap((x) => x.standings ?? []).find((s) => s.team === t.name);
  const players = S.team.players(t.members);
  return item("team", t.id, built, {
    headline: six(S.team.headline(t.name), en.share.fallback.team),
    line: S.team.line(players, captain.name),
    title: S.team.title(t.name),
    text: S.team.text(t.name),
    alt: S.team.alt(t.name, players),
    action: { label: S.team.action, path: "/phone/" },
    ground: "black",
    card: { kind: "team", name: t.name, count: t.members, captain: { name: captain.name, avatarUrl: captain.avatarUrl }, area: captain.area, record: st ? S.team.record(st.w, st.d, st.l) : undefined, form: st?.form, ...(avatar ? { avatar } : {}), ...(sport ? { sport } : {}) },
  });
}

const datesOf = (t: Tournament) => (day(t.start) === day(t.end) ? `${day(t.start)} · ${clockRange(t.start, t.end)}` : `${day(t.start)} to ${day(t.end)}`);
const feeOf = (t: Tournament) => (t.feeKobo ? en.tournaments.perTeam(naira(t.feeKobo)) : en.tournaments.run.free);
const cardStatus = (t: Tournament) => (t.status === "closed" ? "full" : t.status);
/** A player-run tournament's invite opens with its code (arena.ng/t/<code>); an arena's opens its page. */
const tournamentPath = (t: Tournament) => (t.organiserKind === "player" && t.inviteCode ? `/phone/t/${t.inviteCode}` : `/phone/tournaments/${t.id}`);

function tournament(t: Tournament, built: boolean): ShareItem {
  const status = cardStatus(t);
  const photo = ARENAS.find((a) => a.id === t.arenaId)?.photo;
  const code = t.organiserKind === "player" ? t.inviteCode : undefined;
  const st = S.tournament.steps;
  const headline = status === "full" ? S.tournament.headlineFull : status === "cancelled" ? S.tournament.headlineOff : six(S.tournament.headline(t.name), S.tournament.headlineLong);
  return item("tournament", t.id, built, {
    headline,
    line: S.tournament.line(datesOf(t), feeOf(t)),
    title: S.tournament.title(t.name, datesOf(t)),
    text: en.tournaments.run.inviteMessage(t.name, "").trim(),
    alt: S.tournament.alt(t.name, en.tournament.status[status]),
    action: { label: S.tournament.action, path: tournamentPath(t) },
    ground: "black",
    card: {
      kind: "tournament", name: t.name, sport: t.sport, dates: datesOf(t), fee: feeOf(t), taken: t.teamsTaken, total: t.teamsTotal, status, photo, code,
      steps: [st.open, st.team, t.feeKobo ? st.pay(naira(t.feeKobo)) : st.free],
    },
  });
}

const played = (m: { a: { score?: number }; b: { score?: number } }) => m.a.score !== undefined && m.b.score !== undefined;

function results(t: Tournament, built: boolean): ShareItem {
  const rounds = (t.rounds ?? []).filter((r) => r.matches.length > 0);
  const league = t.format === "league";
  const done = rounds.filter((r) => r.matches.every(played)).length;
  // Where it stands: the matchday just finished, or the knockout round still being played.
  const current = rounds.find((r) => r.matches.some((m) => m.live || !m.winner)) ?? rounds[rounds.length - 1];
  const stage = league ? rounds[Math.max(0, done - 1)]?.name : current?.name;
  const champion = t.status === "finished" ? t.winner : undefined;
  const headline = champion ? six(S.results.champions(champion), S.results.championsLong) : league ? S.results.table(done) : S.results.road;
  const line = en.tournaments.full.line(t.name, stage);
  return item("results", t.id, built, {
    headline,
    line,
    title: S.results.title(t.name),
    text: line,
    alt: S.results.alt(t.name, stage ?? t.name),
    action: { label: S.results.action, path: `/phone/tournaments/${t.id}` },
    pill: t.status === "ongoing" ? { status: "live", label: en.tournament.badge.ongoing } : undefined,
    ground: "black",
    card: {
      kind: "results", name: t.name, sport: t.sport, format: league ? "league" : "knockout", champion, stage,
      rounds: rounds.map((r) => ({ name: r.name, matches: r.matches.map((m) => ({ id: m.id, a: { ...m.a }, b: { ...m.b }, live: m.live, winner: m.winner })) })),
      standings: t.standings?.map(({ pos, team: name, p, w, d, l, gd, pts }) => ({ pos, team: name, p, w, d, l, gd, pts })),
    },
  });
}

const isAccolade = (id: string): id is AccoladeKind => id in ACCOLADE_ART;

/** A badge or an accolade the player has earned. */
function award(id: BadgeId | AccoladeKind, built: boolean, who: { name: string } = ME): ShareItem | undefined {
  const by = firstWord(who.name);
  let card: Extract<ShareCardData, { kind: "award" }>;
  if (isAccolade(id)) {
    const w = en.progress.accolades[id];
    const last = PLAYER_PROGRESS.accolades.find((a) => a.kind === id)?.lastFrom;
    card = { kind: "award", badge: id, name: w.name, how: last ? `${w.how} · ${last}` : w.how, tier: "signal", art: { glyph: ACCOLADE_ART[id] }, earnedBy: by };
  } else {
    const def = BADGES.find((b) => b.id === id);
    if (!def) return undefined;
    const earnedAt = PLAYER_PROGRESS.badges.find((b) => b.id === id)?.earnedAt;
    const w = en.progress.badges[id];
    card = { kind: "award", badge: id, name: w.name, how: w.how, tier: def.tier, art: "glyph" in def.art ? { glyph: def.art.glyph } : { text: String(def.art.number) }, earnedBy: by, earnedOn: earnedAt ? dayMonth(earnedAt) : undefined };
  }
  const caps = card.name.toUpperCase();
  return item("award", id, built, {
    headline: six(caps, caps.split(" ").slice(0, 6).join(" ")),
    line: S.award.line(by, card.earnedOn),
    title: S.award.title(card.name, by),
    text: S.award.text(card.name),
    alt: S.award.alt(card.name, by),
    action: { label: S.award.action, path: "/phone/trophies" },
    ground: "black",
    card,
  });
}

function player(built: boolean): ShareItem {
  const p = PLAYER_PROGRESS.card;
  const lv = levelFor(PLAYER_PROGRESS.score);
  const tier = en.progress.level.tiers[lv.tier];
  const k = en.progress.card;
  const tierLine = k.tierLine(lv.level, tier);
  return item("player", ME.id, built, {
    headline: p.sport === "football5" || p.sport === "football11" ? S.player.headlinePitch : S.player.headlineCourt,
    line: S.player.line(tierLine, p.rating),
    title: S.player.title(ME.name, p.rating),
    text: S.player.text(ME.name, p.rating),
    alt: k.a11y(ME.name, p.rating, tier),
    action: { label: S.player.action, path: "/phone/" },
    ground: "black",
    card: {
      kind: "player", name: ME.name, rating: p.rating, sport: p.sport, sportLabel: en.sport[p.sport], photo: ME.avatarUrl ?? "/tiles/avatar.jpg", tierLine, label: k.a11y(ME.name, p.rating, tier),
      stats: [
        { value: String(p.games), label: k.stats.games },
        { value: String(p.arenas), label: k.stats.arenas },
        { value: String(p.hours), label: k.stats.hours },
        { value: String(p.goals), label: k.stats.goals },
        { value: k.pct(p.onTimePct), label: k.stats.onTime },
        { value: String(p.assists), label: k.stats.assists },
      ],
    },
  });
}

/** A payment link. The player's name stays off the card: it is a public page. */
function payment(b: Booking, built: boolean, amount: number = b.price.slot.amount): ShareItem {
  const name = arenaName(b.arena);
  const when = `${day(b.start)}, ${clock(b.start)}`;
  return item("payment", b.id, built, {
    headline: S.payment.headline,
    line: S.payment.line(naira(amount), name, when),
    title: S.payment.title(naira(amount), name),
    text: S.payment.text(naira(amount), name, when),
    alt: S.payment.alt(naira(amount), name, when),
    action: { label: S.payment.action, path: "/phone/" },
    ground: "black",
    card: { kind: "payment", amount, arena: b.arena, start: b.start, end: b.end },
  });
}

export interface InviteInput { role: "player" | "owner"; name: string; code: string; reward?: string }
/** The referral invite: the code is the card's hero. A player signs with their first name, an owner with their own. */
function invite({ role, name, code, reward }: InviteInput, built: boolean): ShareItem {
  const who = role === "player" ? firstWord(name) : name.trim();
  const give = reward ?? (role === "owner" ? S.invite.ownerReward : S.invite.playerReward);
  const id = code.trim().toUpperCase();
  return item("invite", id, built, {
    headline: role === "owner" ? S.invite.headlineOwner : S.invite.headline,
    line: S.invite.line(give, who),
    title: role === "owner" ? S.invite.titleOwner(who) : S.invite.title(who),
    text: role === "owner" ? S.invite.textOwner(id, give) : S.invite.text(id, give),
    alt: S.invite.alt(who, id, give),
    action: role === "owner" ? { label: S.invite.actionOwner, path: `/m/start/?ref=${id}` } : { label: S.invite.action, path: `/phone/?ref=${id}` },
    ground: "black",
    card: { kind: "invite", role, name: who, code: id, reward: give },
  });
}

function post(p: FeedPostFixture, built: boolean): ShareItem | undefined {
  const a = ARENAS.find((x) => x.id === p.arenaId);
  if (!a) return undefined;
  const name = arenaName(a);
  return item("post", p.id, built, {
    headline: six(S.post.headline(a.area), S.post.headline(firstWord(a.area))),
    line: p.caption,
    title: S.post.title(p.user.name, name),
    text: p.caption,
    alt: S.post.alt(p.user.name, name, p.media.alt),
    action: { label: S.post.action, path: "/phone/live" },
    ground: "black",
    card: { kind: "post", user: p.user, arena: name, time: `${day(p.at)} · ${clock(p.at)}`, media: { kind: p.media.kind, url: p.media.url, alt: p.media.alt, poster: p.media.poster }, caption: p.caption, likes: p.likes },
  });
}

// ── The demo catalogue: every item the build draws. ─────────────────────────────────────────────────────────────────

const RUN_LABELS = { matchday: en.tournaments.run.matchday, round: en.tournaments.run.round, tbd: en.tournaments.run.tbd, rules: en.tournaments.run.rules };
const playerRun = () => playerTournamentSeeds(RUN_LABELS, { id: ME.id, name: ME.name });
const ownerFirst = OWNER.name;

/** Every demo item, kind by kind. */
export function shareItems(kind?: ShareKind): ShareItem[] {
  const want = (k: ShareKind) => !kind || kind === k;
  const out: Array<ShareItem | undefined> = [];
  if (want("arena")) out.push(...ARENAS.map((a) => arena(a, true)));
  if (want("game")) {
    const tonight = ARENAS[0] ? [demoBooking(ARENAS[0])] : [];
    const live = BOOKING_BY_ID.get("booking_live");
    out.push(...[...tonight, ...BOOKING_MORE_UPCOMING, ...(live ? [live] : [])].map((b) => game(b, true)));
  }
  if (want("team")) out.push(...ME.teams.map((t) => {
    const seed = TEAM_SEEDS.find((x) => x.id === t.id);
    const cap = seed?.members.find((m) => m.role === "captain");
    return team(t, true, cap ? { name: cap.name, avatarUrl: cap.avatarUrl, area: cap.id === ME.id ? ME.area : undefined } : undefined, seed?.avatar, seed?.sport);
  }));
  const seeds = playerRun();
  if (want("tournament")) out.push(...[...seeds, ...TOURNAMENTS].filter((t) => ["open", "few", "full", "closed"].includes(t.status)).map((t) => tournament(t, true)));
  if (want("results")) out.push(...[...seeds, ...TOURNAMENTS].filter((t) => (t.rounds ?? []).some((r) => r.matches.some(played))).map((t) => results(t, true)));
  if (want("award")) {
    out.push(...PLAYER_PROGRESS.badges.filter((b) => b.earnedAt).map((b) => award(b.id, true)));
    out.push(...PLAYER_PROGRESS.accolades.filter((a) => a.count > 0).map((a) => award(a.kind, true)));
  }
  if (want("player")) out.push(player(true));
  if (want("payment")) out.push(...OWNER_BOOKINGS.filter((b) => !b.paid).map((b) => payment(b, true)));
  if (want("invite")) {
    out.push(invite({ role: "player", name: ME.name, code: PLAYER_REFERRAL.code }, true), invite({ role: "player", name: ME.name, code: NEW_PLAYER_REFERRAL.code }, true));
    out.push(invite({ role: "owner", name: ownerFirst, code: OWNER_REFERRAL.code }, true), invite({ role: "owner", name: ownerFirst, code: NEW_OWNER_REFERRAL.code }, true));
  }
  if (want("post")) out.push(...FEED_POSTS.map((p) => post(p, true)));
  return out.filter((x): x is ShareItem => !!x);
}

let builtKeys: Set<string> | null = null;
const key = (kind: ShareKind, id: string) => `${kind}/${id}`;
/** Whether the build drew this item (its images exist at /s/<kind>/<id>/). */
export function shareIsBuilt(kind: ShareKind, id: string): boolean {
  builtKeys ??= new Set(shareItems().map((i) => key(i.kind, i.id)));
  return builtKeys.has(key(kind, id));
}

/** One demo item, for the page and the capture route. */
export const shareItem = (kind: ShareKind, id: string): ShareItem | undefined => shareItems(kind).find((i) => i.id === id);

/** Word any one thing for sharing, made now or in the demo. Things made after the build show the kind's card until theirs exists. */
export const shareFor = {
  arena: (a: Arena) => arena(a, shareIsBuilt("arena", a.id)),
  game: (b: Booking) => game(b, shareIsBuilt("game", gameId(b))),
  team: (t: TeamSummary, captain?: { name: string; avatarUrl?: string; area?: string }, avatar?: TeamAvatarData, sport?: Sport) => team(t, shareIsBuilt("team", t.id), captain, avatar, sport),
  tournament: (t: Tournament) => tournament(t, shareIsBuilt("tournament", t.id)),
  results: (t: Tournament) => results(t, shareIsBuilt("results", t.id)),
  award: (id: BadgeId | AccoladeKind, who?: { name: string }) => award(id, shareIsBuilt("award", id), who),
  player: () => player(shareIsBuilt("player", ME.id)),
  payment: (b: Booking, amount?: number) => payment(b, shareIsBuilt("payment", b.id) && (amount === undefined || amount === b.price.slot.amount), amount),
  invite: (i: InviteInput) => invite(i, shareIsBuilt("invite", i.code.trim().toUpperCase())),
  post: (p: FeedPostFixture) => post(p, shareIsBuilt("post", p.id)),
};

/** The kind's own card: the Live Pin and the kind's headline, for things made after the build and links not found. */
export function shareFallback(kind: ShareKind): ShareItem {
  const headline = S.fallback[kind];
  return item(kind, "", false, {
    headline,
    line: en.brand.footer,
    title: S.page.fallbackTitle,
    text: en.brand.footer,
    alt: S.fallback.alt(headline),
    action: { label: S.page.open, path: "/phone/" },
    ground: "night",
    card: { kind: "brand", for: kind },
  });
}

