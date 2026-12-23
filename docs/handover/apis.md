The screens never talk to a server directly. Everything they need goes through one typed client, so plugging in the real backend means changing the client's wiring, not the screens. Work area by area: wire it, type-check, walk its flows against staging, then move on. Part 7 is the contract in full, and Part 8 lists every service and endpoint each user group needs.

## 1. Flip the switch

| App | Set | In |
|---|---|---|
| Phone | `EXPO_PUBLIC_API_URL` | `apps/mobile/.env` (copy `.env.example`) |
| Web | `NEXT_PUBLIC_API_URL` | `apps/web/.env.local` (copy `.env.example`) |

`apps/mobile/src/lib/api.ts` and `apps/web/lib/api.ts` read the variable. Set, they build the HTTP client; empty, they keep the mock. The session token rides on every request as `Authorization: Bearer …` (the phone reads it from the app's store, the web from `localStorage["arena.token"]`).

## 2. Match the paths to your API

`packages/api/src/http.ts` holds every request the app makes. Its paths and bodies are the studio's proposal: change them there to match your OpenAPI, and nothing else moves. Part 7 lists each call with its proposed request and response.

## 3. Keep the shapes honest

`packages/api/src/schema.ts` holds a zod schema for every type. The HTTP client parses every response with it, so a field that drifts fails at the boundary as `ApiError("invalid_response")`, naming the call, instead of breaking a screen. When the backend changes a shape, change the schema in the same pull request.

## 4. Return errors as codes

Screens branch on `ApiError` codes, never on HTTP status. Send `{ "code": "slot_taken" }` (or any code in `packages/api/src/client.ts`) in the error body, or map your errors in the client's `mapError` option. Without one, a 404 becomes `not_found`, any other failure `server_error`, a dropped connection `offline` and a request over 15 seconds `timeout`.

## 5. Replace the fixtures still behind adapters

Some screens read fixtures because the contract had no endpoint yet. Each one sits behind an adapter marked `// TODO(api):` that names the endpoint it expects (77 places; `grep -rn "TODO(api)" apps packages` lists them). The adapters are the `data.ts` files in `apps/mobile/src/features/<area>/` and `apps/web/features/merchant/data*.ts`, plus `apps/web/features/admin/`. For each: add the call to `ApiClient` and `http.ts`, replace the fixture inside the adapter with that call, and keep the hook's name and return shape so the screens don't change. Part 7 §3 has the endpoint list for each area.

## 6. Realtime

The client subscribes with server-sent events at `GET /realtime?channel=…`. Channels: `arenas` (everything near the user), `arena:<id>` and `merchant:<ownerId>`. Events: `arena.changed` (status, live count, live until) and `booking.changed`. Map pins, tickets and the owner's lanes update from them.

## 7. Money and payments

**Online only (owner, 23 Dec 2026, about 01:49: "remove the section option because users can weaponize it"; then "remove this rule").** Every booking is paid on Paystack when it is made, at every arena. There is no pay-at-the-arena call, no `paymentMode` on an arena or a booking, no `prepay_required` error and no owner "mark as paid". The "two no-shows, then prepay for 60 days" rule is gone too.

Money is always integer kobo, `{ amount, currency: "NGN" }`, `amount` in kobo,, and the UI never computes it: price breakdowns, refunds and strike fees come from the server. Payments are Paystack only: `bookings.pay(holdId)` returns the authorisation URL the app opens; the booking is confirmed by `confirmPayment` and your Paystack webhook.

## 8. Test each area

1. `pnpm typecheck`: the schemas and the client must agree.
2. Walk the area's flows from `docs/03_ia_and_flows.md` against staging, on the phone and the web.
3. Check the failure states with the network off and with your API's error codes.

The scenario switcher (`?scenario=`) only drives the mock: with a real API it does nothing, so test states on staging data.
