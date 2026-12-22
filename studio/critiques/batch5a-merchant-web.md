# Batch 5a: the merchant web dashboard (22 Dec 2026)

Shots: `studio/shots/phase8/` (W01, W02, W05, W06, W07, W15 at 1440×900; W01, W05, W07 also at 1280×800 and 1024×768; one state shot per screen; the palette, the drawers and the week view). Taken from the static export (`scripts/build-dashboard-site.mjs`), the same files that go to Netlify.

## What was built

The shell is the Dugout on a laptop: a 248 px dark-green sidebar with the Live Pin lockup in chalk and the three nav groups from the copy file (Run the pitch, Grow, Account), a 3 px Signal bar and a chalk label on the active item. At 1024 and below it collapses to icons. The top bar holds the arena switcher ("All of Legends Court" or one pitch; every screen filters by it), the ⌘K search that opens a palette of pages and today's bookings, and the owner's menu (Dark mode switch, the player app, sign out). Dark only.

Six screens read through one data module, `apps/web/features/merchant/data.ts`, which mirrors the phone's: a TODO(api) header naming every endpoint, fixture-backed functions with the mock client's latency and network scenarios, TanStack Query hooks, and session state so an action on one screen shows on the next. The clock is pinned to the showcase evening (5:20 pm), so the lanes always have something live.

- **W01 Overview.** Greeting, four KPI tiles with a 7-day sparkline and last week's delta, Today as compact arena lanes with the now line, a Needs-you column whose buttons act (They're here, Release, Mark as paid, Resend link, Reply, Verify), the next tournaments. A new merchant gets the five-step setup checklist instead.
- **W02 Arenas.** Table or cards. Status is a symbol and a word; Show in search is a switch; picking rows gives Hide and Show for many at once, with a toast and Undo. Empty: "Add your first arena".
- **W05 Availability.** A week grid per arena. Drag draws open hours snapped to the hour; a click opens the block in a drawer; overlaps are flagged on the block and in the editor. One-offs and blackout dates sit beside the grid, "Copy week to…" fills the other pitches, and the glass bar at the foot says what is unpublished and publishes it ("they appear in search within 2 minutes").
- **W06 Policies.** Per arena: payment mode as two radio cards, cancellation presets as three cards, each with a worked example at that arena's weekday price in naira. "Changes apply to new bookings only" under the title, a change log below, Save disabled until something changed.
- **W07 Bookings.** Day or week, arenas as columns, source chips with their own block patterns (plain, dashed bar, solid bar, hatched walk-in; blocked hours hatched grey; live blocks on panel green). ← → T move the day. A click opens the booking drawer: who, phone and strikes, Call and WhatsApp, the facts, the price breakdown with ARENA's fee and what the owner gets, the actions the moment allows (They're here, Mark as paid, Release, Cancel with an inline confirm that names the refund, Block), and the timeline. "New offline booking" is the one primary button and opens a short form. A booking arriving over realtime fades in.
- **W15 Payouts.** Three tiles (pending, next payout and where it lands, paid this month), the history table, line items in a drawer with Download statement (CSV), and Change account.

Every screen has a skeleton, an empty state, an error state and an offline state, all from the scenario switcher: a first load offline is the offline panel with Try again; a later drop keeps what was there and says so in a banner; writes while offline apply with "queued". W03, W04 and W08–W16 open a quiet "Coming in the next batch" panel.

Added to the web kit, all additive: `Switch`, `SideDrawer`, `WeekGrid`, `LaneSwatch`; `ArenaLanes` gained selection, a compact mode, blocked hours and the source patterns; `DataTable` gained bulk actions and a row-open handler; `KpiTile` numerals dropped to 24 px as the brain asks; `CommandPalette` can be controlled; the segmented control got horizontal padding (its options touched when it was not stretched).

## What was left out, and why

- **Buffer hatching on the availability grid.** The buffer runs between bookings, not inside open hours, so hatching it on a weekly schedule would mislead. The legend names the buffer and where it is set instead.
- **A notifications bell in the top bar.** Nothing in the data layer feeds it yet (W11 is batch 5b), and a bell with no count is noise.
- **A light theme.** The switch is in the menu and explains that light comes later, as the owner decided.
- **Week-view block text** stays two lines in narrow day columns; a tighter one-line form needs a decision on what to drop (name or arena).
- **Arena deep links** (`/m/arenas/[id]`) and `/m/arenas/new` belong to 5b; the setup checklist and "Add arena" point at them.

## Three things to fix with more time

1. **The week grid on a trackpad.** Dragging works and snaps to the hour, but there is no half-hour resolution and no resize handle on an existing block; both are expected in a scheduler and both need a decision on the smallest bookable unit.
2. **The offline first load.** The whole page becomes the offline panel because the owner query fails before anything renders. Caching the last good owner and arenas in storage would let the shell and the last-seen numbers appear, with the banner on top.
3. **The palette's reach.** It jumps to pages and today's bookings only. Players by name, arenas, and actions ("mark Ada's booking paid") are the obvious next step once the search endpoint exists.

## Checks

`pnpm -C apps/web exec tsc --noEmit` clean; `pnpm -C apps/web exec eslint "app/(merchant)" features` 0 errors, 2 warnings (`<img>` in the arena table, the kit's own choice for the static export); `node scripts/build-dashboard-site.mjs` prerenders /m and the 12 pages under it.
