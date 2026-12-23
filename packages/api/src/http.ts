// The http adapter: the backend team fills in paths here and nothing else changes. Every response is parsed with the zod
// schema, so a contract drift fails loudly at the boundary ("invalid_response") instead of deep inside a screen.
// Paths are the studio's proposal; confirm them against the backend's OpenAPI (HANDOFF.md lists each one).
import { z } from "zod";
import { ApiError, type ApiClient, type ApiErrorCode } from "./client";
import * as S from "./schema";
import { OwnerReferralHistory, PlayerReferralHistory } from "./referral";

export interface HttpOptions {
  baseUrl: string;
  getToken?: () => string | undefined;
  /** Optional: maps the backend's error codes to ours. Default reads `{ code }` from the body. */
  mapError?: (status: number, body: unknown) => ApiErrorCode;
  timeoutMs?: number;
}

export function createHttpClient(opts: HttpOptions): ApiClient {
  const timeoutMs = opts.timeoutMs ?? 15000;

  async function call<T extends z.ZodTypeAny>(method: string, path: string, schema: T, body?: unknown): Promise<z.infer<T>> {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), timeoutMs);
    let res: Response;
    try {
      const token = opts.getToken?.();
      res = await fetch(opts.baseUrl + path, {
        method,
        signal: ctrl.signal,
        headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) },
        body: body === undefined ? undefined : JSON.stringify(body),
      });
    } catch (e) {
      throw new ApiError((e as Error).name === "AbortError" ? "timeout" : "offline");
    } finally {
      clearTimeout(timer);
    }
    const json: unknown = res.status === 204 ? undefined : await res.json().catch(() => undefined);
    if (!res.ok) {
      const code = opts.mapError?.(res.status, json) ?? ((json as { code?: ApiErrorCode } | undefined)?.code ?? (res.status === 404 ? "not_found" : "server_error"));
      throw new ApiError(code);
    }
    const parsed = schema.safeParse(json);
    if (!parsed.success) throw new ApiError("invalid_response", `${method} ${path}: ${parsed.error.message}`);
    return parsed.data;
  }

  const q = (o: Record<string, string | number | undefined>) =>
    "?" + Object.entries(o).filter(([, v]) => v !== undefined).map(([k, v]) => `${k}=${encodeURIComponent(String(v))}`).join("&");

  return {
    auth: {
      signUp: (id, password) => call("POST", "/auth/signup", S.Session, { ...id, password }),
      logIn: (id, password) => call("POST", "/auth/login", S.Session, { ...id, password }),
      withProvider: (provider, idToken) => call("POST", `/auth/${provider}`, S.Session.extend({ isNew: z.boolean() }), { idToken }),
      requestPasswordReset: (id) => call("POST", "/auth/password/reset", z.any(), { ...id }).then(() => undefined),
      resetPassword: (token, password) => call("POST", "/auth/password", S.Session, { token, password }),
      me: () => call("GET", "/me", S.User),
      savePrefs: (prefs) => call("PUT", "/me/prefs", S.User, prefs),
    },
    arenas: {
      search: (sq) => call("GET", "/arenas" + q({ lat: sq.near?.lat, lng: sq.near?.lng, sport: sq.sport, text: sq.text, sort: sq.sort, cursor: sq.cursor, limit: sq.limit }), S.Page(S.Arena)),
      get: (id) => call("GET", `/arenas/${id}`, S.Arena),
      availability: (arenaId, date, durationMin) => call("GET", `/arenas/${arenaId}/availability` + q({ date, duration: durationMin }), z.array(S.Slot)),
    },
    bookings: {
      hold: (slot, bookFor = { kind: "me" }) => call("POST", "/holds", S.Hold, { ...slot, bookFor }),
      pay: (holdId) => call("POST", `/holds/${holdId}/pay`, S.PaystackInit),
      confirmPayment: (holdId, reference) => call("POST", `/holds/${holdId}/confirm`, S.Booking, { reference }),
      confirmPayAtVenue: (holdId) => call("POST", `/holds/${holdId}/pay-at-venue`, S.Booking),
      list: (filter) => call("GET", "/bookings" + q({ filter }), z.array(S.Booking)),
      get: (id) => call("GET", `/bookings/${id}`, S.Booking),
      refundPreview: (id) => call("GET", `/bookings/${id}/refund-preview`, S.RefundPreview),
      cancel: (id) => call("POST", `/bookings/${id}/cancel`, S.Booking),
      checkIn: (id, coords) => call("POST", `/bookings/${id}/check-in`, S.Booking, coords),
    },
    merchant: {
      markInUse: (arenaId, minutes) => call("POST", `/merchant/arenas/${arenaId}/in-use`, S.Arena, { minutes }),
      release: (arenaId) => call("POST", `/merchant/arenas/${arenaId}/release`, S.Arena),
      referralHistory: (cursor) => call("GET", "/merchant/referrals" + q({ cursor }), OwnerReferralHistory),
    },
    referral: {
      history: (cursor) => call("GET", "/me/referrals" + q({ cursor }), PlayerReferralHistory),
    },
    realtime: {
      // Server-sent events: one stream per channel. Swap for the backend's socket if it has one; the callback contract stays.
      subscribe(channel, cb) {
        if (typeof EventSource === "undefined") return () => {};
        const es = new EventSource(opts.baseUrl + "/realtime" + q({ channel }));
        es.onmessage = (m) => {
          const parsed = S.RealtimeEvent.safeParse(JSON.parse(m.data as string));
          if (parsed.success) cb(parsed.data);
        };
        return () => es.close();
      },
    },
  };
}
