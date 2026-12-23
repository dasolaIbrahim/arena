# HANDOFF · from the mock backend to the real API

Written for the engineers who take this front end and connect it to ARENA's backend. Everything the screens need from a
server goes through one typed client. Swap the adapter, keep the screens.

> **Online only (owner, 23 Dec 2026, about 01:49: "remove the section option because users can weaponize it"; confirmed "remove this rule").** Every booking is paid online, on Paystack, when it is made, at every arena. There is no pay-at-the-arena option: `paymentMode` is gone from `Arena` and `Booking`, `bookings.confirmPayAtVenue` and `POST /holds/:id/pay-at-venue` are gone, and so are the `prepay_required` error, `standing.prepayRequiredUntil` and `merchant.markPaid`. A hold is only ever confirmed by `confirmPayment` and your Paystack webhook. The old rule "two no-shows in 30 days and a player must prepay for 60 days" went with it: nobody can book without paying, so it has no meaning left. A no-show keeps what the cancellation rules say (the player has already paid, and gets no refund).

## 1. The one switch

| App | Variable | Where | Effect when set |
|---|---|---|---|
| Phone (`apps/mobile`) | `EXPO_PUBLIC_API_URL` | `apps/mobile/.env` (copy `.env.example`) | `src/lib/api.ts` builds the HTTP client; the session token from the app store goes on every call as `Authorization: Bearer …` |
| Web (`apps/web`) | `NEXT_PUBLIC_API_URL` | `apps/web/.env.local` (copy `.env.example`) | `lib/api.ts` builds the HTTP client; the token comes from `localStorage["arena.token"]` |

Unset, both apps run on `@arena/mocks` (fixtures, the scenario switcher, fake realtime). Nothing in a screen knows which one it has.

## 2. The contract (`packages/api`)

- `src/schema.ts`: zod schemas for every type (Arena, Slot, Hold, Booking, User, Session, RefundPreview, Strike, realtime events). **The HTTP adapter parses every response with these**, so a shape drift fails at the boundary with `ApiError("invalid_response")` instead of deep inside a screen. Change the schema and the backend together.
- `src/client.ts`: the `ApiClient` interface the screens call, and `ApiError` with its codes (`offline`, `timeout`, `server_error`, `not_found`, `password_wrong`, `password_weak`, `account_exists`, `no_account`, `provider_cancelled`, `slot_taken`, `hold_expired`, `payment_failed`, `blocked_by_arena`, `checkin_too_early`, `checkin_far`, `checkin_closed`, `location_denied`, `invalid_response`). Screens branch on the code, never on HTTP status.
- `src/http.ts`: the adapter. Paths below are the studio's proposal; change them here to match your OpenAPI and nothing else moves.

| Client call | Proposed request | Response schema |
|---|---|---|
| `auth.signUp(id, password)` | `POST /auth/signup` `{phone: "+234…", password}` or `{email, password}` | `Session`. `id` is a `SignInId`: exactly one of `phone` or `email` (owner, 22 Dec 2026, about 14:54: the one field switches between the two). A password is at least 8 characters (`password_weak` below that); a number or email that already has an account is `account_exists` |
| `auth.logIn(id, password)` | `POST /auth/login` `{phone, password}` or `{email, password}` | `Session`. A wrong pair is `password_wrong`; an unknown number or email may be `no_account` |
| `auth.withProvider(provider, idToken)` | `POST /auth/:provider` `{idToken}`, provider `apple` \| `google` \| `facebook` \| `x` \| `instagram` \| `tiktok` | `Session & {isNew}`: `isNew` sends a new player on to their name, location and preferences, and a new owner to the business step. `idToken` is what the company's own sign-in returns (an ID token from Apple and Google; an authorization code from Facebook, X, Instagram and TikTok, for the server to exchange). A sign-in the person closes is `provider_cancelled` |
| `auth.requestPasswordReset(id)` | `POST /auth/password/reset` `{phone}` or `{email}` | none. The server texts the link to a phone number or emails it to an email address (never a code); the link opens the app's Set a new password screen with a token |
| `auth.resetPassword(token, password)` | `POST /auth/password` `{token, password}` | `Session` (signed in) |
| `auth.me()` | `GET /me` | `User` (its `standing` carries `strikesIn30Days`, `strikesClearOn`, the day the oldest strike drops off, for the strikes tile on Home) |
| `auth.savePrefs(prefs)` | `PUT /me/prefs` `{sports: Sport[], times: ("mornings"\|"afternoons"\|"evenings"\|"weekends")[], style?: "solo"\|"team"\|"both"}` | `User` (with `prefs` set). The last sign-up step (P05) and Profile's "Your game" row send it; the step can be skipped, so `User.prefs` is optional and a user without it is asked once, after Location |
| `arenas.search(q)` | `GET /arenas?lat&lng&sport&text&sort&cursor&limit` | `Page<Arena>`: `next` is the cursor of the following page, left out on the last one. Lists load page by page as you scroll (default page size is the server's; the mock uses 8); the map sends `limit=50` to get every pin at once. |
| `arenas.get(id)` | `GET /arenas/:id` | `Arena` |
| `arenas.availability(id, date, durationMin)` | `GET /arenas/:id/availability?date&duration` | `Slot[]` |
| `bookings.hold(slot, bookFor?)` | `POST /holds` `{arenaId, start, end, bookFor: {kind:"me"} \| {kind:"team", teamId}}` | `Hold` |
| `bookings.pay(holdId)` | `POST /holds/:id/pay` | `PaystackInit` (`authorizationUrl`, `reference`) |
| `bookings.confirmPayment(holdId, reference)` | `POST /holds/:id/confirm` `{reference}` | `Booking` |
| `bookings.list(filter)` | `GET /bookings?filter=upcoming\|past\|all` | `Booking[]` |
| `bookings.get(id)` | `GET /bookings/:id` | `Booking` |
| `bookings.refundPreview(id)` | `GET /bookings/:id/refund-preview` | `RefundPreview` |
| `bookings.cancel(id)` | `POST /bookings/:id/cancel` | `Booking` |
| `bookings.checkIn(id, {lat, lng})` | `POST /bookings/:id/check-in` | `Booking` |
| `merchant.markInUse(arenaId, minutes)` | `POST /merchant/arenas/:id/in-use` `{minutes}` | `Arena` |
| `merchant.release(arenaId)` | `POST /merchant/arenas/:id/release` | `Arena` |
| `realtime.subscribe(channel, cb)` | `GET /realtime?channel=` as server-sent events | `ArenaChanged` \| `BookingChanged` |

Channels: `arenas` (everything near the user), `arena:<id>`, `merchant:<ownerId>`. Events: `arena.changed` (status, state, liveCount, liveUntil) and `booking.changed` (bookingId, status). Markers, tickets and the owner's lanes update from these.

Money is always kobo integers in `Money { amount, currency: "NGN" }` (`amount` in kobo) and is **never computed in the UI**: price breakdowns, refunds and strikes come from the server. The mock's `packages/mocks/src/rules.ts` only exists so the demo adds up.


**Sign-in (owner, 22 Dec 2026).** Every account, player or owner, uses a password; there are no one-time codes anywhere. The ways in are a phone number or an email with a password, Apple, Google, and Facebook, X, Instagram and TikTok. People who use a company's sign-in keep that company's password. Points to settle on the backend: Instagram's own sign-in (the Instagram API with Instagram Login) serves business and creator accounts only, so confirm what it accepts before launch; check each company's current button and review rules before a store build (App Store guideline 4.8 asks apps that offer another company's sign-in to also offer one that limits data to name and email and doesn't track; Sign in with Apple, which the screens offer, meets it).

## 3. Not in the contract yet (fixtures behind adapters)

Where the prototype shows data the contract has no endpoint for, the screen reads a small adapter in its feature folder whose top comment starts `// TODO(api):` and names the endpoint to add. Find them all with:

```bash
grep -rn "TODO(api)" apps packages --include=*.ts --include=*.tsx
```

Each adapter returns the same shape the screen would get from `ApiClient`; replacing one means adding the method to `client.ts`, the schema to `schema.ts`, the path to `http.ts`, and deleting the adapter. Expected list after the Phase 4–7 build: tournaments (list, detail, mine), feed (posts, create), reviews, notifications (player and owner), owner's day view and "needs you" list, offline bookings, payment links, earnings and transactions, verification status, strikes and disputes.


### Owner dashboard (batch 5a, `apps/web/features/merchant/data.ts`)

The web dashboard reads every owner screen through one adapter. Same style as the contract table; add these to `client.ts`, `schema.ts` and `http.ts`, then the adapter goes.

| Client call | Proposed request | Response schema |
|---|---|---|
| `merchant.me()` | `GET /merchant/me` | `Owner { id, name, venue, verified, arenas: Arena[] }` |
| `merchant.overview(date)` | `GET /merchant/overview?date=YYYY-MM-DD` | `Overview { bookingsToday, fill, noShow: Kpi, earnings: { value: Money, deltaPct, series } }`, `Kpi { value, delta, series: number[] }` (7 days; deltas against the week before, computed server-side) |
| `merchant.needsYou()` | `GET /merchant/needs-you` | `Need[]`: `{kind:"release", booking, minutesLate}` \| `{kind:"unpaid", booking}` \| `{kind:"link", booking}` \| `{kind:"reviews", count}` \| `{kind:"badge", days}` |
| `merchant.bookings({date})` · `({from, to})` | `GET /merchant/bookings?date=` · `?from=&to=` | `{ bookings: OwnerBooking[], blocks: ArenaBlock[] }` (a day, or a Monday-to-Sunday week) |
| `merchant.booking(id)` | `GET /merchant/bookings/:id` | `OwnerBooking` (player with phone and strikes, source, `paid`, `price` with `commission` and `ownerNet`, `timeline`) |
| `merchant.confirmArrival(id)` | `POST /merchant/bookings/:id/arrival` | `OwnerBooking` |
| `merchant.releaseBooking(id)` | `POST /merchant/bookings/:id/release` (`DELETE` undoes it inside the toast window) | `OwnerBooking` |
| `merchant.cancelBooking(id)` | `POST /merchant/bookings/:id/cancel` | `OwnerBooking` (full refund; the owner carries the Paystack fee) |
| `merchant.addOfflineBooking(input)` | `POST /merchant/bookings` `{arenaId, start, end, name, phone, paid}` | `OwnerBooking` (source `offline`, pay at venue) |
| `merchant.resendPaymentLink(bookingId)` | `POST /merchant/payment-links/:bookingId/resend` | none |
| `merchant.blockPlayer(playerId)` | `POST /merchant/players/:id/block` | none |
| `merchant.arenas()` | `GET /merchant/arenas` | `OwnerArena[]` = `Arena` + `{ listed, listingStatus: "active"\|"suspended", fillRate }` (nothing an owner lists waits for review; suspended is ARENA's call) |
| `merchant.setListed(ids, listed)` | `PATCH /merchant/arenas` `{ids, listed}` | `OwnerArena[]` ("Show in search", one or many) |
| `merchant.availability()` | `GET /merchant/availability` | `ArenaAvailability[]` (weekly open and blocked hours, one-off overrides, blackout dates, per arena) |
| `merchant.publishAvailability(items)` | `PUT /merchant/availability` | `ArenaAvailability[]` (search reflects it within 2 minutes) |
| `merchant.policies()` | `GET /merchant/policies` | `Policies { byArena: Record<arenaId, {cancellationPreset}>, log: PolicyChange[], examples: Record<arenaId, PolicyExample[]> }` (the worked refund examples come from the server, never the UI) |
| `merchant.savePolicies(arenaId, next)` | `PUT /merchant/arenas/:id/policies` `{cancellationPreset}` | `PolicyChange[]` (new bookings only) |
| `merchant.payouts()` | `GET /merchant/payouts` | `Payouts { balance: { held: Money, nextPayout: Money, nextPayoutAt, paidThisMonth: Money }, account: PayoutAccount, history: Payout[] }` (held: paid and not yet played · nextPayout: released today, lands tomorrow · history: one payout a day, each with its line items) |
| `merchant.savePayoutAccount(account)` | `PUT /merchant/payouts/account` `{bank, number, holder}` | `PayoutAccount { bank, last4, holder }` |
| `merchant.statement(id)` | `GET /merchant/payouts/:id/statement.csv` | CSV (date, reference, each line item, total) |
| `merchant.tournaments()` | `GET /merchant/tournaments` | `OwnerTournament[]` |
| `realtime.subscribe("merchant:<ownerId>")` | existing channel | add `booking.changed` for arrivals, payments, releases and new offline bookings, so the calendar updates across tabs |

### Referrals (22 Dec, `apps/mobile/src/features/referral/data.ts`, `apps/web/features/merchant/data-referrals.ts`)

The player's invite screen (`/invite`), the owner's Referrals screen on the phone (`/referrals`) and the web dashboard (`/m/referrals`) read these adapters. Rules (confirmed by the owner, 22 Dec 2026): a friend's first paid game is ₦1,000 off, the player gets ₦1,000 credit when it is played, and the credit comes off their next booking by itself; an owner's referral gets a month with no ARENA fee, and the owner a free month when the new arena's first booking lands. One code per new account. Codes are the first name or the business's first word in capitals plus three digits (TOBI284, LEGENDS284).

| Client call | Proposed request | Response schema |
|---|---|---|
| `referral.mine()` | `GET /me/referral` | `PlayerReferral { code, credit: Money, earned: Money, invited, pending, canRedeem, redeemed?: { code, value: Money } }` (the counts only; the people are in the history below) |
| `referral.redeem(code)` | `POST /me/referral/redeem` `{code}` | `PlayerReferral` (errors `unknown_code`, `code_used`; own code is `unknown_code`) |
| `merchant.referral()` | `GET /merchant/referral` | `OwnerReferral { code, freeDays, invited, pending, canRedeem, redeemed?: { code, freeDays } }` |
| `merchant.redeemReferral(code)` | `POST /merchant/referral/redeem` `{code}` | `OwnerReferral` (same errors) |
| **`referral.history(cursor?)`** (in the typed `ApiClient`, mock and http adapters) | `GET /me/referrals?cursor` `TODO(api)` | `Page<PlayerReferralEntry>`: `{ id, name?, contact?, stage, at, reward?: Money }`, newest first, 20 a page (23 Dec: owner, "show referal history in the refer screens") |
| **`merchant.referralHistory(cursor?)`** (same) | `GET /merchant/referrals?cursor` `TODO(api)` | `Page<OwnerReferralEntry>`: `{ id, name?, contact?, arena?, stage, at, freeDays?: number }`, newest first |

**The history** (`packages/api/src/referral.ts`, zod schemas and types; fixtures `PLAYER_REFERRAL_HISTORY`, `OWNER_REFERRAL_HISTORY` in `packages/mocks/src/fixtures.referral.ts`). One shape for both, `stage` ∈ `invited · joined · active · earned · expired`: a player's friend is invited, joins with the code, books their first game (`active`), plays it (`earned`, the ₦1,000 credit lands); an owner's invitee is invited, signs up, has an arena live (`active`), and its first booking lands (`earned`, the free month). `at` is when the entry reached its stage. The **server masks** a contact before sending it (`0803 ••• 4521`, `ife•••@gmail.com`) and sends `name` only once the person has joined; the client never masks or unmasks. `reward` (players) and `freeDays` (owners) are set from `active` on (due) and paid at `earned`; the server counts the money, the client only formats it (`naira`). `pending` in the summaries counts `invited`, `joined` and `active`. **Studio default, to confirm: an invite nobody has used expires after 30 days** (`INVITE_LIFETIME_DAYS`); the server sets `expired`. Remind (an `invited` row) re-shares the invite card on the client; no endpoint.

### Admin (22 Dec, `apps/web/features/admin/data.ts`)

The ARENA team's console (`/admin`, Phase 9: sign-in, overview, moderation, strike disputes, payments, people, reports) reads these adapters; fixtures in `packages/mocks/src/fixtures.admin.ts`. Rules: the team signs in with Google Workspace only, and an account that isn't on the team gets `not_on_team`; every write is stamped server-side with the admin and the time (`Decision { by, at, reason?, note? }`), and the client shows it as "Removed by Ada · 7:42 pm"; a decision can be undone within its toast window; writes never queue offline. The two approval queues (merchants, tournaments) are gone for good (owner, 22 Dec: nothing an owner submits waits).

| Client call | Proposed request | Response schema |
|---|---|---|
| `admin.signIn(idToken)` | `POST /admin/auth/google` `{idToken}` | `AdminUser { id, name, email, role: "lead"\|"trust"\|"finance"\|"ops" }` + a bearer token (error `not_on_team`) |
| `admin.overview()` | `GET /admin/overview` | `{ queues: { moderation, disputes, oldestModeration?, oldestDispute? }, bookingsToday: { count, live, delta }, payments: { failedWebhooks, mismatches }, health: HealthRow[], recent: Activity[] }`, `HealthRow { key: "api"\|"realtime"\|"paystack"\|"queue", status: "ok"\|"degraded"\|"down", detail, checkedAt }` |
| `admin.moderation()` | `GET /admin/moderation?state=waiting\|decided` | `ModItem[] { id, kind, postedAt, media?, text?, flag: { reason, score }, risk, reports, venue?, user: { id, name, joined, posts, removed, strikes }, decision?: Decision & { outcome: "approved"\|"deleted"\|"banned" } }` |
| `admin.decideModeration(ids, outcome, reason?, note?)` | `POST /admin/moderation/decide` `{ids, outcome, reason, note}` | `ModItem[]` (one or many; `DELETE` with `{ids}` undoes inside the window) |
| `admin.disputes()` | `GET /admin/disputes?state=open\|decided` | `DisputeCase[] { id, openedAt, player, statement, booking, checkIns: { at, distanceM, accuracyM, result, location }[], ownerLog, strike, escalated?, decision?: Decision & { outcome: "upheld"\|"removed" } }` |
| `admin.decideDispute(id, outcome, reason?, note?)` · `admin.escalateDispute(id, note)` | `POST /admin/disputes/:id/decide` · `POST /admin/disputes/:id/escalate` | `DisputeCase` (removing a strike clears the player's standing; the owner is told) |
| `admin.transactions(from, to, venue?, state?)` · `admin.payoutReports()` | `GET /admin/payments/transactions` · `GET /admin/payments/payouts` | `PaystackTx[] { id, reference, at, amount, fee, channel, payer, venue, state, matched?, mismatch?: { kind, expected? }, webhook: { status, attempts, lastAt }, resolution? }` · `PayoutReport[]` |
| `admin.resolveTransaction(id, how, reason?, note?)` · `admin.replayWebhook(id)` | `POST /admin/payments/:id/resolve` `{how: "refunded"\|"matched"\|"written_off", reason, note}` · `POST /admin/payments/:id/replay-webhook` | `PaystackTx` (a refund goes back through Paystack; the CSV is built client-side from the rows on screen) |
| `admin.people(q)` · `admin.person(id)` | `GET /admin/people?q=` (name, phone, email or id; empty q: standing to watch) · `GET /admin/people/:id` | `Person[] { id, kind, name, phone, email?, area, joined, standing: { strikesIn30Days, suspended? }, figures, history: HistoryEntry[], verified?, arenas?: OwnedArena[] }` |
| `admin.suspendPerson(id, reason, note?)` (+ `DELETE`) · `admin.suspendArena(arenaId, reason, note?)` (+ `DELETE`) | `POST /admin/people/:id/suspend` · `POST /admin/arenas/:id/suspend` | `Person` (a suspended arena leaves search and takes no new bookings; paid bookings stand) |
| `admin.dailyReport(date)` · `admin.customReport(metric, dimension, from, to)` | `GET /admin/reports/daily?date=` · `GET /admin/reports?metric&dimension&from&to` | `DailyReport { date, figures, topVenues, byArea }` · `ReportRow[] { key, value: number\|Money, share }` |
| `admin.schedules()` · `admin.setSchedulePaused(id, paused)` | `GET /admin/reports/schedules` · `PATCH /admin/reports/schedules/:id` `{paused}` | `ScheduledReport[] { id, name, cadence, nextAt, recipients, format, paused?, createdBy }` |

### Sharing (22 Dec, `packages/api/src/share.ts`, `packages/mocks/src/share.ts`)

Owner, 22 Dec 2026, about 14:36: "whenever user, merchants etc share anything from arena to anywhere else, whatever is sent should show in the way its been designed (ie the card visuals, etc)". Everything that leaves ARENA is a link to a public page whose preview is the thing's designed card, and, where a picture can go, the card itself. The contract types are in `packages/api/src/share.ts` (`ShareKind`, `ShareItem`, `ShareCardData`, `SHARE_SIZES`, `sharePath`); the prototype words items in `packages/mocks/src/share.ts` and draws the cards at build time (`scripts/build-share-images.mjs`). The server takes both over:

| Call | Request | Response |
|---|---|---|
| the page | `GET /s/:kind/:id` (kinds: `arena`, `game`, `team`, `tournament`, `results`, `award`, `player`, `payment`, `invite`, `post`) | HTML with `og:title`, `og:description`, `og:image` (the og card, 1200 × 630), `og:url`, `twitter:card=summary_large_image`, `twitter:image`; the body is the card, one line and one action into the app (`apps/web/app/(public)/s/SharePage.tsx` is the reference) |
| the link preview | `GET /s/:kind/:id/og.png` | PNG 1200 × 630, under 300 KB (WhatsApp drops larger previews); cache for an hour, purge when the thing changes |
| the story | `GET /s/:kind/:id/story.png` | PNG 1080 × 1920: what Share sends where the app or browser can send a picture, and Save image |
| the wording | `share.item(kind, id)` → `GET /share/:kind/:id` | `ShareItem { kind, id, url, headline, line, title, text, alt, action { label, path }, pill?, ground, built, card: ShareCardData }` |

Rules the server keeps:
- **Ids are the server's.** A payment link's id is a random token (`arena.ng/p/<token>` can serve the same page); never a booking id or code. The demo uses booking ids (`ob_05`) and, for a demo booking made today, the arena and hour (`legends-court-pitch-a-1900`).
- **Nothing private on a public card or page:** no booking code, no phone number, no player's name on a payment; a shared ticket says where (the area), not who. A card never shows the sharer's distance.
- **Render on request, from the same components.** The prototype captures the phone app's own components on the `/share-card` route (never linked) at 2×; the server can do the same with a headless browser over that route, or render server-side. The cards are not hand-drawn templates.
- **Unknown ids fall back** to the kind's own card and page (`/s/:kind/`), the way `_redirects` does on the demo site, so a link made after the build still unfurls into an ARENA card.
- `invite` takes `{ role: "player" | "owner", name, code, reward }`; its page body says what the code gives (`en.share.invite.gives`).

### Teams (23 Dec, `apps/mobile/src/features/teams/data.ts`, `packages/api/src/team.ts`, `packages/mocks/src/fixtures.teams.ts`, `packages/mocks/src/teams.ts`)

Owner, 23 Dec 2026: "yes" to "No screen lets players create or edit a team. Should they be able to, and who pays when a team books?", and: "each team should have their own avatar, with either their badge, or an image, or initials for those who didn't use an image when creating a team". Players create and run teams. A team has one captain and members; the captain edits it, anyone can leave. Spec: `docs/screens/teams.md`. The adapter calls the mock store through `net()` (latency and the offline, slow and error scenarios); replace each body with the call below.

| Call | Request | Response |
|---|---|---|
| `listTeams()` | `GET /me/teams` | `Team[]` (the player's teams, captain's first); `auth.me().teams` and a booking's `bookedFor.team` keep the contract's `TeamSummary { id, name, members }`; add `avatar` to it so the checkout chips can draw it |
| `createTeam({ name, sport, avatar })` | `POST /teams` | `Team` (the caller is the captain); name 2 to 28 characters; `avatar` as below; the sport is one of the 7 |
| `getTeam(id)` | `GET /teams/:id` | `Team` + `games: { id, at, title, line, href }[]` (slots booked for the team, and its next tournament matches) |
| `updateTeam(id, { name?, sport?, avatar? })` | `PATCH /teams/:id` | `Team` · captain only, else 403 |
| `uploadAvatar(photo)` | `POST /teams/:id/avatar` (multipart, field `photo`) | `{ url }` · the server crops to a square, 512 px, JPEG; the client then sends `avatar: { kind: "image", url }` in the create or the `PATCH` |
| `deleteTeam(id)` | `DELETE /teams/:id` | 204 · captain only; games booked for the team stay |
| `inviteLink(id)` | `POST /teams/:id/invites` | `{ url }` (the share link, `GET /s/team/:id`; the card is the designed team-invite card) |
| `removeMember(id, userId)` | `DELETE /teams/:id/members/:userId` | `Team` · captain only; the captain cannot be removed |
| `makeCaptain(id, userId)` | `POST /teams/:id/captain` `{ userId }` | `Team` · captain only; the old captain becomes a member |
| `leaveTeam(id)` | `POST /teams/:id/leave` | 204 · any member except the captain, who hands over or deletes first (`server_error` otherwise) |

Shapes:
- `Team { id, name, sport, avatar, members: TeamMember[], createdAt }` · `TeamMember { id, name, role: "captain" | "member", avatarUrl?, joinedAt }`.
- `avatar` is `{ kind: "image", url } | { kind: "badge", shape, tone, mark? } | { kind: "initials", tone }` (zod `TeamAvatarData` in `packages/api/src/team.ts`). Shown in that order of priority: the photo, else the badge, else the initials, so a team that chose neither has initials. `shape` is `shield | circle | hexagon | pennant | diamond | arch`; `tone` is `pitch | night | chalk | mint | stone` (never Signal, never red); `mark` is `initials | sport` (default `initials`). Drawn at 24, 32, 40, 64 and 96 pt by `TeamAvatar`.
- **Every place that shows a team by name needs its `avatar` from the server:** tournament entries and teams lists, bracket slots, standings, fixtures and results, live score, "You're in as ...", and the booking team picker. The prototype resolves it from the team's name (`teamAvatarFor` in `packages/mocks`, read through `TeamAvatarsProvider`); with the API, add `avatar` to the tournament's entry and match objects and delete the provider lookup. The share card (`ShareCardData` team) carries `avatar` and `sport`.
- **Who pays (studio default, `docs/11` #16, not yet answered):** the player who books pays the whole slot; one quiet line says so where a team is chosen at booking (`en.teams.pays`). No split payment; `BookFor { kind: "team", teamId }` (contract) only names the team the slot is for.
- **Mock-only:** the native photo picker cycles six photos (`pickTeamPhoto` in `features/teams/photo.ts`); the real one is `expo-image-picker` plus the multipart upload. The web uses a file input and a 256 px square data URL.

## 4. Scenarios (how every state is reachable)

`packages/mocks/src/scenarios.ts` lists the switchable states (new user, a game tonight, check-in open, one strike, hold expiring, payment failed, offline, slow network, server error, empty, owner not verified…). On the web they live in the URL (`?scenario=offline,slow_network`) and the panel; on the phone in the Scenarios sheet (Menu → Studio). The mock client reads them on every call. They are a test harness, not product: with a real API they do nothing.

## 5. Design system and tokens

- `tokens/tokens.json` is the only source of colour, type, spacing, radius, motion and glass. `pnpm --filter @arena/tokens build` writes `packages/tokens/src/generated.ts` (theme objects) and `tokens.css` (CSS variables). Components never hold raw values.
- `packages/ui-native` and `packages/ui-web` are twins (same names and props). Every component shows every state in the Kitchen Sinks (`/kitchen-sink` on the phone, `/design-system/web` on the web) and on the design-system site.
- Copy lives in `packages/copy/src/en.ts` by screen area; formatting in `packages/format` (`naira`, `time` → "7 pm", `km`).

## 6. Deploy

Static files on Netlify, published by GitHub Actions on every merge to `main` (`.github/workflows/deploy.yml`, with the token in the repository secret `NETLIFY_AUTH_TOKEN`), or from a machine with a Netlify token in an env file outside the repo (see README). One site, built by `scripts/build-design-site.mjs`: the hub at the root, the design system, the phone app under `/phone` (with the splash and preloads of `scripts/app-shell.mjs`) and the web dashboard under `/m`. The separate app site was deleted on 22 Dec 2026. For the stores: `npx expo prebuild` then EAS Build; the native folders are generated and git-ignored.

## 7. Known gaps

- Persistence on native is in memory (`apps/mobile/src/lib/store.ts`); the web uses localStorage. Pick `expo-sqlite/kv-store` or MMKV for the device.
- No map SDK: Explore draws a night map in SVG from arena coordinates relative to the user. Swap in Mapbox or Google Maps behind the same `MapPin` markers when keys exist.
- Paystack is mocked: `pay()` returns an authorization URL; the real flow opens it in a web view and calls `confirmPayment` with the reference.
- Light theme is designed in tokens but not built (owner: dark only for now; a switch sits in the Menu).
- Push notifications are designed but not wired: the prototype at `/push` and its alerts (`apps/web/features/push/alerts.ts`) set the words, the deep links and the quiet hours. The device needs expo-notifications and the server a push endpoint.
- Payouts are daily and every payment is held in escrow (owner, 23 Dec 2026, 02:13: "Payout should happen everyday.. holding the money in escrow"). ARENA holds each payment until its game is played (a tournament's fees until it ends; a disputed game until ARENA decides), then every day pays each owner what was released the day before, by Paystack Transfer. Refunds come out of escrow, so owners never pay anything back. Confirm daily Transfers against Paystack's schedule (`docs/11` #4).
- Open product questions are in `docs/11_open_questions.md` (for example who pays the service fee on a team booking, #16).
