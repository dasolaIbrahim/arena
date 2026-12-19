// One QueryClient for the app. Screens read through TanStack Query (`useQuery`, `useMutation`) over `api()`; the mock
// and the real backend answer the same calls. Keys are listed here so invalidations stay consistent across screens.
import { QueryClient } from "@tanstack/react-query";

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: { staleTime: 30_000, retry: 1, refetchOnWindowFocus: false },
  },
});

export const keys = {
  me: ["me"] as const,
  arenas: (q: object) => ["arenas", q] as const,
  /** An endless list (lib/arenas.ts). Shares the "arenas" prefix so live patches reach it. */
  arenaFeed: (q: object) => ["arenas", "feed", q] as const,
  arena: (id: string) => ["arena", id] as const,
  availability: (id: string, date: string, duration: number) => ["availability", id, date, duration] as const,
  bookings: (filter: string) => ["bookings", filter] as const,
  booking: (id: string) => ["booking", id] as const,
  refundPreview: (id: string) => ["refund-preview", id] as const,
};
