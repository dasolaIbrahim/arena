// TODO(api): GET /feed?filter=near|following|arena, POST /posts (multipart, returns the moderation state), POST /posts/:id/like,
// POST /posts/:id/report, POST /reviews. The fixtures answer the feed with the mock's latency and network scenarios; the posts
// you make, your likes and the data-saver preference stay on this phone until the endpoints exist.
import { create } from "zustand";
import { ARENAS, FEED_POSTS, is, type FeedPostFixture } from "@arena/mocks";
import { net } from "@/features/tournaments/data";

export type FeedFilter = keyof import("@arena/copy").Copy["live"]["filters"];
export type PostStatus = "uploading" | "checking" | "failed" | "live";
export interface LocalPost { id: string; arenaId: string; caption: string; photo: string; status: PostStatus; progress: number; at: string }

type State = {
  posts: LocalPost[];
  liked: Record<string, true>;
  dataSaver: boolean;
  add: (p: LocalPost) => void;
  update: (id: string, patch: Partial<LocalPost>) => void;
  toggleLike: (id: string) => void;
  setDataSaver: (v: boolean) => void;
};
export const useFeedLocal = create<State>((set) => ({
  posts: [],
  liked: {},
  dataSaver: true,
  add: (p) => set((s) => ({ posts: [p, ...s.posts] })),
  update: (id, patch) => set((s) => ({ posts: s.posts.map((p) => (p.id === id ? { ...p, ...patch } : p)) })),
  toggleLike: (id) => set((s) => { const liked = { ...s.liked }; if (liked[id]) delete liked[id]; else liked[id] = true; return { liked }; }),
  setDataSaver: (dataSaver) => set({ dataSaver }),
}));

export const arenaOf = (id: string) => ARENAS.find((a) => a.id === id);
/** The arenas you played most recently: the suggested tags on a new post. */
export const RECENT_ARENA_IDS = ["arena_01", "arena_04", "arena_28"] as const;

export function listFeed(filter: FeedFilter, arenaId: string = RECENT_ARENA_IDS[0]): Promise<FeedPostFixture[]> {
  return net(() => {
    if (is("empty_everything")) return [];
    const by = (a: FeedPostFixture, b: FeedPostFixture) => b.at.localeCompare(a.at);
    if (filter === "following") return FEED_POSTS.filter((p) => p.following).sort(by);
    if (filter === "arena") return FEED_POSTS.filter((p) => p.arenaId === arenaId).sort(by);
    return [...FEED_POSTS].sort((a, b) => (arenaOf(a.arenaId)?.distanceKm ?? 99) - (arenaOf(b.arenaId)?.distanceKm ?? 99) || by(a, b));
  });
}

/** The upload a new post shows in the feed: progress, then a short moderation check, then live (or failed under server_error). */
export function startUpload(id: string) {
  const { update } = useFeedLocal.getState();
  let p = 0;
  const tick = setInterval(() => {
    p = Math.min(1, p + 0.18);
    update(id, { progress: p });
    if (p >= 1) {
      clearInterval(tick);
      if (is("server_error") || is("offline")) { update(id, { status: "failed" }); return; }
      update(id, { status: "checking" });
      setTimeout(() => update(id, { status: "live" }), 2200);
    }
  }, 350);
}

export const megabytes = (bytes: number) => `${(bytes / 1_000_000).toFixed(1)} MB`;
