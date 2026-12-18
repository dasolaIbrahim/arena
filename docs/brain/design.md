# ARENA design, as it stands

The current truth of the UI, updated every time a design decision is iterated or fine-tuned (owner, 18 Dec 2026: "always update the project brain with design decisions as it is iterated and finetuned"). Owner quotes and dates are in `decisions.md`; this page is the result. Last updated: 18 Dec 2026, 21:30.

## Direction
- **Tile C, Minimal, Apple-calm** (picked 18 Dec 20:15). Content first, one photo, quiet type, glass only on floating chrome.
- **Simplicity is the ultimate sophistication**, whole product: calm screens, generous spacing, one thing per row, nothing that isn't needed. Refactoring UI rules are checked before and after each screen.
- **Dark only** for now (Floodlight). A Dark mode switch sits in the Menu; light comes later behind it.

## Type
- **Sora** for display and text (brand book ed. 2, 18 Dec 21:45). Display: **Sora ExtraBold 800** in capitals, never under 20 px. Text: **400** for reading, **600** for names, labels, buttons and emphasis; no 500. Sentence case.
- Display only as big as its job: **24 px (`t-display-m`)** for headlines, tickets and totals; 40/56 only for posters and the type specimen. No decorative giant numerals.
- Six sizes: 56 · 40 · 24 · 20 · 17 · 14.

## Logo
- The Live Pin + wordmark. Wordmark **Archivo Black (900, expanded)**, kept apart from UI type.
- Horizontal lockup: the pin is **1.35 × the cap height, centred on the capitals**, gap 0.5 cap height (owner's Phase 1 call; the book's ed. 2 still draws 1.75 C rising above the caps, kept as a known difference until the owner says otherwise).
- **App icon** (ed. 2 pp 33-35): Night tile edge to edge, Chalk pin 59.5% of the height, Signal dot; dark and tinted iOS versions; Android adaptive layers inside the safe circle; splash = the mark on Black. Built by `scripts/build-app-icons.mjs`.

## Colour
- Black is the main canvas. **Night green** is a ground for players too: the map, the ticket. Merchant mode stays distinct by its mode pill and own tabs.
- **Signal** = the one main button (Pay, Book), the live dot, live signals. Never a large background. Measured: 0–0.1 % of Home and Explore, about 5 % of Book (the Pay button).
- **Pitch green** for on-state controls that aren't the main action (the theme switch track).
- **Selection is quiet**: selected date, hours, active tab and active filter use `surface.selected` (Chalk 12 %) with Chalk text. No white fills for selection. The brand pill (Live) keeps its Chalk fill.

## Surfaces and outlines
- **No outlines on cards.** Containers step up one tone (`surface.base` on the Black canvas). Hairlines (`line.chalk`, 8 %) only between rows inside a group.
- Radii: cards 24 (`radius.lg`), rows and small containers 16 (`radius.md`), photo inside a card 24.

## Navigation
- **Four icon-only tabs**: Home, Explore, Bookings, Live. Floating glass bar, a quiet lens behind the active icon. Explore uses the brand's **Map** icon (18 Dec, Phase 2: the brand set has no compass).
- **Menu button** (two lines) top right on Home opens the **Menu**: your photo, name and "View profile"; four quick actions (Book, Join a game, Check in, Invite); grouped rows (Your teams · Favourite arenas · Payments | Dark mode switch · Notifications · Help | List your arena). Close button in the same corner. Profile is shown by your avatar, never an icon.

## Icons (owner, 18 Dec 20:40: "use the icon rules in the brand document")
- Brand rules (docs/15 §5): 24 grid inside 2 to 22, stroke 1.75 round, radius 2 on rectangles, dots r ≥ 1.25, sizes 16 / 20 / 24 / 32 only (bigger goes in a tile), one colour from the text beside it.
- **Sports are courts seen from above**, told apart by their lines: pitch (boxes), basketball (arcs), tennis (sidelines), volleyball (attack lines), padel (walls open at the net), track (ovals), pool (lane ropes). Never a ball or a player.
- The brand's amenities (floodlights, showers, parking, tuck shop, seating, CCTV, step-free access, verified, location) plus changing rooms and water; the ten navigation icons; utility icons drawn the same way.
- One set for web and native: `packages/icons` holds path data; the sheet is at `/kitchen-sink#icons`.

## Components (Phase 2, `packages/ui-web`, shown at `/kitchen-sink`)
- Everything in docs/04 §7 is built with its states. Selection is always the quiet `surface.selected` tone; cards and stages step up in tone, no outlines; hairlines only between rows.
- The feed card is the reference card: photo 4 : 3.4, name + rating, one meta line; only a status that changes the plan gets a pill (live, full, ask, closed).
- The ticket sits on Night with a top status strip (Signal when check-in is open or live); cancelled and no-show dim.
- Time-aware parts ("Tonight", ticket state, the "now" line) wait for the clock after hydration and show absolute dates until then.
- The Kitchen Sink page sits on sunken black, each specimen on canvas, so components are judged on their real ground.

## Screens (tile C, the reference for Phase 2)
- **Home**: lockup + menu button · "GAME ON NEAR YOU" (24) · your next game (one row, tone container) · a feed of arenas, **one per row at full width** like a photo feed: photo 24-radius, the live one carries the only pill, then name (20) and one quiet meta line (area · distance · **₦12,500**/hr).
- **Explore**: Night map with curved streets, pins per sport, search, filter chips, a glass peek card.
- **Book**: arena name, date strip, one lane of hour chips (56 wide, 8 apart), the pitch photo, the total (24) above a glass pay bar with the hold timer and the Signal Pay button.
- **Menu**: as above.

## Motion
- One easing `cubic-bezier(0.22, 1, 0.36, 1)`, 150 / 250 / 400 ms, no bounce. Press feedback: scale 0.97 on pointer-down.
- **Logo reveal** (ed. 2 p 59): pin fades up 0-250 ms, wordmark slides in 500-750 ms, the dot lights at 1000 ms. Reduced motion: the logo whole, dot lit and still.
- **Drag** (sheets, map card, swiping days): critically damped springs that carry the release velocity.

## Photography
- Warm, real, night games with African players (Unsplash stand-ins, credited in `apps/web/public/tiles/PHOTOS.md`) until real Lagos venue photos arrive.
