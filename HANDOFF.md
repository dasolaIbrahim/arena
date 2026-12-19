# HANDOFF · from the mock backend to the real API

Written for the engineers who take this front end and connect it to ARENA's backend. Everything the screens need from a
server goes through one typed client. Swap the adapter, keep the screens.

## 1. The one switch

| App | Variable | Where | Effect when set |
|---|---|---|---|
| Phone (`apps/mobile`) | `EXPO_PUBLIC_API_URL` | `apps/mobile/.env` (copy `.env.example`) | `src/lib/api.ts` builds the HTTP client; the session token from the app store goes on every call as `Authorization: Bearer …` |
| Web (`apps/web`) | `NEXT_PUBLIC_API_URL` | `apps/web/.env.local` (copy `.env.example`) | `lib/api.ts` builds the HTTP client; the token comes from `localStorage["arena.token"]` |

Unset, both apps run on `@arena/mocks` (fixtures, the scenario switcher, fake realtime). Nothing in a screen knows which one it has.

## 2. The contract (`packages/api`)

- `src/schema.ts`: zod schemas for every type (Arena, Slot, Hold, Booking, User, Session, RefundPreview, Strike, realtime events). **The HTTP adapter parses every response with these**, so a shape drift fails at the boundary with `ApiError("invalid_response")` instead of deep inside a screen. Change the schema and the backend together.
- `src/client.ts`: the `ApiClient` interface the screens call, and `ApiError` with its codes (`offline`, `timeout`, `server_error`, `not_found`, `otp_wrong`, `slot_taken`, `hold_expired`, `payment_failed`, `prepay_required`, `blocked_by_arena`, `checkin_too_early`, `checkin_far`, `checkin_closed`, `location_denied`, `invalid_response`). Screens branch on the code, never on HTTP status.
- `src/http.ts`: the adapter. Paths below are the studio's proposal; change them here to match your OpenAPI and nothing else moves.

| Client call | Proposed request | Response schema |
|---|---|---|
| `auth.sendOtp(phone)` | `POST /auth/otp` `{phone}` | none |
| `auth.verifyOtp(phone, code)` | `POST /auth/otp/verify` `{phone, code}` | `Session` |
| `auth.me()` | `GET /me` | `User` (its `standing` carries `strikesIn30Days`, `strikesClearOn`, the day the oldest strike drops off, for the strikes tile on Home, and `prepayRequiredUntil`) |
| `auth.savePrefs(prefs)` | `PUT /me/prefs` `{sports: Sport[], times: ("mornings"\|"afternoons"\|"evenings"\|"weekends")[], style?: "solo"\|"team"\|"both"}` | `User` (with `prefs` set). The last sign-up step (P05) and Profile's "Your game" row send it; the step can be skipped, so `User.prefs` is optional and a user without it is asked once, after Location |
| `arenas.search(q)` | `GET /arenas?lat&lng&sport&text&sort&cursor&limit` | `Page<Arena>`: `next` is the cursor of the following page, left out on the last one. Lists load page by page as you scroll (default page size is the server's; the mock uses 8); the map sends `limit=50` to get every pin at once. |
| `arenas.get(id)` | `GET /arenas/:id` | `Arena` |
| `arenas.availability(id, date, durationMin)` | `GET /arenas/:id/availability?date&duration` | `Slot[]` |
| `bookings.hold(slot, bookFor?)` | `POST /holds` `{arenaId, start, end, bookFor: {kind:"me"} \| {kind:"team", teamId}}` | `Hold` |
| `bookings.pay(holdId)` | `POST /holds/:id/pay` | `PaystackInit` (`authorizationUrl`, `reference`) |
| `bookings.confirmPayment(holdId, reference)` | `POST /holds/:id/confirm` `{reference}` | `Booking` |
| `bookings.confirmPayAtVenue(holdId)` | `POST /holds/:id/pay-at-venue` | `Booking` |
| `bookings.list(filter)` | `GET /bookings?filter=upcoming\|past\|all` | `Booking[]` |
| `bookings.get(id)` | `GET /bookings/:id` | `Booking` |
| `bookings.refundPreview(id)` | `GET /bookings/:id/refund-preview` | `RefundPreview` |
| `bookings.cancel(id)` | `POST /bookings/:id/cancel` | `Booking` |
| `bookings.checkIn(id, {lat, lng})` | `POST /bookings/:id/check-in` | `Booking` |
| `merchant.markInUse(arenaId, minutes)` | `POST /merchant/arenas/:id/in-use` `{minutes}` | `Arena` |
| `merchant.release(arenaId)` | `POST /merchant/arenas/:id/release` | `Arena` |
| `realtime.subscribe(channel, cb)` | `GET /realtime?channel=` as server-sent events | `ArenaChanged` \| `BookingChanged` |

Channels: `arenas` (everything near the user), `arena:<id>`, `merchant:<ownerId>`. Events: `arena.changed` (status, state, liveCount, liveUntil) and `booking.changed` (bookingId, status). Markers, tickets and the owner's lanes update from these.

Money is always kobo integers in `Money { amountKobo, currency: "NGN" }` and is **never computed in the UI**: price breakdowns, refunds and strikes come from the server. The mock's `packages/mocks/src/rules.ts` only exists so the demo adds up.

## 3. Not in the contract yet (fixtures behind adapters)

Where the prototype shows data the contract has no endpoint for, the screen reads a small adapter in its feature folder whose top comment starts `// TODO(api):` and names the endpoint to add. Find them all with:

```bash
grep -rn "TODO(api)" apps packages --include=*.ts --include=*.tsx
```

Each adapter returns the same shape the screen would get from `ApiClient`; replacing one means adding the method to `client.ts`, the schema to `schema.ts`, the path to `http.ts`, and deleting the adapter. Expected list after the Phase 4–7 build: tournaments (list, detail, mine), feed (posts, create), reviews, notifications (player and owner), owner's day view and "needs you" list, offline bookings, payment links, earnings and transactions, verification status, strikes and disputes.

## 4. Scenarios (how every state is reachable)

`packages/mocks/src/scenarios.ts` lists the switchable states (new user, a game tonight, check-in open, one strike, prepay required, hold expiring, payment failed, offline, slow network, server error, empty, owner pending…). On the web they live in the URL (`?scenario=offline,slow_network`) and the panel; on the phone in the Scenarios sheet (Menu → Studio). The mock client reads them on every call. They are a test harness, not product: with a real API they do nothing.

## 5. Design system and tokens

- `tokens/tokens.json` is the only source of colour, type, spacing, radius, motion and glass. `pnpm --filter @arena/tokens build` writes `packages/tokens/src/generated.ts` (theme objects) and `tokens.css` (CSS variables). Components never hold raw values.
- `packages/ui-native` and `packages/ui-web` are twins (same names and props). Every component shows every state in the Kitchen Sinks (`/kitchen-sink` on the phone, `/design-system/web` on the web) and on the design-system site.
- Copy lives in `packages/copy/src/en.ts` by screen area; formatting in `packages/format` (`naira`, `time` → "7 pm", `km`).

## 6. Deploy

Static files on Netlify, published from a machine with a Netlify token in an env file outside the repo (see README). The app site is the phone app's web build at the root (`scripts/build-app-site.mjs`); the design-system site is the web export plus the same app under `/phone` (`scripts/build-design-site.mjs`). For the stores: `npx expo prebuild` then EAS Build; the native folders are generated and git-ignored.

## 7. Known gaps

- Persistence on native is in memory (`apps/mobile/src/lib/store.ts`); the web uses localStorage. Pick `expo-sqlite/kv-store` or MMKV for the device.
- No map SDK: Explore draws a night map in SVG from arena coordinates relative to the user. Swap in Mapbox or Google Maps behind the same `MapPin` markers when keys exist.
- Paystack is mocked: `pay()` returns an authorization URL; the real flow opens it in a web view and calls `confirmPayment` with the reference.
- Light theme is designed in tokens but not built (owner: dark only for now; a switch sits in the Menu).
- Open product questions are in `docs/11_open_questions.md` (for example who pays the service fee on a team booking, #16).
