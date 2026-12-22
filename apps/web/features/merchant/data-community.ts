// W10 Reviews, W11 Live Feed and W12 Blocked players: the reads and writes behind the community screens (batch 5b).
// TODO(api): the ApiClient has no owner endpoints for these yet. The backend must add them; this file then becomes thin
// calls on `api().merchant` (proposed paths, in the style of data.ts and HANDOFF.md §3):
//   GET    /merchant/reviews                              reviews(): every review at the owner's arenas, newest first, with the
//                                                                    reply and report state, and the rating summaries per arena
//   PUT    /merchant/reviews/:id/reply  {text}  (+ DELETE)  replyToReview(id, text)
//   POST   /merchant/reviews/:id/report {reason, note}     reportReview(id, report)   (DELETE withdraws it, for Undo)
//   GET    /merchant/feed                                 ownerFeed(): posts tagged at the owner's arenas, with `highlighted`
//   PUT    /merchant/feed/highlight {postId | null}       highlightPost(id)  (one per owner: the server swaps the old one out)
//   POST   /posts/:id/report {reason, note}               reportPost(id, report)  (the player app's report call, from the owner)
//   GET    /merchant/blocked                              blockedPlayers(): reason, date and who blocked
//   GET    /merchant/players?q=&days=60                   pastPlayers(): who booked in the last 60 days (the mock sends all)
//   POST   /merchant/players/:id/block {reason}           blockPastPlayer(player, reason, by)  (data.ts blockPlayer, with a reason)
//   DELETE /merchant/players/:id/block                    unblockPlayer(id)
// Until then it serves @arena/mocks fixtures with the mock client's latency and network scenarios, kept in memory for the
// session. Its query keys sit under ["m", …], so data.ts's invalidateMerchant() refreshes them with everything else.
import { useQuery } from "@tanstack/react-query";
import { ApiError } from "@arena/api";
import {
  BLOCKED_PLAYERS, OWNER_ARENAS, OWNER_BOOKINGS, OWNER_FEED, OWNER_REVIEWS, SETTINGS, bookingsOn, dayFrom, is, showcase,
  type BlockedPlayer, type OwnerFeedPost, type OwnerReview, type ReviewTag,
} from "@arena/mocks";
import { isBlocked } from "./data";

// ── Session state (the mock's database for these three screens)
export interface Report { reason: string; note?: string; at: string }
export interface CommunityReview extends OwnerReview { report?: Report; replyQueued?: boolean }
export interface FeedPost extends OwnerFeedPost { report?: Report; queued?: boolean }
export interface BlockedEntry extends BlockedPlayer { queued?: boolean }

const state = {
  reviews: OWNER_REVIEWS.map((r) => structuredClone(r)) as CommunityReview[],
  posts: OWNER_FEED.map((p) => structuredClone(p)) as FeedPost[],
  blocked: BLOCKED_PLAYERS.map((b) => ({ ...b })) as BlockedEntry[],
  /** Players blocked from a booking (data.ts), first seen here at this time; and those unblocked here since. */
  seen: new Map<string, string>(),
  cleared: new Set<string>(),
};

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
/** Latency and the network scenarios, as data.ts does them. Writes still land while offline, marked queued. */
async function net<T>(fn: () => T, write = false): Promise<T> {
  await wait(is("slow_network") ? 3000 + Math.random() * 2000 : 250 + Math.random() * 400);
  if (is("server_error")) throw new ApiError("server_error");
  if (is("offline") && !write) throw new ApiError("offline");
  return fn();
}
const offline = () => is("offline");
const empty = () => is("empty_everything");
const arenaName = (id: string) => OWNER_ARENAS.find((a) => a.id === id)?.name ?? "";

// ── Reviews (W10)
export type Stars = 1 | 2 | 3 | 4 | 5;
export interface RatingSummary {
  /** 0 when there are no reviews. */
  average: number;
  count: number;
  /** Reviews per star, 1 to 5. */
  distribution: Record<Stars, number>;
  waiting: number;
  /** Tags players mention, most first (twice or more). */
  mentions: { tag: ReviewTag; count: number }[];
}
export interface ReviewsData {
  reviews: CommunityReview[];
  /** "all" and each arena id. */
  summary: Record<string, RatingSummary>;
  arenas: { id: string; name: string }[];
}

function summarise(list: CommunityReview[]): RatingSummary {
  const distribution: Record<Stars, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  const tags = new Map<ReviewTag, number>();
  for (const r of list) {
    distribution[r.rating] += 1;
    for (const t of r.tags) tags.set(t, (tags.get(t) ?? 0) + 1);
  }
  const total = list.reduce((t, r) => t + r.rating, 0);
  return {
    average: list.length ? Math.round((total / list.length) * 10) / 10 : 0,
    count: list.length,
    distribution,
    waiting: list.filter((r) => !r.reply).length,
    mentions: [...tags].filter(([, n]) => n >= 2).sort((a, b) => b[1] - a[1]).map(([tag, count]) => ({ tag, count })),
  };
}

export async function reviews(): Promise<ReviewsData> {
  return net(() => {
    const arenas = OWNER_ARENAS.map((a) => ({ id: a.id, name: a.name }));
    const list = empty() ? [] : state.reviews.map((r) => structuredClone(r)).sort((a, b) => b.at.localeCompare(a.at));
    const summary: Record<string, RatingSummary> = { all: summarise(list) };
    for (const a of arenas) summary[a.id] = summarise(list.filter((r) => r.arenaId === a.id));
    return { reviews: list, summary, arenas };
  });
}

const findReview = (id: string) => {
  const r = state.reviews.find((x) => x.id === id);
  if (!r) throw new ApiError("not_found");
  return r;
};

/** Post, change or (with null) take back the owner's reply. Returns the reply it replaced, for Undo. */
export async function replyToReview(id: string, text: string | null) {
  return net(() => {
    const r = findReview(id);
    const previous = r.reply?.text ?? null;
    if (text === null || !text.trim()) delete r.reply;
    else r.reply = { text: text.trim(), at: new Date().toISOString() };
    r.replyQueued = offline() && !!r.reply;
    return { review: structuredClone(r), previous };
  }, true);
}

/** Report a review to ARENA, or (with null) withdraw the report. */
export async function reportReview(id: string, report: Omit<Report, "at"> | null) {
  return net(() => {
    const r = findReview(id);
    if (report) r.report = { ...report, at: new Date().toISOString() };
    else delete r.report;
    return structuredClone(r);
  }, true);
}

// ── Live Feed (W11)
export async function ownerFeed(): Promise<FeedPost[]> {
  return net(() => (empty() ? [] : state.posts.map((p) => structuredClone(p)).sort((a, b) => b.at.localeCompare(a.at))));
}

const findPost = (id: string) => {
  const p = state.posts.find((x) => x.id === id);
  if (!p) throw new ApiError("not_found");
  return p;
};

/** Highlight one post (or none, with null). One at a time: the old one steps down. Returns the old one's id, for Undo. */
export async function highlightPost(id: string | null) {
  return net(() => {
    if (id && findPost(id).report) throw new ApiError("server_error");
    const previous = state.posts.find((p) => p.highlighted)?.id ?? null;
    for (const p of state.posts) {
      p.highlighted = p.id === id;
      p.queued = offline() && p.id === id;
    }
    return { highlighted: id, previous };
  }, true);
}

/** Report a post to ARENA. A reported post can't stay highlighted, so it steps down; `wasHighlighted` lets Undo put it back. */
export async function reportPost(id: string, report: Omit<Report, "at">) {
  return net(() => {
    const p = findPost(id);
    const wasHighlighted = !!p.highlighted;
    p.report = { ...report, at: new Date().toISOString() };
    p.reported = true;
    p.highlighted = false;
    return { post: structuredClone(p), wasHighlighted };
  }, true);
}
/** Undo for reportPost. */
export async function withdrawPostReport(id: string, rehighlight: boolean) {
  return net(() => {
    const p = findPost(id);
    delete p.report;
    p.reported = false;
    if (rehighlight) for (const x of state.posts) x.highlighted = x.id === id;
    return structuredClone(p);
  }, true);
}

// ── Blocked players (W12)
export interface PastPlayer {
  id: string;
  name: string;
  phone: string;
  games: number;
  lastAt: string;
  lastArena: string;
  /** Every booking's player id for this person (the fixtures give each booking its own). */
  playerIds: string[];
  blocked: boolean;
}

// The fixture names include a few team labels; a team isn't a player account, so the search leaves them out.
const TEAM = /\b(FC|Ballers|Stars)\b/;
const slug = (name: string) => name.toLowerCase().replace(/[^a-z]+/g, "_");
let pastCache: Omit<PastPlayer, "blocked">[] | null = null;
/** Who played or booked in the last 60 days, newest first, one row per person. */
function past(): Omit<PastPlayer, "blocked">[] {
  if (pastCache) return pastCache;
  const now = showcase.NOW.getTime();
  const days = Array.from({ length: 60 }, (_, i) => dayFrom(-60 + i));
  const all = [...days.flatMap((d) => bookingsOn(d)), ...OWNER_BOOKINGS.filter((b) => Date.parse(b.start) <= now)];
  const people = new Map<string, Omit<PastPlayer, "blocked">>();
  for (const b of all) {
    if (b.status === "cancelled" || b.status === "released" || !b.playerPhone || TEAM.test(b.player.name)) continue;
    const id = `pp_${slug(b.player.name)}`;
    const p = people.get(id);
    if (!p) people.set(id, { id, name: b.player.name, phone: b.playerPhone, games: 1, lastAt: b.start, lastArena: b.arena.name, playerIds: [b.player.id] });
    else {
      p.games += 1;
      p.playerIds.push(b.player.id);
      if (b.start > p.lastAt) Object.assign(p, { lastAt: b.start, lastArena: b.arena.name, phone: b.playerPhone });
    }
  }
  pastCache = [...people.values()].sort((a, b) => b.lastAt.localeCompare(a.lastAt));
  return pastCache;
}

/** The signed-in owner's first name, as data.ts's owner() names them: who blocked from a booking's drawer. */
const ownerFirst = () => SETTINGS.contacts[0]?.name.split(" ")[0] ?? "";
/** Players blocked from a booking's drawer (data.ts keeps them as booking player ids, with no reason). */
function fromBookings(): BlockedEntry[] {
  const out: BlockedEntry[] = [];
  for (const p of past()) {
    if (!p.playerIds.some(isBlocked) || state.blocked.some((b) => b.id === p.id) || state.cleared.has(p.id)) continue;
    if (!state.seen.has(p.id)) state.seen.set(p.id, new Date().toISOString());
    out.push({ id: p.id, name: p.name, phone: p.phone, reason: "", at: state.seen.get(p.id)!, by: ownerFirst() });
  }
  return out;
}

export async function blockedPlayers(): Promise<BlockedEntry[]> {
  return net(() => (empty() ? [] : [...state.blocked.map((b) => ({ ...b })), ...fromBookings()].sort((a, b) => b.at.localeCompare(a.at))));
}

export async function pastPlayers(): Promise<PastPlayer[]> {
  return net(() => {
    if (empty()) return [];
    const blocked = new Set(state.blocked.map((b) => b.id));
    return past().map((p) => ({ ...p, playerIds: [...p.playerIds], blocked: blocked.has(p.id) || (!state.cleared.has(p.id) && p.playerIds.some(isBlocked)) }));
  });
}

export async function blockPastPlayer(player: PastPlayer, reason: string, by: string) {
  return net(() => {
    state.cleared.delete(player.id);
    const entry: BlockedEntry = { id: player.id, name: player.name, phone: player.phone, reason: reason.trim(), at: new Date().toISOString(), by };
    if (offline()) entry.queued = true;
    state.blocked = [entry, ...state.blocked.filter((b) => b.id !== player.id)];
    return { ...entry };
  }, true);
}

/** Unblock one player. Returns the entry as it was, so Undo can put it back with restoreBlock. */
export async function unblockPlayer(id: string) {
  return net(() => {
    const entry = state.blocked.find((b) => b.id === id);
    state.blocked = state.blocked.filter((b) => b.id !== id);
    state.cleared.add(id);
    return entry ? { ...entry } : { id, name: "", phone: "", reason: "", at: state.seen.get(id) ?? new Date().toISOString(), by: "" };
  }, true);
}
export async function restoreBlock(entry: BlockedEntry) {
  return net(() => {
    state.cleared.delete(entry.id);
    if (entry.reason || BLOCKED_PLAYERS.some((b) => b.id === entry.id) || !state.seen.has(entry.id)) {
      state.blocked = [{ ...entry }, ...state.blocked.filter((b) => b.id !== entry.id)];
    }
    return { ...entry };
  }, true);
}

export { arenaName };

// ── Query hooks (under ["m"], so invalidateMerchant() and useOwnerAction refresh them)
export const ck = {
  reviews: ["m", "community", "reviews"] as const,
  feed: ["m", "community", "feed"] as const,
  blocked: ["m", "community", "blocked"] as const,
  players: ["m", "community", "players"] as const,
};
export const useReviews = () => useQuery({ queryKey: ck.reviews, queryFn: reviews });
export const useOwnerFeed = () => useQuery({ queryKey: ck.feed, queryFn: ownerFeed });
export const useBlockedPlayers = () => useQuery({ queryKey: ck.blocked, queryFn: blockedPlayers });
export const usePastPlayers = (enabled: boolean) => useQuery({ queryKey: ck.players, queryFn: pastPlayers, enabled });
