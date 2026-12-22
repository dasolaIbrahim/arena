// One QueryClient for the web app. Screens read through TanStack Query over `api()` and the feature data modules; the
// mock and the real backend answer the same calls. Keys live beside the hooks that use them (features/*/data.ts).
import { QueryClient } from "@tanstack/react-query";

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: { staleTime: 30_000, retry: 1, retryDelay: 300, refetchOnWindowFocus: false },
  },
});
