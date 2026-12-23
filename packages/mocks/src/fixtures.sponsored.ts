// TODO(api): GET /sponsored?placement=home.near|explore.list&near=lat,lng returns the paid listings for one place in the
// app, already checked for dates and budget; POST /sponsored/:id/seen and /tap count them. Each listing is one business
// filling in the motion template (docs/screens/sponsored.md): its photo (or a short clip), its name, one offer line and
// one action. The team meeting of 20 Dec 2026: paid places move, unpaid stay still, and every one is labelled.
import type { Photo, Sport } from "@arena/api";
import { ARENAS } from "./fixtures";

/**
 * Where a sponsored card may go. One card at most per shelf or list, and never in first place. `home.board` is the
 * exception that is its own place: Home's Sponsored section, the pitch-side board, where up to four paid arenas take
 * turns in one card slot (docs/screens/sponsored.md §10). Its arenas are never the paid card in "Near you".
 */
export type SponsoredPlacement = "home.near" | "explore.list" | "home.board";
/** The action the business picks from a fixed list, so the words stay in the app's voice (en.sponsored.action). */
export type SponsoredAction = "book" | "offer" | "site";

export interface SponsoredListing {
  id: string;
  /** The business, as players will read it. */
  business: string;
  /** What a tap opens: an arena page in the app, or the business's own page. */
  target: { kind: "arena"; arenaId: string } | { kind: "link"; url: string };
  /** For the line under the name ("Yaba · 4.1 km") and for the filters: a padel listing leaves a football-only list. */
  area: string;
  sport?: Sport;
  /** The poster: the first frame and the still. Thumbhash first on slow data. */
  photo: Photo;
  /** Optional clip: 720p, 6 to 8 s, muted, H.264 MP4 and WebM, under 1.5 MB. Never fetched on Data saver or cellular. */
  video?: { url: string; bytes: number; seconds: number };
  /** The business's own words: one line, six words at most, no full stop. */
  offer: string;
  action: SponsoredAction;
  placements: SponsoredPlacement[];
  /** The paid run, Lagos time. */
  starts: string;
  ends: string;
}

const arena = (id: string) => ARENAS.find((a) => a.id === id)!;

// Two businesses on the demo in the shelves (one in Home's "Near you", one in Explore's list), and three on Home's
// pitch-side board. Photos are the arenas' own. The board's three are other arenas than the two above, so no arena is
// paid twice on one screen, and none is the Top rated arena, which sits one section away.
export const SPONSORED: readonly SponsoredListing[] = [
  {
    id: "sp_yaba",
    business: "Yaba Sports Hub",
    target: { kind: "arena", arenaId: "arena_04" },
    area: arena("arena_04").area,
    sport: "basketball",
    photo: { url: "/tiles/hoops-night.jpg", alt: "A floodlit basketball court at Yaba Sports Hub" },
    offer: "₦2,000 off your first hour",
    action: "book",
    placements: ["home.near"],
    starts: "2026-12-15T00:00:00+01:00",
    ends: "2027-01-15T23:59:00+01:00",
  },
  {
    id: "sp_ikoyi",
    business: "Ikoyi Padel",
    target: { kind: "arena", arenaId: "arena_13" },
    area: arena("arena_13").area,
    sport: "padel",
    photo: { url: "/tiles/padel-aerial.jpg", alt: "Padel courts at Ikoyi Padel from above" },
    offer: "Rackets free on weeknights",
    action: "book",
    placements: ["explore.list"],
    starts: "2026-12-15T00:00:00+01:00",
    ends: "2027-01-15T23:59:00+01:00",
  },
  {
    id: "sp_lekki",
    business: "Lekki Sports Park",
    target: { kind: "arena", arenaId: "arena_08" },
    area: arena("arena_08").area,
    sport: "football5",
    photo: { url: "/tiles/day-touch.jpg", alt: "A five-a-side pitch at Lekki Sports Park in daylight" },
    offer: "Free water for the whole team",
    action: "book",
    placements: ["home.board"],
    starts: "2026-12-15T00:00:00+01:00",
    ends: "2027-01-15T23:59:00+01:00",
  },
  {
    id: "sp_legends",
    business: "Legends Court",
    target: { kind: "arena", arenaId: "arena_01" },
    area: arena("arena_01").area,
    sport: "football5",
    photo: { url: "/tiles/night-run.jpg", alt: "Players running on the floodlit pitch at Legends Court" },
    offer: "Night games, first half hour free",
    action: "offer",
    placements: ["home.board"],
    starts: "2026-12-15T00:00:00+01:00",
    ends: "2027-01-15T23:59:00+01:00",
  },
  {
    id: "sp_magodo",
    business: "Magodo Sports Club",
    target: { kind: "arena", arenaId: "arena_21" },
    area: arena("arena_21").area,
    sport: "football5",
    photo: { url: "/tiles/turf-calm.jpg", alt: "The turf at Magodo Sports Club, still and empty" },
    offer: "Bibs and balls free on Saturdays",
    action: "book",
    placements: ["home.board"],
    starts: "2026-12-15T00:00:00+01:00",
    ends: "2027-01-15T23:59:00+01:00",
  },
];
