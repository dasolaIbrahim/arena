This part lists every API the prototype needs, by who uses it: players, arena owners, the ARENA team, and what all three share. Each group names its outside services, then tables its endpoints. Status says "In the contract" when the call is already in `packages/api/src/http.ts`, or "Behind an adapter" with the file that holds its fixture and its `TODO(api)` marker; there `phone` is `apps/mobile/src/features/`, `web` is `apps/web/features/` and `mocks` is `packages/mocks/src/`. The paths are the studio's proposal and change in `http.ts` only, so the screens stay as they are. Money is kobo, worked out on the server, and long lists page with `?cursor&limit` and return `Page<T>`. A row is one method and path; the `DELETE` that undoes a write shares its row. Counts, in the contract · behind an adapter: players 13 · 44, arena owners 2 · 84, the ARENA team 0 · 20, shared 7 · 6, and 22 · 154 in all. Shared also lists one path proposed here that isn't in the code yet, and the website's waitlist, which runs on Netlify Forms.

**Online only (owner, 23 Dec 2026, about 01:49: "remove the section option because users can weaponize it"; then "remove this rule").** Every booking is paid on Paystack when it is made, at every arena. `POST /holds/:id/pay-at-venue`, `POST /merchant/bookings/:id/paid` and the "pay online for 60 days after two no-shows" rule are removed.

## Players

The phone app, in player mode. Routes in this section are the phone app's.

### Services

- **Paystack**: pays for a booking. `POST /holds/:id/pay` returns the authorization URL and reference, the app opens the URL, then calls `POST /holds/:id/confirm`; the server's webhook is the source of truth. Refunds on cancel go back through Paystack with its fee taken off (`/booking/[id]/cancel`). A tournament entry fee goes through the same checkout (`/tournaments/[id]`).
- **Sign-in with Apple, Google, Facebook, X, Instagram and TikTok**: the social row on sign up and log in (`/sign-up`, `/log-in`). Listed under Shared.
- **Push notifications**: the player's alerts (`/notifications`, switches in `/profile`). Listed under Shared.
- **Map provider**: not connected. Explore draws its night map as SVG from arena coordinates (`HANDOFF.md` §7). `docs/02_strategy.md` recommends Mapbox behind the `MapView` adapter and `docs/11_open_questions.md` #8 leaves the choice open.
- **Image storage**: for feed photos and review photos (`POST /posts`, `POST /reviews`). Listed under Shared.

### Endpoints

**Account and profile**

| Endpoint | What it does | Used on | Status |
|---|---|---|---|
| `PUT /me/prefs` | Saves sports, times and play style | `/preferences`, `/profile` | In the contract |
| `PATCH /me` | Saves the player's name | `/your-name` | Behind an adapter · phone `auth/YourName.tsx` |
| `GET /me/stats` | Games played, favourite arena and the profile's numbers | `/profile`, `/home` | Behind an adapter · mocks `fixtures.notifications.ts` |
| `GET /me/stats/months` | Completed games by Lagos calendar month | `/home` Month by month | Behind an adapter · phone `account/data.ts` |
| `GET /me/saved-arenas` | The saved arenas | `/saved` | Behind an adapter · phone `account/data.ts` |
| `PUT /me/saved-arenas` | Replaces the saved list | `/saved`; the hearts on cards aren't wired yet | Behind an adapter · phone `account/data.ts` |
| `GET /me/payment-method` | The card used, last four digits | `/booking/[id]`, cancel | Behind an adapter · mocks `fixtures.notifications.ts` |
| `GET /me/payments` | Payments and refunds | `/profile` Payments | Behind an adapter · phone `account/sheets.tsx` |
| `GET /me/reviews` | Reviews the player wrote | `/profile` Reviews | Behind an adapter · mocks `fixtures.core.ts` |
| `GET /me/notifications` | The player's notifications | `/notifications`, `/home` bell | Behind an adapter · phone `account/data.ts` |
| `POST /me/notifications/:id/clear` | Clears one notification | `/notifications` | Behind an adapter · phone `account/data.ts` |
| `GET /me/alert-preferences` | Which alert types are on | `/profile` | Behind an adapter · phone `account/data.ts` |
| `PUT /me/alert-preferences` | Switches alert types | `/profile` | Behind an adapter · phone `account/data.ts` |
| `GET /me/referral` | The player's code, credit and invites | `/invite` | Behind an adapter · phone `referral/data.ts` |
| `POST /me/referral/redeem` | Enters a friend's code | `/invite` | Behind an adapter · phone `referral/data.ts` |

**Find and book**

| Endpoint | What it does | Used on | Status |
|---|---|---|---|
| `GET /arenas` | Searches by place, sport, text and sort, by cursor | `/home`, `/explore` | In the contract |
| `GET /arenas/:id` | One arena | `/arena/[id]` | In the contract |
| `GET /arenas/:id/availability` | Hour slots for a day and length | `/arena/[id]/times` | In the contract |
| `GET /arenas/:id/reviews` | Rating summary and the first reviews | `/arena/[id]` | Behind an adapter · phone `arena/data.ts` |
| `POST /holds` | Holds a slot for the player or a team | `/arena/[id]/times`, `/checkout` | In the contract |
| `POST /holds/:id/pay` | Starts the Paystack payment | `/checkout` | In the contract |
| `POST /holds/:id/confirm` | Confirms payment by reference | `/checkout` | In the contract |
| `GET /bookings` | The player's bookings, filter upcoming, past or all | `/bookings` | In the contract |
| `GET /bookings/:id` | One booking | `/booking/[id]`, `/booked/[id]` | In the contract |
| `GET /bookings/:id/refund-preview` | The exact refund after Paystack's fee | `/booking/[id]/cancel` | In the contract |
| `POST /bookings/:id/cancel` | Cancels and refunds | `/booking/[id]/cancel` | In the contract |
| `POST /bookings/:id/check-in` | Checks in with the device's coordinates | `/booking/[id]/check-in` | In the contract |
| `POST /bookings/:id/dispute` | Disputes a strike: reason, details, photo | `/strike/[bookingId]` | Behind an adapter · phone `bookings/data.ts`; path proposed here |

Two shapes the contract still needs: `GET /bookings` must return the player's whole history, not only tonight's game (`bookings/data.ts`), and `GET /arenas/:id` must carry the owner's phone, WhatsApp and usual reply time (`arena/data.ts`). Teams come read-only from `GET /me` (`teams`) and a booking can be made for one; no screen creates or edits a team, so no team endpoint is listed.

**Live feed and reviews**

| Endpoint | What it does | Used on | Status |
|---|---|---|---|
| `GET /feed` | Posts, filter near, following or arena, by cursor | `/live` | Behind an adapter · phone `feed/data.ts` |
| `POST /posts` | Makes a post from a photo; returns its moderation state | `/post/new` | Behind an adapter · phone `feed/data.ts` |
| `POST /posts/:id/like` | Likes a post | `/live` | Behind an adapter · phone `feed/data.ts` |
| `POST /posts/:id/report` | Reports a post; owners use it from `/m/feed` too | `/live` | Behind an adapter · phone `feed/data.ts` |
| `POST /reviews` | Reviews a game: rating, tags, comment, photo | `/review/[bookingId]` | Behind an adapter · phone `feed/WriteReview.tsx` |
| `GET /sponsored` | Paid listings for one place (`placement`, `near`) | `/home`, `/explore` | Behind an adapter · phone `sponsored/Sponsored.tsx` |
| `POST /sponsored/:id/seen` | Counts a view | `/home`, `/explore` | Behind an adapter · phone `sponsored/Sponsored.tsx` |
| `POST /sponsored/:id/tap` | Counts a tap | `/home`, `/explore` | Behind an adapter · phone `sponsored/Sponsored.tsx` |

**Progress and the player card**

| Endpoint | What it does | Used on | Status |
|---|---|---|---|
| `GET /me/progress` | Score, weekly rings, streak, month challenge, rating | `/home`, `/trophies`, `/player-card`, `/profile` | Behind an adapter · phone `game/data.ts` |
| `GET /me/badges` | Every badge, earned or not, with progress | `/trophies` | Behind an adapter · mocks `fixtures.game.ts` |
| `POST /me/badges/:id/seen` | Marks an unlock moment as played | `/trophies` | Behind an adapter · mocks `fixtures.game.ts` |
| `GET /me/accolades` | Accolades from tournament results | `/trophies` | Behind an adapter · mocks `fixtures.game.ts` |
| `GET /me/card` | Form, best streak, favourite arena, start year, card photo and cut-out | `/player-card` | Behind an adapter · phone `playercard/data.ts` |

**Tournaments**

| Endpoint | What it does | Used on | Status |
|---|---|---|---|
| `GET /tournaments` | Tournaments near the player (`near`, `sport`) | `/home`, `/tournaments` | Behind an adapter · phone `tournaments/data.ts` |
| `GET /tournaments/:id` | One tournament | `/tournaments/[id]` | Behind an adapter · phone `tournaments/data.ts` |
| `GET /tournaments/by-invite/:code` | Opens a private invite | `/t/[code]` | Behind an adapter · `apps/mobile/src/app/t/[code].tsx` |
| `POST /tournaments/:id/join` | Joins with a team and captain; a fee goes through checkout | `/tournaments/[id]` | Behind an adapter · phone `tournaments/organise.ts` |
| `POST /tournaments/:id/notify` | Asks to hear if a spot opens | `/tournaments` | Behind an adapter · phone `tournaments/data.ts` |
| `POST /tournaments/notify` | The same ask from the empty list | `/tournaments` | Behind an adapter · phone `tournaments/Tournaments.tsx` |
| `GET /me/tournaments` | Tournaments the player is in | `/tournaments/mine` | Behind an adapter · phone `tournaments/data.ts` |
| `GET /tournaments/:id/stats` | Player and team numbers | `/tournaments/[id]/stats` | Behind an adapter · phone `tournaments/stats.ts` |
| `GET /me/tournaments/record` | The player's record across tournaments; no screen reads it yet | none yet | Behind an adapter · phone `tournaments/stats.ts` |
| `POST /tournaments` | Creates a tournament the player runs | `/tournaments/new` | Behind an adapter · phone `tournaments/organise.ts` |
| `POST /tournaments/:id/teams` | Adds a team: name and captain | `/tournaments/[id]` | Behind an adapter · phone `tournaments/organise.ts` |
| `PATCH /tournaments/:id/teams/:name` | Renames a team | `/tournaments/[id]` | Behind an adapter · phone `tournaments/organise.ts` |
| `POST /tournaments/:id/start` | Starts it and draws the rounds or table | `/tournaments/[id]` | Behind an adapter · phone `tournaments/organise.ts` |
| `POST /tournaments/:id/matches/:mid/score` | Enters a result | `/tournaments/[id]` | Behind an adapter · phone `tournaments/organise.ts` |
| `PATCH /tournaments/:id` | Finishes or cancels it | `/tournaments/[id]` | Behind an adapter · phone `tournaments/organise.ts` |

## Arena owners

The owner mode of the phone app and the web dashboard at `/m`. Phone screens are named; web routes start with `/m`.

### Services

- **Paystack**: five uses. A payment link for an offline booking (`POST /merchant/payment-links`, phone Payment link). A team's entry link in a tournament (`/m/tournaments/[id]`). The Verified badge, bought and renewed (`/m/badge`, phone Verification). Refunds when the owner cancels, where the owner carries the Paystack fee. Every payment goes to ARENA first and is held in escrow until the game is played (a tournament's fees until it ends); each day ARENA pays the owner's account what was released the day before, by Transfer (`/m/payouts`; owner, 23 Dec 2026, 02:13: "Payout should happen everyday.. holding the money in escrow"; confirm against Paystack's settlement schedule, `HANDOFF.md` §7). Refunds come out of escrow.
- **NIN check with NIMC**: the owner's 11-digit NIN is checked on the spot, and the answer is a match with the name, or no match (`POST /merchant/kyc/nin`, at `/m/start`, `/m/badge` and phone Sign-up). The code names NIMC only; the backend team chooses the licensed provider that reaches it.
- **Sign-in with Apple, Google, Facebook, X, Instagram and TikTok**: the same social row, then the business step for a new owner (`/m/start`). Listed under Shared.
- **Image storage**: arena photos, compressed to WebP by the server (`POST /merchant/uploads/photos`, at `/m/arenas/new` and phone Add arena), and the ID photo, which is quality-checked as it uploads (`POST /merchant/kyc/id-photo`).
- **Email**: the owner's email to past players who said yes, with a test send to themselves (`POST /merchant/emails`, `/m/settings`).
- **Push notifications**: the owner's alerts (phone Alerts) and a tournament announcement to every player on every team. Listed under Shared.
- **WhatsApp**: no API. The app opens WhatsApp with the text ready (`wa.me`) for payment links.

### Endpoints

**Your arenas**

| Endpoint | What it does | Used on | Status |
|---|---|---|---|
| `GET /merchant/me` | The signed-in owner, venue and arenas | `/m` | Behind an adapter · web `merchant/data.ts` |
| `GET /merchant/profile` | The business given at sign-up | phone mode pill, arena chooser | Behind an adapter · phone `merchant/arenas.ts` |
| `GET /merchant/arenas` | The owner's arenas with listing status and fill rate; `?include=hidden` on the phone | `/m/arenas`, phone My arenas | Behind an adapter · web `merchant/data.ts` |
| `GET /merchant/arenas/:id` | One arena for the edit form | `/m/arenas/[id]`, phone Add arena | Behind an adapter · web `merchant/data-arenas.ts` |
| `POST /merchant/arenas` | Publishes a new arena; live at once | `/m/arenas/new`, phone Add arena | Behind an adapter · web `merchant/data-arenas.ts` |
| `PUT /merchant/arenas/:id` | Saves edits; live at once | `/m/arenas/[id]`, phone Add arena | Behind an adapter · web `merchant/data-arenas.ts` |
| `PATCH /merchant/arenas` | Shows or hides one or many in search | `/m/arenas` | Behind an adapter · web `merchant/data.ts` |
| `PATCH /merchant/arenas/:id` | The phone's hide or show for one arena | phone My arenas | Behind an adapter · phone `merchant/arenas.ts` |
| `DELETE /merchant/arenas/:id` | Removes an arena; refused while bookings remain | `/m/arenas/[id]` | Behind an adapter · web `merchant/data-arenas.ts` |
| `GET /merchant/arenas/:id/bookings` | The next booking, for the remove warning | `/m/arenas/[id]` | Behind an adapter · web `merchant/data-arenas.ts` |
| `PUT /merchant/arenas/draft` | Autosaves the one draft of a new arena | `/m/arenas/new`, phone Add arena | Behind an adapter · web `merchant/data-arenas.ts` |
| `DELETE /merchant/arenas/draft` | Clears the draft | `/m/arenas/new` | Behind an adapter · web `merchant/data-arenas.ts` |
| `POST /merchant/uploads/photos` | Uploads an arena photo; returns a `Photo` | `/m/arenas/new`, phone Add arena | Behind an adapter · web `merchant/data-arenas.ts` |
| `GET /merchant/availability` | Weekly hours, one-off changes and blackout dates | `/m/availability` | Behind an adapter · web `merchant/data.ts` |
| `PUT /merchant/availability` | Publishes them; search reflects it within 2 minutes | `/m/availability` | Behind an adapter · web `merchant/data.ts` |
| `GET /merchant/policies` | Cancellation preset per arena, change log, worked refund examples | `/m/policies` | Behind an adapter · web `merchant/data.ts` |
| `PUT /merchant/arenas/:id/policies` | Saves them, for new bookings only | `/m/policies` | Behind an adapter · web `merchant/data.ts` |
| `GET /merchant/policy-examples` | Worked naira examples for a price (`?price=`) | phone Add arena | Behind an adapter · phone `merchant/arenas.ts` |

**Bookings and the day**

| Endpoint | What it does | Used on | Status |
|---|---|---|---|
| `GET /merchant/overview` | The KPI row with 7-day series and last-week deltas | `/m` | Behind an adapter · web `merchant/data.ts` |
| `GET /merchant/needs-you` | Late check-ins, links, reviews, badge | `/m` | Behind an adapter · web `merchant/data.ts` |
| `GET /merchant/bookings` | Bookings and blocks for a day (`date`) or a week (`from`, `to`) | `/m/bookings`, phone Today | Behind an adapter · web `merchant/data.ts` |
| `GET /merchant/bookings/:id` | One booking with player, price split and timeline | `/m/bookings`, phone booking detail | Behind an adapter · web `merchant/data.ts` |
| `POST /merchant/bookings/:id/arrival` | Confirms the player arrived | `/m`, `/m/bookings`, phone Today | Behind an adapter · web `merchant/data.ts` |
| `POST /merchant/bookings/:id/paid` | Marks paid; `DELETE` marks unpaid | `/m/bookings`, phone booking detail | Behind an adapter · web `merchant/data.ts` |
| `POST /merchant/bookings/:id/release` | Releases a late booking; `DELETE` undoes it | `/m`, `/m/bookings`, phone Today | Behind an adapter · web `merchant/data.ts` |
| `POST /merchant/bookings/:id/cancel` | Cancels with a full refund; the owner carries the fee | `/m/bookings`, phone booking detail | Behind an adapter · web `merchant/data.ts` |
| `POST /merchant/bookings` | Adds an offline booking, paid at the venue | `/m/bookings`, phone Add booking | Behind an adapter · web `merchant/data.ts` |
| `POST /merchant/walk-ins` | Logs a walk-in | phone Today | Behind an adapter · phone `merchant/data.ts` |
| `POST /merchant/arenas/:id/in-use` | Marks an arena in use for some minutes | phone Today | In the contract |
| `POST /merchant/arenas/:id/release` | Releases an arena marked in use | phone Today | In the contract |
| `POST /merchant/payment-links` | Creates a Paystack link for a booking | phone Payment link | Behind an adapter · phone `merchant/data.ts` |
| `GET /merchant/payment-links/:id` | The link's status | phone Payment link | Behind an adapter · phone `merchant/data.ts` |
| `POST /merchant/payment-links/:bookingId/resend` | Resends the link | `/m` | Behind an adapter · web `merchant/data.ts` |
| `POST /merchant/imports/check` | Checks a CSV of bookings; saves nothing | `/m/settings` | Behind an adapter · web `merchant/data-account.ts` |
| `POST /merchant/imports` | Imports the checked rows | `/m/settings` | Behind an adapter · web `merchant/data-account.ts` |
| `GET /merchant/notifications` | The owner's alerts | phone Alerts | Behind an adapter · phone `merchant/data.ts` |
| `POST /merchant/notifications/:id/read` | Marks one read | phone Alerts | Behind an adapter · phone `merchant/data.ts`; path proposed here |

**Money and numbers**

| Endpoint | What it does | Used on | Status |
|---|---|---|---|
| `GET /merchant/earnings` | The last days' takings (`?days=7`) | phone Earnings | Behind an adapter · phone `merchant/data.ts` |
| `GET /merchant/payouts` | Held, next payout (lands tomorrow), paid this month, the payout account and the history of daily payouts with line items | `/m/payouts` | Behind an adapter · web `merchant/data.ts` |
| `PUT /merchant/payouts/account` | Saves the payout account | `/m/payouts` | Behind an adapter · web `merchant/data.ts` |
| `GET /merchant/payouts/:id/statement.csv` | One payout's statement | `/m/payouts` | Behind an adapter · web `merchant/data.ts` |
| `GET /merchant/analytics` | Fill by arena, weekday and hour, revenue, no-shows, sources, top players | `/m/analytics` | Behind an adapter · web `merchant/data-account.ts` |
| `GET /merchant/analytics.csv` | The same as a CSV | `/m/analytics` | Behind an adapter · web `merchant/data-account.ts` |

**Verification and the badge**

| Endpoint | What it does | Used on | Status |
|---|---|---|---|
| `GET /merchant/onboarding` | The saved sign-up: step, business, NIN, photo | `/m/start` | Behind an adapter · web `merchant/data-start.ts` |
| `PUT /merchant/onboarding` | Autosaves it after each change | `/m/start` | Behind an adapter · web `merchant/data-start.ts` |
| `DELETE /merchant/onboarding` | Starts over | `/m/start` | Behind an adapter · web `merchant/data-start.ts` |
| `PATCH /merchant/onboarding` | Hides or restores the setup list | `/m` | Behind an adapter · web `merchant/data-start.ts` |
| `POST /merchant/kyc/nin` | Checks a NIN with NIMC | `/m/start`, `/m/badge`, phone Sign-up | Behind an adapter · web `merchant/data-start.ts` |
| `POST /merchant/kyc/id-photo` | Uploads the ID photo and checks its quality | `/m/start`, phone Sign-up | Behind an adapter · web `merchant/data-start.ts` |
| `POST /merchant/kyc` | Finishes sign-up; verified at once | `/m/start`, phone Sign-up | Behind an adapter · web `merchant/data-start.ts` |
| `GET /merchant/kyc` | Verification state for the setup list | `/m`, phone Verification | Behind an adapter · web `merchant/data-start.ts` |
| `GET /merchant/badge` | Badge state, validity and payments | `/m/badge` | Behind an adapter · web `merchant/data-account.ts` |
| `POST /merchant/badge` | Buys the badge with a matched NIN, through Paystack | `/m/badge`, phone Verification | Behind an adapter · web `merchant/data-account.ts` |
| `POST /merchant/badge/renew` | Renews it for a year, through Paystack | `/m/badge` | Behind an adapter · web `merchant/data-account.ts` |
| `PATCH /merchant/badge` | Switches auto-renew | `/m/badge` | Behind an adapter · web `merchant/data-account.ts` |

**Tournaments the owner runs**

| Endpoint | What it does | Used on | Status |
|---|---|---|---|
| `GET /merchant/tournaments` | Every tournament the owner runs, drafts too | `/m/tournaments` | Behind an adapter · web `merchant/data-tournaments.ts` |
| `GET /merchant/tournaments/:id` | Teams, fixtures, bracket, standings, announcements, money | `/m/tournaments/[id]` | Behind an adapter · web `merchant/data-tournaments.ts` |
| `POST /merchant/tournaments` | Saves a draft or publishes; live at once | `/m/tournaments/new` | Behind an adapter · web `merchant/data-tournaments.ts` |
| `GET /merchant/tournaments/fee-preview` | What the owner keeps after ARENA's fee (`?fee=` in kobo) | `/m/tournaments/new` | Behind an adapter · web `merchant/data-tournaments.ts` |
| `POST /merchant/tournaments/:id/teams/:teamId/approve` | Approves a team; `DELETE` reverses it | `/m/tournaments/[id]` | Behind an adapter · web `merchant/data-tournaments.ts` |
| `DELETE /merchant/tournaments/:id/teams/:teamId` | Removes a team, refunding a paid one in full | `/m/tournaments/[id]` | Behind an adapter · web `merchant/data-tournaments.ts` |
| `POST /merchant/tournaments/:id/teams/:teamId/payment-link` | Sends a team its Paystack link | `/m/tournaments/[id]` | Behind an adapter · web `merchant/data-tournaments.ts` |
| `PUT /merchant/tournaments/:id/matches/:matchId/score` | Saves a score | `/m/tournaments/[id]` | Behind an adapter · web `merchant/data-tournaments.ts` |
| `PUT /merchant/tournaments/:id/draw` | Shuffles or sets the draw | `/m/tournaments/[id]` | Behind an adapter · web `merchant/data-tournaments.ts` |
| `POST /merchant/tournaments/:id/announcements` | Posts an announcement and pushes it to every player | `/m/tournaments/[id]` | Behind an adapter · web `merchant/data-tournaments.ts` |
| `POST /merchant/tournaments/:id/cancel` | Cancels with full refunds | `/m/tournaments/[id]` | Behind an adapter · web `merchant/data-tournaments.ts` |

**Reviews, feed, players and referrals**

| Endpoint | What it does | Used on | Status |
|---|---|---|---|
| `GET /merchant/reviews` | Reviews at the owner's arenas, with replies and rating summaries | `/m/reviews` | Behind an adapter · web `merchant/data-community.ts` |
| `PUT /merchant/reviews/:id/reply` | Replies to a review; `DELETE` removes the reply | `/m/reviews` | Behind an adapter · web `merchant/data-community.ts` |
| `POST /merchant/reviews/:id/report` | Reports a review; `DELETE` withdraws it | `/m/reviews` | Behind an adapter · web `merchant/data-community.ts` |
| `GET /merchant/feed` | Posts tagged at the owner's arenas | `/m/feed` | Behind an adapter · web `merchant/data-community.ts` |
| `PUT /merchant/feed/highlight` | Highlights one post, or none | `/m/feed` | Behind an adapter · web `merchant/data-community.ts` |
| `GET /merchant/blocked` | Blocked players with reason, date and who blocked | `/m/blocked` | Behind an adapter · web `merchant/data-community.ts` |
| `GET /merchant/players` | Who booked in the last 60 days (`q`, `days`) | `/m/blocked` | Behind an adapter · web `merchant/data-community.ts` |
| `POST /merchant/players/:id/block` | Blocks a player, with a reason | `/m/blocked`, `/m/bookings`, phone booking detail | Behind an adapter · web `merchant/data-community.ts` |
| `DELETE /merchant/players/:id/block` | Unblocks a player | `/m/blocked` | Behind an adapter · web `merchant/data-community.ts` |
| `GET /merchant/referral` | The owner's code, free days and referred owners | `/m/referrals`, phone Referrals | Behind an adapter · web `merchant/data-referrals.ts` |
| `POST /merchant/referral/redeem` | Enters another owner's code | `/m/referrals`, phone Referrals | Behind an adapter · web `merchant/data-referrals.ts` |

**Settings and support**

| Endpoint | What it does | Used on | Status |
|---|---|---|---|
| `GET /merchant/settings` | Business, contacts, sign-in, devices, email audience, support thread | `/m/settings` | Behind an adapter · web `merchant/data-account.ts` |
| `PUT /merchant/business` | Saves the business details | `/m/settings` | Behind an adapter · web `merchant/data-account.ts` |
| `POST /merchant/contacts` | Adds a contact; `PUT` and `DELETE` on `/:id` edit and remove | `/m/settings` | Behind an adapter · web `merchant/data-account.ts` |
| `PUT /merchant/sign-in` | Changes the sign-in phone or email, confirmed by password | `/m/settings` | Behind an adapter · web `merchant/data-account.ts` |
| `DELETE /merchant/sessions/:id` | Signs out one device; `DELETE /merchant/sessions?others=1` signs out the rest | `/m/settings` | Behind an adapter · web `merchant/data-account.ts` |
| `POST /merchant/emails/test` | Sends a test email to the owner | `/m/settings` | Behind an adapter · web `merchant/data-account.ts` |
| `POST /merchant/emails` | Emails past players who said yes; `DELETE /:id` undoes it | `/m/settings` | Behind an adapter · web `merchant/data-account.ts` |
| `GET /merchant/support` | The thread with ARENA | `/m/settings` | Behind an adapter · web `merchant/data-account.ts` |
| `POST /merchant/support` | Sends a message to ARENA | `/m/settings` | Behind an adapter · web `merchant/data-account.ts` |

Where the phone and the web name the same thing differently, both are listed and `http.ts` should keep one. The phone reads verification as `GET /merchant/verification` where the web uses `GET /merchant/kyc` and `GET /merchant/badge`, and it hides an arena with `PATCH /merchant/arenas/:id` where the web sends `{ids, listed}` to `PATCH /merchant/arenas`.

## The ARENA team

The Admin console at `/admin`. Its sign-in is Google Workspace only, and every write is stamped on the server with the admin and the time.

### Services

- **Google Workspace sign-in**: the team's only way in. The console sends the Google ID token to `POST /admin/auth/google`; an account that isn't on the team gets `not_on_team` (`/admin`, `docs/11_open_questions.md` #13).
- **Paystack**: the Payments screen lists transactions, checks each against its booking, shows the webhook's status and attempts, replays a webhook and refunds a transaction through Paystack (`/admin/payments`). It also lists payout reports.
- **Email**: each scheduled report carries recipients and a CSV or PDF format (`/admin/reports`), which points to email delivery; the code doesn't say.
- **Notifications**: removing a strike clears the player's standing and tells the owner (`/admin/disputes`); the code doesn't say how, so it rides on the push and in-app alerts listed under Shared.

### Endpoints

| Endpoint | What it does | Used on | Status |
|---|---|---|---|
| `POST /admin/auth/google` | Signs in a team member; returns a token and role | `/admin` | Behind an adapter · web `admin/data.ts` |
| `GET /admin/me` | The signed-in team member | every `/admin` screen | Behind an adapter · web `admin/data.ts` |
| `GET /admin/overview` | Queues, bookings today, payment alerts, health, recent decisions | `/admin/overview` | Behind an adapter · web `admin/data.ts` |
| `GET /admin/moderation` | Posts to review (`?state=waiting` or `decided`) | `/admin/moderation` | Behind an adapter · web `admin/data.ts` |
| `POST /admin/moderation/decide` | Approves, deletes or bans, one or many; `DELETE` undoes | `/admin/moderation` | Behind an adapter · web `admin/data.ts` |
| `GET /admin/disputes` | Strike disputes (`?state=open` or `decided`) | `/admin/disputes` | Behind an adapter · web `admin/data.ts` |
| `POST /admin/disputes/:id/decide` | Upholds the strike or removes it | `/admin/disputes` | Behind an adapter · web `admin/data.ts` |
| `POST /admin/disputes/:id/escalate` | Escalates with a note | `/admin/disputes` | Behind an adapter · web `admin/data.ts` |
| `GET /admin/payments/transactions` | Paystack transactions (`from`, `to`, `venue`, `state`) | `/admin/payments` | Behind an adapter · web `admin/data.ts` |
| `GET /admin/payments/payouts` · `GET /admin/payments/escrow` | The daily payout runs (date, arenas, gross, fees, net) · what players have paid for games not yet played | `/admin/payments` | Behind an adapter · web `admin/data.ts` |
| `POST /admin/payments/:id/resolve` | Resolves a mismatch: refunded, matched or written off | `/admin/payments` | Behind an adapter · web `admin/data.ts` |
| `POST /admin/payments/:id/replay-webhook` | Replays a failed webhook | `/admin/payments` | Behind an adapter · web `admin/data.ts` |
| `GET /admin/people` | Finds a player or owner (`?q=`); empty lists who to watch | `/admin/people` | Behind an adapter · web `admin/data.ts` |
| `GET /admin/people/:id` | One person with standing, figures and history | `/admin/people` | Behind an adapter · web `admin/data.ts` |
| `POST /admin/people/:id/suspend` | Suspends a person; `DELETE` lifts it | `/admin/people` | Behind an adapter · web `admin/data.ts` |
| `POST /admin/arenas/:id/suspend` | Suspends an arena: out of search, no new bookings; `DELETE` restores it | `/admin/people` | Behind an adapter · web `admin/data.ts` |
| `GET /admin/reports/daily` | The day's figures, top venues, areas (`?date=`) | `/admin/reports` | Behind an adapter · web `admin/data.ts` |
| `GET /admin/reports` | A custom report (`metric`, `dimension`, `from`, `to`) | `/admin/reports` | Behind an adapter · web `admin/data.ts` |
| `GET /admin/reports/schedules` | The scheduled reports | `/admin/reports` | Behind an adapter · web `admin/data.ts` |
| `PATCH /admin/reports/schedules/:id` | Pauses or resumes one | `/admin/reports` | Behind an adapter · web `admin/data.ts` |

The two approval queues, for owners and for tournaments, are gone for good: nothing an owner creates waits for ARENA, so there is no approval endpoint.

## Shared

What every group uses: accounts, realtime, sharing, notifications, uploads, payments and the website. Payments have no endpoints of their own: each Paystack call sits with the screen that makes it, in the three tables above.

### Services

- **Paystack**: one account behind all three apps. The server initializes each payment, receives the webhook, verifies it, refunds and settles to owners. It is the only payment provider.
- **Sign-in with Apple, Google, Facebook, X, Instagram and TikTok**: `POST /auth/:provider` takes what each company's own sign-in returns, an ID token from Apple and Google and an authorization code from the other four, for the server to exchange. Players and owners both use it (`/sign-up`, `/log-in`, `/m/start`). Instagram's sign-in serves business and creator accounts only, so confirm what it accepts (`HANDOFF.md` §2).
- **SMS and email for password resets**: the server texts a reset link to a phone number or emails it to an email address. Never a code (`POST /auth/password/reset`, `/reset-password`). The code names no provider.
- **Push notifications**: Expo push, which reaches APNs on iPhone and FCM on Android. `expo-notifications` is not installed yet and the server has no endpoint to take a device token (`HANDOFF.md` §7, `apps/web/features/push/alerts.ts`).
- **Image storage**: photos for arenas, feed posts, reviews, strike disputes, owners' ID photos and the player card (`POST /merchant/uploads/photos`, `POST /posts`, `POST /reviews`, `POST /bookings/:id/dispute`, `POST /merchant/kyc/id-photo`, `GET /me/card`). The code names no store. Photos carry a `thumbhash` for low-data loading.
- **Share images**: the server draws each share card from the same components, as a 1200 × 630 link preview and a 1080 × 1920 story, with a headless browser over the `/share-card` route or its own renderer (`HANDOFF.md` §3, Sharing).
- **WhatsApp, Instagram, TikTok**: no API. The app hands the link and the story image to the phone's share sheet, or opens WhatsApp with the text ready (`wa.me`).
- **Netlify Forms**: takes the website's waitlist today (`apps/web/features/site/Waitlist.tsx`).
- **Map and geocoding**: not connected, as under Players. A new arena's coordinates are its area's centre (`centreOf` in `apps/web/features/merchant/data-arenas.ts`), so a real address lookup is a decision to make.

### Endpoints

**Sign-in and accounts**

| Endpoint | What it does | Used on | Status |
|---|---|---|---|
| `POST /auth/signup` | New account from a Nigerian number or email, and a password | `/sign-up`, `/m/start` | In the contract |
| `POST /auth/login` | Logs in with a number or email, and a password | `/log-in`, `/m/start` | In the contract |
| `POST /auth/:provider` | Signs in with a company's sign-in; returns `isNew` | `/sign-up`, `/log-in`, `/m/start` | In the contract |
| `POST /auth/password/reset` | Sends a reset link by text or email | `/reset-password` | In the contract |
| `POST /auth/password` | Sets a new password from the link's token and signs in | `/reset-password` | In the contract |
| `PUT /auth/password` | Changes the password, with the current one | `/m/settings` | Behind an adapter · web `merchant/data-account.ts` |
| `GET /me` | The signed-in user with standing and teams | every signed-in screen | In the contract |
| `GET /areas` | Lagos areas to pick instead of sharing location | `/location`, owner Add arena | Behind an adapter · phone `auth/data.ts` |

**Realtime, sharing, notifications and the website**

| Endpoint | What it does | Used on | Status |
|---|---|---|---|
| `GET /realtime` | Server-sent events for one channel (`?channel=`) | map, times, ticket, owner Today, `/m` | In the contract |
| `GET /s/:kind/:id` | The public page, with the card's preview tags | any shared link | Behind an adapter · web `app/(public)/s/SharePage.tsx` |
| `GET /s/:kind/:id/og.png` | The link preview card, 1200 × 630, under 300 KB | any shared link | Behind an adapter · `packages/api/src/share.ts` |
| `GET /s/:kind/:id/story.png` | The story card, 1080 × 1920 | Share sheet, Save image | Behind an adapter · `packages/api/src/share.ts` |
| `GET /share/:kind/:id` | The words around one shareable thing (`ShareItem`) | Share sheet, phone and web | Behind an adapter · mocks `share.ts` |
| `POST /me/devices` | Registers a device's push token | phone, after sign-in | Proposed here; not in the code yet |
| `POST /` (form `waitlist`) | Joins the waitlist: email, role play or own, source | `/`, `/coming-soon` | Live on Netlify Forms · web `site/Waitlist.tsx` |

## Realtime channels and events

The client opens one server-sent stream per channel at `GET /realtime?channel=` and parses each message with `RealtimeEvent` in `schema.ts`; a message that doesn't match is dropped.

| Channel | Carries | Who listens |
|---|---|---|
| `arenas` | Every arena change near the user, and booking changes | The map pins and lists (`apps/mobile/src/lib/arenas.ts`), the ticket (`bookings/BookingDetail.tsx`) |
| `arena:<id>` | One arena's changes | The time picker's availability (`book/Times.tsx`), the owner's Today |
| `merchant:<ownerId>` | The owner's bookings | The owner's Today (phone) and the dashboard shell (`/m`) |

| Event | Fields | Effect |
|---|---|---|
| `arena.changed` | `arenaId`, `status`, `state`, `liveCount`, `liveUntil?` | A pin or status pill flips without a refetch |
| `booking.changed` | `bookingId`, `status` | A ticket, a lane or a calendar updates |

Three gaps. The owner channel must also carry payment events, and the support thread needs `support.reply` (`merchant/data.ts`, `merchant/data-account.ts`); neither is in the schema. The browser's `EventSource` can't send an `Authorization` header and `http.ts` sends no token on the stream, so `merchant:` channels need another way to authenticate. The website's live count reads the demo number until it takes the `arenas` feed (`apps/web/features/site/Website.tsx`).
