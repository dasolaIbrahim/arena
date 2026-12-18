# ARENA design, as it stands

The current truth of the UI, updated every time a design decision is iterated or fine-tuned (owner, 18 Dec 2026: "always update the project brain with design decisions as it is iterated and finetuned"). Owner quotes and dates are in `decisions.md`; this page is the result. Last updated: 18 Dec 2026, 21:30.

## Direction
- **Tile C, Minimal, Apple-calm** (picked 18 Dec 20:15). Content first, one photo, quiet type, glass only on floating chrome.
- **Simplicity is the ultimate sophistication**, whole product: calm screens, generous spacing, one thing per row, nothing that isn't needed. Refactoring UI rules are checked before and after each screen.
- **Dark only** for now (Floodlight). A Dark mode switch sits in the Menu; light comes later behind it.

## Type
- **Sora** for display and text. Display: Sora 700 in capitals, never under 20 px. Text: Sora 400/500/600, sentence case.
- Display only as big as its job: **24 px (`t-display-m`)** for headlines, tickets and totals; 40/56 only for posters and the type specimen. No decorative giant numerals.
- Six sizes: 56 · 40 · 24 · 20 · 17 · 14.

## Logo
- The Live Pin + wordmark. Wordmark **Archivo Black (900, expanded)**, kept apart from UI type.
- Horizontal lockup: the pin is **1.35 × the cap height, centred on the capitals**, gap 0.5 cap height.

## Colour
- Black is the main canvas. **Night green** is a ground for players too: the map, the ticket. Merchant mode stays distinct by its mode pill and own tabs.
- **Signal** = the one main button (Pay, Book), the live dot, live signals. Never a large background. Measured: 0–0.1 % of Home and Explore, about 5 % of Book (the Pay button).
- **Pitch green** for on-state controls that aren't the main action (the theme switch track).
- **Selection is quiet**: selected date, hours, active tab and active filter use `surface.selected` (Chalk 12 %) with Chalk text. No white fills for selection. The brand pill (Live) keeps its Chalk fill.

## Surfaces and outlines
- **No outlines on cards.** Containers step up one tone (`surface.base` on the Black canvas). Hairlines (`line.chalk`, 8 %) only between rows inside a group.
- Radii: cards 24 (`radius.lg`), rows and small containers 16 (`radius.md`), photo inside a card 24.

## Navigation
- **Four icon-only tabs**: Home, Explore, Bookings, Live. Floating glass bar, a quiet lens behind the active icon.
- **Menu button** (two lines) top right on Home opens the **Menu**: your photo, name and "View profile"; four quick actions (Book, Join a game, Check in, Invite); grouped rows (Your teams · Favourite arenas · Payments | Dark mode switch · Notifications · Help | List your arena). Close button in the same corner. Profile is shown by your avatar, never an icon.

## Screens (tile C, the reference for Phase 2)
- **Home**: lockup + menu button · "GAME ON NEAR YOU" (24) · your next game (one row, tone container) · a feed of arenas, **one per row at full width** like a photo feed: photo 24-radius, the live one carries the only pill, then name (20) and one quiet meta line (area · distance · **₦12,500**/hr).
- **Explore**: Night map with curved streets, pins per sport, search, filter chips, a glass peek card.
- **Book**: arena name, date strip, one lane of hour chips (56 wide, 8 apart), the pitch photo, the total (24) above a glass pay bar with the hold timer and the Signal Pay button.
- **Menu**: as above.

## Motion
- One easing `cubic-bezier(0.22, 1, 0.36, 1)`, 150 / 250 / 400 ms, no bounce. Press feedback: scale 0.97 on pointer-down.
- **Drag** (sheets, map card, swiping days): critically damped springs that carry the release velocity.

## Photography
- Warm, real, night games with African players (Unsplash stand-ins, credited in `apps/web/public/tiles/PHOTOS.md`) until real Lagos venue photos arrive.
