// Arena lists are one endless list each (owner, 19 Dec 2026: "use endless scroll"): the next page loads as you near the
// end, from the `next` cursor the API returns. One hook for every list, and one live patch for every cached arena,
// whatever shape the cache holds (a single page, or the pages of an endless list).
import { useEffect, useMemo } from "react";
import { keepPreviousData, useInfiniteQuery, type InfiniteData } from "@tanstack/react-query";
import type { Arena, Page, RealtimeEvent, SearchQuery } from "@arena/api";
import { api } from "./api";
import { keys, queryClient } from "./query";

export function useArenaFeed(q: SearchQuery, enabled = true) {
  const feed = useInfiniteQuery({
    queryKey: keys.arenaFeed(q),
    queryFn: ({ pageParam }) => api().arenas.search({ ...q, cursor: pageParam }),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (last) => last.next,
    placeholderData: keepPreviousData,
    enabled,
  });
  const items = useMemo(() => feed.data?.pages.flatMap((p) => p.items), [feed.data]);
  /** Call from `onEndReached`. Does nothing while a page is on its way, at the end, or after a failed page (the footer offers Retry). */
  const more = () => {
    if (feed.hasNextPage && !feed.isFetchingNextPage && !feed.isFetchNextPageError) void feed.fetchNextPage();
  };
  return { ...feed, items, more };
}

type Changed = Extract<RealtimeEvent, { type: "arena.changed" }>;
type Cached = Page<Arena> | InfiniteData<Page<Arena>>;

const patch = (p: Page<Arena>, e: Changed): Page<Arena> => ({
  ...p,
  items: p.items.map((a) => (a.id === e.arenaId ? { ...a, status: e.status, state: e.state, liveCount: e.liveCount, liveUntil: e.liveUntil } : a)),
});

/** Live changes land in the cache in place, so a status pill flips without a refetch. */
export function useLiveArenas() {
  useEffect(() => api().realtime.subscribe("arenas", (e) => {
    if (e.type !== "arena.changed") return;
    queryClient.setQueriesData<Cached>({ queryKey: ["arenas"] }, (old) =>
      !old ? old : "pages" in old ? { ...old, pages: old.pages.map((p) => patch(p, e)) } : patch(old, e));
  }), []);
}
