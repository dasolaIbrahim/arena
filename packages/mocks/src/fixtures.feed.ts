// TODO(api): GET /feed?filter=near|following|arena&cursor, POST /posts (multipart), POST /posts/:id/like, POST /posts/:id/report,
// POST /reviews. Eight posts from Lagos pitches, with the photos the app already ships (apps/mobile/public/tiles).
// Read through apps/mobile/src/features/feed/data.ts.
import { lagosDay } from "./fixtures.history";
import { at } from "./showcase";

export interface FeedMediaFixture { kind: "photo" | "video"; url: string; alt: string; poster?: string; bytes: number }
export interface FeedPostFixture {
  id: string;
  user: { name: string; avatarUrl?: string };
  arenaId: string;
  at: string;
  media: FeedMediaFixture;
  caption: string;
  likes: number;
  /** The player follows this person (the Following filter). */
  following?: boolean;
}

const on = (n: number, hhmm: string) => at(lagosDay(n), hhmm);

export const FEED_POSTS: readonly FeedPostFixture[] = [
  { id: "post_1", user: { name: "Chidi Okafor" }, arenaId: "arena_01", at: on(0, "07:40"), following: true, likes: 42,
    media: { kind: "video", url: "/tiles/night-run.mp4", poster: "/tiles/night-run.jpg", alt: "A player running across a floodlit pitch at night", bytes: 2_400_000 },
    caption: "5–3 under the lights. Legends at 7 pm, same time next week." },
  { id: "post_2", user: { name: "Tunde Bello" }, arenaId: "arena_04", at: on(0, "06:55"), likes: 18,
    media: { kind: "photo", url: "/tiles/hoops-night.jpg", alt: "A basketball court under one light at night", bytes: 640_000 },
    caption: "Early run at Yaba. Nets are new, court's empty till 8." },
  { id: "post_3", user: { name: "Dapo Raji" }, arenaId: "arena_13", at: on(-1, "21:10"), following: true, likes: 31,
    media: { kind: "photo", url: "/tiles/padel-aerial.jpg", alt: "Padel courts from above", bytes: 710_000 },
    caption: "Ikoyi Padel Open starts tomorrow. Court 1 looking proper." },
  { id: "post_4", user: { name: "Seun Bakare" }, arenaId: "arena_06", at: on(-1, "20:30"), likes: 57,
    media: { kind: "photo", url: "/tiles/pitch-lights.jpg", alt: "Floodlights over an artificial pitch at night", bytes: 820_000 },
    caption: "Full house in Ikeja tonight. Christmas 5s has 2 spots left." },
  { id: "post_5", user: { name: "Tobi Adeyemi", avatarUrl: "/tiles/avatar.jpg" }, arenaId: "arena_28", at: on(-1, "19:45"), likes: 12,
    media: { kind: "photo", url: "/tiles/pitch-player.jpg", alt: "A player on the ball in a caged pitch", bytes: 590_000 },
    caption: "The Cage, 9 pm. Walk in, pay at the venue." },
  { id: "post_6", user: { name: "Kola Martins" }, arenaId: "arena_06", at: on(-2, "21:40"), following: true, likes: 88,
    media: { kind: "photo", url: "/tiles/night-trophy.jpg", alt: "A team lifting a trophy under floodlights", bytes: 760_000 },
    caption: "Winter League done. Agege Rovers, champions." },
  { id: "post_7", user: { name: "Ngozi Umeh" }, arenaId: "arena_02", at: on(-2, "18:20"), likes: 24,
    media: { kind: "video", url: "/tiles/night-stride.mp4", poster: "/tiles/night-stride.jpg", alt: "A player in full stride on a floodlit pitch", bytes: 3_100_000 },
    caption: "Pitch B after the rain. Still played." },
  { id: "post_8", user: { name: "Femi Adewale" }, arenaId: "arena_16", at: on(-3, "17:05"), likes: 9,
    media: { kind: "photo", url: "/tiles/day-touch.jpg", alt: "A player controlling the ball on an artificial pitch", bytes: 680_000 },
    caption: "Ajah on a Sunday. Pay at the venue, ₦8,000 the hour." },
];
