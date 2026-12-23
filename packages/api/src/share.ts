// Every share carries its design (owner, 22 Dec 2026, about 14:36: "whenever user, merchants etc share anything from
// arena to anywhere else, whatever is sent should show in the way its been designed (ie the card visuals, etc)").
// The contract: what can be shared, the two image sizes and the public addresses. Each shared thing has a page at
// /s/<kind>/<id>/ whose link preview is its card (og.png, 1200 × 630), plus a story image (story.png, 1080 × 1920).
// The demo builds both for every demo item (scripts/build-share-images.mjs). TODO(api): GET /s/:kind/:id and
// GET /s/:kind/:id/og.png | story.png for things made after the build (HANDOFF.md, "Share pages and images").
import type { Arena, ArenaSummary, Booking, Photo, Sport } from "./schema";
import type { TeamAvatarData } from "./team";

/** Everything that can leave ARENA. "invite" is the referral invite, for players and for owners. */
export const SHARE_KINDS = ["arena", "game", "team", "tournament", "results", "award", "player", "payment", "invite", "post"] as const;
export type ShareKind = (typeof SHARE_KINDS)[number];
export const isShareKind = (k: string): k is ShareKind => (SHARE_KINDS as readonly string[]).includes(k);

/** The link preview (Open Graph, X's summary_large_image) and the story (WhatsApp Status, Instagram, TikTok). */
export const SHARE_SIZES = { og: { width: 1200, height: 630 }, story: { width: 1080, height: 1920 } } as const;
export type ShareSize = keyof typeof SHARE_SIZES;

/** Where shared links point: the demo site for now. Production: https://arena.ng. */
export const SHARE_BASE = "https://arena-design-system.netlify.app";

const seg = (id: string) => encodeURIComponent(id);
/** The public page, /s/arena/arena_01/; with no id, the kind's own page, /s/arena/. */
export const sharePath = (kind: ShareKind, id: string) => (id ? `/s/${kind}/${seg(id)}/` : `/s/${kind}/`);
export const shareUrl = (kind: ShareKind, id: string, base: string = SHARE_BASE) => `${base.replace(/\/$/, "")}${sharePath(kind, id)}`;
/** The item's own card image. */
export const shareImagePath = (kind: ShareKind, id: string, size: ShareSize) => `/s/${kind}/${seg(id)}/${size}.png`;
/** The kind's own card, which a link shows until the item's card exists (things made after the build). */
export const shareKindImagePath = (kind: ShareKind, size: ShareSize) => `/s/${kind}/${size}.png`;

/** The brand's six statuses: on a card always a symbol and a word. */
export type ShareStatus = "live" | "available" | "booked" | "full" | "ask" | "closed";
export type ShareTournamentStatus = "open" | "few" | "full" | "ongoing" | "finished" | "cancelled";
export interface ShareMatch { id: string; a: { name: string; score?: number }; b: { name: string; score?: number }; live?: boolean; winner?: "a" | "b" }
export interface ShareRound { name: string; matches: ReadonlyArray<ShareMatch> }
export interface ShareStanding { pos: number; team: string; p: number; w: number; d: number; l: number; gd: number; pts: number }

/**
 * What each card draws, by kind: the same data the app's own component takes (the arena card, the ticket, the
 * tournament card, the bracket, the medal, the player card, the feed post), already worded where the component wants words.
 * Nothing private goes on a public card: no booking code, no player's name on a payment, no phone numbers.
 */
export type ShareCardData =
  | { kind: "arena"; arena: Arena }
  | { kind: "game"; booking: Booking }
  | { kind: "team"; name: string; count: number; captain: { name: string; avatarUrl?: string }; area?: string; record?: string; form?: ReadonlyArray<"W" | "D" | "L">; avatar?: TeamAvatarData; sport?: Sport }
  | { kind: "tournament"; name: string; sport: Sport; dates: string; fee: string; taken: number; total: number; status: ShareTournamentStatus; photo?: Photo; steps: ReadonlyArray<string>; code?: string }
  | { kind: "results"; name: string; sport: Sport; format: "knockout" | "league"; rounds: ReadonlyArray<ShareRound>; standings?: ReadonlyArray<ShareStanding>; champion?: string; stage?: string }
  | { kind: "award"; badge: string; name: string; how: string; tier: "night" | "chalk" | "signal"; art: { glyph: string } | { text: string }; earnedBy: string; earnedOn?: string }
  | { kind: "player"; name: string; rating: number; sport: Sport; sportLabel: string; photo?: string; tierLine: string; stats: ReadonlyArray<{ value: string; label: string }>; label: string }
  | { kind: "payment"; amount: number; arena: ArenaSummary; start: string; end: string }
  | { kind: "invite"; role: "player" | "owner"; name: string; code: string; reward: string }
  | { kind: "post"; user: { name: string; avatarUrl?: string }; arena: string; time: string; media: { kind: "photo" | "video"; url: string; alt: string; poster?: string }; caption: string; likes: number }
  /** The kind's own card (the Live Pin and its headline), for things made after the build. */
  | { kind: "brand"; for: ShareKind };

/** One shareable thing, worded: the card, the words around it and where its link goes. */
export interface ShareItem {
  kind: ShareKind;
  id: string;
  /** The public page (SHARE_BASE + /s/kind/id/). */
  url: string;
  /** The card's headline: Sora display capitals, six words at most, no full stop. */
  headline: string;
  /** The one line under it; the link preview's description too. */
  line: string;
  /** The page and preview title. */
  title: string;
  /** What goes with the link in a message (the link is added after it). */
  text: string;
  /** The card image's alt text. */
  alt: string;
  /** The public page's one action, to an address on this site. */
  action: { label: string; path: string };
  /** One status on the card, symbol and word. */
  pill?: { status: ShareStatus; label: string };
  /** The card's ground: Black, or Night for player work (the ticket, the invite, the player card). */
  ground: "black" | "night";
  /** False for things made after the build: the link shows the kind's card until theirs exists. */
  built: boolean;
  card: ShareCardData;
}
