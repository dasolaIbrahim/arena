ARENA is the home of local sport in Lagos: players find a court near them and book a slot; arena owners run their arenas from a phone or a laptop; the ARENA team keeps the whole thing honest. This document hands over the front end of all of that: a working prototype on a built-in mock backend, the design system it is built from, the records of every decision, and the way the studio worked.

## The surfaces

| Surface | Who it is for | Where it runs | Screens |
|---|---|---|---|
| Phone app, player side | Players: find, book, play, come back | `apps/mobile` (Expo, React Native, Expo Router); on the web at `/phone` | P00 to P31: walkthrough and sign-in, Home, Explore, arena, booking and payment, tickets and check-in, strikes, tournaments, the feed, progress and awards, the player card, invites, account |
| Phone app, owner mode | Arena owners on the move | The same app, Dugout chrome, under `(merchant)` | M01 to M10: Today, bookings, arenas and availability, tournaments, payment links, players, verification, more, plus the owner start and Add arena |
| Web dashboard | Arena owners at a laptop | `apps/web` at `/m` and `/m/start` | W01 to W16: overview, bookings, arenas, availability, tournaments, players, payment links, referrals, settings, sign-up and log-in |
| Admin console | The ARENA team | `apps/web` at `/admin` | A01, A02, A05 to A09: team sign-in, overview, moderation, strike disputes, payments, people, reports (A03 and A04 dropped: owners need no review) |
| Public pages | Anyone with a link | `apps/web` at `/s/<kind>/<id>` and `/coming-soon` | A page behind every shared link (arena, game, team, tournament, results, award, player card, payment, invite, post) with its card as the preview; the coming-soon page; the public website is parked |
| Push notifications | Players and owners | `apps/web` at `/push` | Every alert as it lands on the lock screen: players' five alert types and owners' five, each opening its screen in the phone app |
| Floodlight | The team | `apps/web` at `/design-system` | Foundations, web components, phone components, the brand book: every token and component in every state |

All of it is one static site, https://arena-design-system.netlify.app, whose root is a hub with one card per audience.

## The repository

The code is on GitHub, private to the team: https://github.com/dasolaIbrahim/arena (ask the owner for access). A pnpm and Turborepo monorepo. Two apps, nine packages, one source of truth for each thing.

| Path | What it holds |
|---|---|
| `apps/mobile` | The phone app: routes in `src/app` (53 route files), screens in `src/features/<area>` (account, arena, auth, book, bookings, explore, feed, game, home, merchant, playercard, referral, share, sponsored, tournaments, walkthrough), app state in `src/lib/store.ts`, the API switch in `src/lib/api.ts`, the kitchen sink in `src/dev` |
| `apps/web` | The web app: the hub, `/m`, `/admin`, `/design-system`, `/kitchen-sink`, `/s`, `/coming-soon`, the website at the root (52 pages); screens in `features/merchant` and `features/admin` with their data adapters, and the website and coming soon in `features/site` |
| `packages/tokens` | `tokens/tokens.json` (palette, themes, font, space, layout, radius, border, elevation, motion, z, icon, image, brand, material, medal) built into typed theme objects and CSS variables. The only source of colours, type, spacing and motion |
| `packages/brand` | The Live Pin and its badges, the sport pins, the lockup and wordmark, the app icon, and the 3D awards renderer (`scripts/medals`) |
| `packages/icons` | 72 icons, one set for web and native, drawn by the brand's icon rules |
| `packages/ui-native`, `packages/ui-web` | The component library, twice, with the same names and props |
| `packages/copy` | Every string the product shows, in `src/en.ts`, grouped by screen |
| `packages/format` | Money, time, date and distance (`₦12,500`, `7 pm`, `2.1 km`) |
| `packages/api` | The typed contract: zod schemas, the `ApiClient` interface, the HTTP adapter |
| `packages/mocks` | The mock backend: Lagos fixtures, the rules that make the demo add up, 26 switchable scenarios, fake realtime, the share cards' data |
| `docs/` | The brief, strategy, information architecture, design system, motion, walkthrough, copy, architecture, build plan, quality, open questions, the brand book, screen specs; and `docs/brain/`, the project's memory |
| `studio/` | Screenshots (35 sets), critiques, usability rounds, gate reviews, briefs |
| `scripts/` | The site build, the share images, the deploy, screenshot tools, contrast and palette checks |
| `.claude/` | The studio's rituals (`/intake`, `/tiles`, `/screen`, `/critique`, `/qa`, `/usability`, `/gate`) and its eleven roles |

Checks: `pnpm typecheck`, `pnpm test`, `pnpm lint`; the same three run in CI on every push.

## How it was built: the phases

The master prompt set eleven phases with a client gate after each. The owner approved the first three at their gates, then asked for the product to be built in batches, each shown and deployed as it landed.

| Phase | What | Status |
|---|---|---|
| 0 Intake | Reading everything, the reference synthesis, the skill map, the scaffold | Done, approved 18 Dec 2026 |
| 1 Direction | Three style tiles; the owner picked C, minimal and Apple-calm, on the Floodlight concept | Done, approved 18 Dec |
| 2 Foundations | Tokens, fonts, icons, the brand package, every component in both kits, the mock API and scenarios | Done, approved 18 Dec |
| 3 Walkthrough | The splash and the story-led walkthrough; the website's loader (the count, the bar, the pitch's floodlights) | Built 19 Dec; the loader 23 Dec |
| 4 Player core | Sign-in, Home, Explore, the arena, the slot picker, checkout, the ticket | Built 19 Dec, iterated to 22 Dec |
| 5 After booking | Bookings, check-in, cancel and refund, strikes, reviews | Built 19 Dec |
| 6 Social and account | Tournaments and brackets, the feed, notifications, profile, progress and awards, the player card, invites, sharing, password sign-in | Built 19 to 22 Dec |
| 7 Owner on the phone | M01 to M10, the owner start, Add arena, mini tournaments, referrals | Built 19 to 22 Dec |
| 8 Owner on the web | W01 to W16 with the owner start | Built 22 Dec |
| 9 Admin | The team's console | Built 22 to 23 Dec |
| 10 Public web | Share pages and their previews; the website (the home, Players, Arena owners, Tournaments, About, the help centre, privacy and terms), built on the studio references the owner named | Built 23 Dec; live on the link since 13:19 that day, as its root since 13:49 |
| 11 Polish and proof | Motion, copy, accessibility and performance passes and their fixes, the push notification prototype, this handover | Done 23 Dec (the two final critiques were cut to save tokens) |

## The design in one paragraph

Floodlight: a pitch at night. A Black canvas, Chalk type, and one green light, Signal, that means "game on": the one main button, the live dot, nothing else. Night green grounds the map and the ticket. Sora for everything, display in capitals only as big as its job. Dark only. One easing, three durations, no bounce; drag gestures on critically damped springs. Generous spacing, one thing per row, surfaces that step up in tone instead of outlines, dividers only for grouping, no gradients anywhere, every status a symbol and a word. The brand's posters set the grammar: the words under the picture. The full account is `docs/brain/design.md`; the rules are `CLAUDE.md`.

## The records

| Record | What it is for |
|---|---|
| `TODO.md` | Every request the owner gave, in their words, with the time; open until done and reported |
| `docs/brain/decisions.md` | What the owner approved and rejected, with dates and words |
| `docs/brain/design.md` | The design as it stands, updated with every change |
| `docs/brain/README.md` | Where everything is, and the phase status |
| `studio/critiques/` | The critiques, including the Phase 11 reports on motion, copy, accessibility and performance |
| `HANDOFF.md` | The contract and every endpoint, reproduced in Part 7 |

## The numbers

| | |
|---|---|
| Commits | Over 210, in small named steps |
| Screens specified | 65 across the four surfaces, plus the walkthrough |
| Phone routes | 53 |
| Web pages | 40 |
| Components | 27 native files, 38 web files |
| Icons | 72 |
| Scenarios | 29 switchable states |
| Award renders | 324 images (23 awards and the month medals, earned and locked, three sizes) |
| Copy | 3,599 lines in one file |
