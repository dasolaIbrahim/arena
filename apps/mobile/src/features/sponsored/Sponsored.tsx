// Sponsored places in the player's lists (team meeting, 20 Dec 2026; spec docs/screens/sponsored.md). One paid card at
// most per shelf or list, never in first place, and only when it fits what the player asked for: a padel listing leaves
// a football-only list, and a text search shows only what was searched for. The same arena never shows twice in a list.
// TODO(api): GET /sponsored?placement=… replaces SPONSORED (the API checks dates and budget); POST /sponsored/:id/seen
// when half the card has been in view for a second, and /tap on a tap.
import { Linking } from "react-native";
import { useRouter } from "expo-router";
import type { Arena } from "@arena/api";
import { en } from "@arena/copy";
import { km } from "@arena/format";
import { ARENAS, SPONSORED, type SponsoredListing, type SponsoredPlacement } from "@arena/mocks";
import { SponsoredCard } from "@arena/ui-native";

export interface SponsoredItem { kind: "sponsored"; listing: SponsoredListing }

export const isSponsored = (x: Arena | SponsoredItem): x is SponsoredItem => "kind" in x && x.kind === "sponsored";
export const itemKey = (x: Arena | SponsoredItem) => (isSponsored(x) ? `sponsored:${x.listing.id}` : x.id);

/** The arena a listing opens, when it opens one. */
export function sponsoredArena(l: SponsoredListing) {
  const to = l.target;
  return to.kind === "arena" ? ARENAS.find((a) => a.id === to.arenaId) : undefined;
}

/** The running listing for one place in the app that fits the player's choices, if there is one. */
export function sponsoredFor(placement: SponsoredPlacement, fits: (l: SponsoredListing) => boolean = () => true) {
  return SPONSORED.find((l) => l.placements.includes(placement) && fits(l));
}

/**
 * Puts one sponsored card into a list at `at` (1 = second place; never first). The list needs that many real results
 * first, so a short list shows none; the sponsored arena's plain card leaves the list, so it shows once.
 */
export function withSponsored(items: readonly Arena[], listing: SponsoredListing | undefined, at: number): (Arena | SponsoredItem)[] {
  const arenaId = listing && sponsoredArena(listing)?.id;
  const rest = arenaId ? items.filter((a) => a.id !== arenaId) : [...items];
  if (!listing || at < 1 || rest.length < at) return [...items];
  return [...rest.slice(0, at), { kind: "sponsored", listing }, ...rest.slice(at)];
}

/** How many paid arenas the board turns through: the dots and the pause button share the title's row with the title. */
export const BOARD_MAX = 4;

/**
 * The paid arenas for Home's Sponsored board (placement `home.board`), in running order. The board shows arenas, so a
 * listing that opens a business's own page has no card here. `fits` is what the player asked for (a sport chip). The
 * arena that is the paid card in "Near you" (`near`) never turns up on the board: one arena is paid once on a screen.
 */
export function sponsoredBoard(fits: (l: SponsoredListing) => boolean = () => true, near?: SponsoredListing) {
  const taken = near && sponsoredArena(near)?.id;
  return SPONSORED.filter((l) => l.placements.includes("home.board") && l.target.kind === "arena" && fits(l) && l.target.arenaId !== taken).slice(0, BOARD_MAX);
}

/** A listing as a card in the list it sits in: opens the arena, or the business's own page. */
export function SponsoredSlot({ listing: l, shape }: { listing: SponsoredListing; shape: "card" | "square" }) {
  const router = useRouter();
  const a = sponsoredArena(l);
  const distance = a?.distanceKm !== undefined ? km(a.distanceKm) : undefined;
  // The square has room for the label alone; the card adds the area and distance after it.
  const where = shape === "square" ? undefined : [l.area, distance].filter(Boolean).join(" · ");
  const open = () => {
    if (l.target.kind === "arena") router.push(`/arena/${l.target.arenaId}`);
    else void Linking.openURL(l.target.url);
  };
  return (
    <SponsoredCard shape={shape} photo={l.photo} video={l.video?.url} name={l.business} offer={l.offer}
      action={en.sponsored.action[l.action]} where={where} onPress={open} />
  );
}
