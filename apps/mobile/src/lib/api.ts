// The one place the app gets its data. With EXPO_PUBLIC_API_URL set it talks to the real backend; otherwise the typed
// mock serves the same ApiClient contract (docs/08), so screens never know the difference.
import { createHttpClient, type ApiClient } from "@arena/api";
import { createMockClient } from "@arena/mocks";

let client: ApiClient | undefined;
export function api(): ApiClient {
  if (client) return client;
  const base = process.env.EXPO_PUBLIC_API_URL;
  client = base ? createHttpClient({ baseUrl: base }) : createMockClient({ ambient: true });
  return client;
}
