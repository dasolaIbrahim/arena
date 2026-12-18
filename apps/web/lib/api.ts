// The one place the web app gets its API client. Today: the mock backend (fixtures, scenarios, fake realtime).
// When the backend is live, set NEXT_PUBLIC_API_URL and the same screens talk to it through the same ApiClient interface.
import { createHttpClient, type ApiClient } from "@arena/api";
import { createMockClient, initScenarios } from "@arena/mocks";

let client: ApiClient | null = null;

export function api(): ApiClient {
  if (client) return client;
  const url = process.env.NEXT_PUBLIC_API_URL;
  if (url) {
    client = createHttpClient({ baseUrl: url, getToken: () => (typeof localStorage === "undefined" ? undefined : localStorage.getItem("arena.token") ?? undefined) });
  } else {
    if (typeof window !== "undefined") initScenarios();
    client = createMockClient({ ambient: true });
  }
  return client;
}
