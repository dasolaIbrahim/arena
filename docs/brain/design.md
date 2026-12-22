# ARENA design, as it stands

The current truth of the UI, updated every time a design decision is iterated or fine-tuned (owner, 18 Dec 2026: "always update the project brain with design decisions as it is iterated and finetuned"). Owner quotes and dates are in `decisions.md`; this page is the result. Last updated: 19 Dec 2026, 01:20.

## Direction
- **Tile C, Minimal, Apple-calm** (picked 18 Dec 20:15). Content first, one photo, quiet type, glass only on floating chrome.
- **Simplicity is the ultimate sophistication**, whole product: calm screens, generous spacing, one thing per row, nothing that isn't needed. Refactoring UI rules are checked before and after each screen.
- **Dark only** for now (Floodlight). A Dark mode switch sits in the Menu; light comes later behind it.

## Type
- **Sora** for display and text (brand book ed. 2, 18 Dec 21:45). Display: **Sora ExtraBold 800** in capitals, never under 20 px. Text: **400** for reading, **600** for names, labels, buttons and emphasis; no 500. Sentence case.
- Display only as big as its job: **24 px (`t-display-m`)** for headlines, tickets and totals; 40/56 only for posters and the type specimen. No decorative giant numerals.
- Six sizes: 56 · 40 · 24 · 20 · 17 · 14.

## Logo
- The Live Pin + wordmark. **The wordmark is Sora ExtraBold**, as the book draws it (owner, 21:25: "the word mark beside the icon is in sora"). It is **drawn as outlines, never typed** (`scripts/build-wordmark.py` → `packages/brand/src/wordmark.ts`), the same shape on iOS, Android and web, no font to load. Archivo is gone from both apps.
- Lockup geometry, the book's (ed. 2 p 13), shared as `LOCKUP` by web and native: wordmark **5.4 C** wide (tracking +0.040 em), mark **1.75 C** tall and centred on the capitals (0.37 C above them, 0.37 C below the baseline), **0.36 C** from the dot to the A (was the book's 0.56 C; the team meeting of 20 Dec 2026 asked to "tighten the spacing between the logo and wordmark"; five gaps compared on 22 Dec, 0.36 kept: 0.28 and under crowd the dot into the A at header size). Stacked: mark 2.2 C, 1 C above the caps. `size` is the mark's height; a 24 px lockup is 100 px wide.
- **App icon** (ed. 2 pp 33-35): Night tile edge to edge, Chalk pin 59.5% of the height, Signal dot; dark and tinted iOS versions; Android adaptive layers inside the safe circle; splash = the mark on Black. Built by `scripts/build-app-icons.mjs`.

## Colour
- Black is the main canvas. **Night green** is a ground for players too: the map, the ticket. Merchant mode stays distinct by its mode pill and own tabs.
- **Signal** = the one main button (Pay, Book), the live dot, live signals. Never a large background. Measured: 0–0.1 % of Home and Explore, about 5 % of Book (the Pay button).
- **Pitch green** for on-state controls that aren't the main action (the theme switch track).
- **Selection is quiet**: selected date, hours, active tab and active filter use `surface.selected` (Chalk 12 %) with Chalk text. No white fills for selection. The brand pill (Live) keeps its Chalk fill.

## Spacing (owner, 21:34: "make the spaceing lot more open … not too much but mature spacing")
- Screen gutter **24** (was 20). Card padding 20 to 24; list rows 16 above and below (min 64 tall).
- **Stack roles** (`layout.stack*`, `stack` in ui-native): a pair (a title and its meta) **6**, items in a group **12**, groups **24**, blocks **32**, sections **48**. Space between groups is always more than space within them.
- What opened up: card photo to name 20; title and meta 6 everywhere; price rows 12 apart, the total 20 below its divider; the ticket's blocks 32 apart and its rows 16 tall each side; tournament card 20 padding, 24 between its parts; bracket games 12 tall each side; standings rows 56; banners 16; sheet content 24. Icon-to-label gaps inside pills, chips and buttons stay tight.
- Kitchen Sinks: 64 between sections, 32 under a heading, 24 between groups.

## Surfaces, outlines and dividers
- **No outlines on cards.** Containers step up one tone (`surface.base` on the Black canvas).
- **Dividers are for grouping only** (owner, 21:38: "use deviders where there can be functional .. for grouping purposes.. tone down the devider color"): between rows of one list (inset to where the text starts), above a total, between ticket rows, between the two teams of a game, between table rows. Never between unrelated blocks; space does that. One quiet colour, **`line.divider` (Chalk 6 %)**, 1 px. `Divider` and `Rows` (web and native, same API) do it.
- Radii: cards 24 (`radius.lg`), rows and small containers 16 (`radius.md`), photo inside a card 24.

## Navigation
- **Four icon-only tabs**: Home, Explore, Bookings, Live. Floating glass bar, a quiet lens behind the active icon. Explore uses the brand's **Map** icon (18 Dec, Phase 2: the brand set has no compass).
- **Menu button: four dots** in a 2 × 2 grid (owner, 19 Dec 00:01: "replace the hamburger icon on the homepage to the 4 dots menu icon, its more aesthetically pleasing"; was two lines) top right on Home opens the **Menu**: your photo, name and "View profile"; four quick actions (Book, Join a game, Check in, Invite); grouped rows (Your teams · Favourite arenas · Payments | Dark mode switch · Notifications · Help | List your arena). Close button in the same corner. Profile is shown by your avatar, never an icon.

## Icons (owner, 18 Dec 20:40: "use the icon rules in the brand document")
- Brand rules (docs/15 §5): 24 grid inside 2 to 22, stroke 1.75 round, radius 2 on rectangles, dots r ≥ 1.25, sizes 16 / 20 / 24 / 32 only (bigger goes in a tile), one colour from the text beside it.
- **Sports are courts seen from above**, told apart by their lines: pitch (boxes), basketball (arcs), tennis (sidelines), volleyball (attack lines), padel (walls open at the net), track (ovals), pool (lane ropes). Never a ball or a player.
- The brand's amenities (floodlights, showers, parking, tuck shop, seating, CCTV, step-free access, verified, location) plus changing rooms and water; the ten navigation icons; utility icons drawn the same way.
- One set for web and native: `packages/icons` holds path data; the sheet is at `/kitchen-sink#icons`.

## Components (Phase 2, `packages/ui-web`, shown at `/kitchen-sink`)
- Everything in docs/04 §7 is built with its states, **twice: `packages/ui-web` and `packages/ui-native`** (same names and props). Web only: KpiTile, DataTable, CommandPalette, ArenaLanes. Mobile Kitchen Sink: the Expo app's start screen (`apps/mobile/src/dev/KitchenSink.tsx`), with a Scenarios sheet.
- Selection is always the quiet `surface.selected` tone; cards and stages step up in tone, no outlines; quiet dividers only inside a group.
- The feed card's status pill sits **top left**, level with the save heart (web and native match).
- The ticket's one action (Check in, Dispute) is a full-width button under the code, in reach of the thumb.
- The feed card is the reference card: photo 4 : 3.4, name + rating, one meta line; only a status that changes the plan gets a pill (live, full, ask, closed).
- The ticket sits on Night with a top status strip (Signal when check-in is open or live); cancelled and no-show dim.
- Time-aware parts ("Tonight", ticket state, the "now" line) wait for the clock after hydration and show absolute dates until then.
- The Kitchen Sink page sits on sunken black, each specimen on canvas, so components are judged on their real ground.

## Screens (tile C, the reference for Phase 2)
- **Home**: lockup + menu button · "GAME ON NEAR YOU" (24) · your next game (one row, tone container) · a feed of arenas, **one per row at full width** like a photo feed: photo 24-radius, the live one carries the only pill, then name (20) and one quiet meta line (area · distance · **₦12,500**/hr).
- **Explore**: Night map with curved streets, pins per sport, search, filter chips, a glass peek card.
- **Book**: arena name, date strip, one lane of hour chips (56 wide, 8 apart), the pitch photo, the total (24) above a glass pay bar with the hold timer and the Signal Pay button.
- **Menu**: as above.

## The app, built screen by screen (from 19 Dec, "lets build the aui, for the 2 user groups")
- **Walkthrough (P00 splash, P01, Phase 3; built 19 Dec, commit 6d93f36):** one map on the Night ground carries all four scenes, so nothing cuts. Find: streets draw, pins light. Book: the peek card becomes one arena's lane, 7 pm picked, the price rolls to ₦12,500, the refund line shows. Play: the ticket, a 200 m check-in radar closing, hold to check in. Share: the result card, 7-5, shared with the team. Welcome: the brand line in three lines, the last in live green, a live ticker, one green Continue with phone. Glass only on the progress pill and the bottom panel. Times on tickets use the ticket style ("7 pm"), never the capitals display style.
- **Arena lists (owner, 19 Dec 07:57: "use endless scroll istead of each arena card sliding on eachother" · "a visible container ... very very subtyly"):** Home and Explore's list are one plain endless list each. No staggered entrance (that animation was what stacked the cards on top of each other on web); the next 8 arenas load as you near the end, with one card skeleton while they come, and a quiet "More arenas didn't load · Try again" if they fail. The map still asks for every pin at once. Each arena card sits in a very quiet container one tone up from the canvas (`surface.base` on black, radius 24, 8 inset, the photo on radius 16 inside it), 24 between cards. Same in the web component (`ui-web`). Code: `apps/mobile/src/lib/arenas.ts` (`useArenaFeed`, `useLiveArenas`), `features/shared/FeedFooter.tsx`.
- **Entrances that keep their place:** `Rise` (ui-native) fades a view in and lifts it a few points without taking it out of the layout. Use it instead of Reanimated's `entering={FadeInDown…withInitialValues(…)}`, which can leave the view floating on web so what follows slides underneath (the booking ticket and the feed cards, 19 Dec).

## Home's gallery: posters and months (19 Dec 2026, 08:40 to 09:00)
- **Order:** greeting · folded card (or the open accordion) · Live now · Made for you · Near Yaba (endless) · Month by month · Top rated near you · Tournaments near you. The two poster shelves never sit next to each other.
- **Folded card:** status line ("Tonight"), the time at 24 (`scoreM`) with "Until 8 pm" beside it, venue · area under it, the photo in the Arch (88 wide) with its status symbol.
- **Made for you** (`features/home/posters.tsx`, `madeForYou()`): 2:3 cards at 76 % of the shelf width. The frame is the lockup top left (a pill beside it when the poster has one), the picture in the middle (fitted to the space), the headline at 24 in capitals at the foot. No support line on screen; it stays in the accessible label. Grounds: Chalk, Night, Black, taking turns. Containers: the pin's head (the photo clipped to `HEAD_PATH`, the dot cut clear), the circle (dot on the rim), the arch, the rounded rectangle; pills Chalk on photos, Black on Chalk. Photos are the posters' own people, cut from the owner's files (`public/posters/`), and the night set in `public/tiles/`, one per card.
- **Month by month** (`features/home/months.tsx`): 4:5 cards, the lockup and the year, one Signal dot per game stacked by week (an empty ring for a week without a game), the count at 40 with "games", the month at 24 in capitals. Light and dark take turns.

## Walkthrough on Black, and the poster note (19 Dec 2026, 09:15 to 09:25)

- The walkthrough's stage is Black like the rest of the app (owner: "they should all be black (dark mode)"). Streets draw on in `line.default`, quiet (owner, 09:25: "tone down the dolor of the lines"); the hour card, the ticket and the result card sit on `surface.raised`; text on the ticket is primary and secondary. Pins, the Signal dots and the glass panel are unchanged.
- Posters can carry one grey note above the headline (caption, the ground's muted grey: inverseMuted on Chalk, onPanelMuted on Night, secondary on Black). KICK-OFF uses it for the area; its pill says Booked or Live alone.

## Become a merchant on Signal (19 Dec 2026, about 09:40)

- The hero is Signal (owner: "add background visuals to this, and use the bright green"), the one place Signal is a large ground. Type is Black (headline 24 ExtraBold, body at 80 %); the pin is the one-colour Black mark (the mono dot now follows the pin colour on phones, as on the web). Art: a pitch in Black lines at 14 %, three pin heads at 16 %, top right, never behind words. The status bar goes dark over it.

## The phone on a wide browser (19 Dec 2026, 09:54 to 09:56)
- Sheets open inside the 390 phone frame, not across the page; only the phone dims and a click outside it closes the sheet (`PhoneFrame` context in ui-native `chrome.tsx`, provided by `PhoneOnWide`).
- Money that rolls stays on one line: each character animates its own value (`numbers.tsx`).
- The Menu leads with Tournaments, then Your teams, Favourite arenas, Payments.

## Every button answers (19 Dec 2026, from 10:01)
- No empty handlers. A row without its own screen yet opens a sheet with real content (`features/account/sheets.tsx`: personal info, payment history, your reviews, help, terms; the arena page reuses its review list).
- Back and Close use `useGoBack` (`features/shared/actions.tsx`): back when there is history, otherwise a sensible screen.
- Share uses `shareText`: the phone's share sheet, or the clipboard and a "Link copied" note on desktop browsers (`NoteHost`, low on the screen, inside the phone frame).
- `Press` sends its accessibility state as aria attributes, so switches, chips and tabs read correctly on the web.

## Preferences, the last sign-up step (19 Dec 2026, about 13:38)
- P05 "WHAT DO YOU PLAY", step 4 of 4 after Location: sport chips with court icons · a segmented control for how you play · time chips. Groups 24 apart, rising in one beat apart. The headline stays put and the choices scroll.
- No preselection: the segmented control hides its thumb until a choice is made. Done (Signal) stays off until something is picked; "Skip for now" is the ghost button.
- Edit mode (`/preferences?edit=1`) is "YOUR GAME" with Save, no progress bar and no lede. Profile and the Menu show it as a row with a two-item summary ("5-a-side · Evenings").
- Rows keep their label on one line; a long value shortens with an ellipsis.

## Merchant Today, calmer (19 Dec 2026, about 14:12)
- Order: the Dugout header (taken today · bookings · live now) → Needs you → Right now → Next up → "See the full day". Only Needs you has buttons; everything else is a row that opens the booking.
- Right now is one card, one row per pitch: the name, who is on and till when, a status (Live; Late in amber with the alert sign; Free till 7 pm; Closed until…). Late is the only warning tone on the screen.
- Needs you lines are short and dotted: "Tunde is 20 min late · Pitch B" with Release and They're here; "₦11,000 to collect · Ada · Pitch C" with Mark as paid. Each action changes the day at once, with a toast and Undo.
- The lanes (DayLanes) are unchanged, folded away by default. `useMerchantNow` is pinned to the showcase evening (`?at=HH:MM` overrides) until the API sends real days.

## Log in (19 Dec 2026, about 14:30)
- "WELCOME BACK", the lede "The number you signed up with. We'll text you a code.", the phone field, Send code; under it "New to ARENA? Create an account". No step bar (two steps, not four). Sign up carries the mirror line "Already have an account? Log in". Both are `SignUp` with `mode`.
- After the code a returning player goes straight back (`returnTo` or Home); no location or preferences steps. Any six digits sign in on the demo.

## Room for the host's badge (19 Dec 2026, about 14:42)
- Netlify's free plan pins a 202 × 64 "Powered by Netlify" frame bottom-right on phones. `BadgeRoom` in the root layout measures it and adds its height to the bottom safe-area inset on phone-width browsers; every bottom-anchored piece (tab bars, Screen padding, sheets, toasts, bottom bars) already reads that inset, so they all rise by 64. Nothing is hidden; on a paid plan the frame is gone and so is the room.
- Found on the way: the Menu's body used a raw `entering` animation, which on the web left it absolutely positioned (the quirk `rise.tsx` documents), so the Menu's scroll height ignored it. It uses `Rise` now.

## Tournament stats (19 Dec 14:55 request, built 22 Dec 2026)
- One screen, `/tournaments/[id]/stats`: the word "Stats" over the tournament name, then a segmented control Table · Players · Teams. Each segment is one list, full width, dividers only between rows, numbers in tabular figures. No cards inside cards.
- **Table** is the same `StandingsTable` as the detail page, now tappable (a row opens the team's sheet). Your team's row steps up in tone instead of getting an outline.
- **Players** has chips for the metric: Goals (Points for basketball and volleyball), Assists, Clean sheets (football only), Player of the match. Rank · name with the team under it · the number. Ties share a rank. The signed-in player reads "Tobi Adeyemi · You".
- **Teams** reads position · name · "4 won · 1 drawn · 2 lost" · five form dots (win = Signal dot, draw = grey dot, loss = ring; the row carries a spoken label, so colour never stands alone). Your team's second line starts "Your team ·" so the name never truncates.
- **Team sheet** (bottom sheet, inside the phone frame on the web): "Captain · Tobi", Standings "3rd · 13 pts", Played "7 · 4 won · 1 drawn · 2 lost", Goals "17 scored · 11 conceded" (Sets for padel and tennis), Form, then the squad with one short line each ("5 goals · 4 assists"; keepers "3 clean sheets").
- **Where it surfaces:** the tournament detail gets Top scorers (three rows, "9 goals") and "All stats"; Your tournaments gets a Stats tab (standings line, played, goals or sets, form, "Your numbers", an All stats button); Profile gets a Tournaments row ("2 played · 4 goals", or the wins when there are any) that opens Your tournaments.
- **Edges:** padel and tennis are pairs, so no player metrics; the screen shows Teams only. A knockout with no standings skips Table. Before the first game: a pitch outline and "Stats appear once the games start". Team records are derived from finished matches when a tournament has no authored standings (`features/tournaments/stats.ts`).
- **Menu (22 Dec 11:19):** Tournaments is the trophy icon, second in the quick row after Book; the Tournaments list row and the "Join a game" icon are gone, so the row stays at four.
- Still open: real numbers from the API, basketball points per player, and a season view across tournaments.

## The web splash (22 Dec 2026, about 11:55)
- A first visit on a phone used to be a blank page for about 21 s on a slow connection (Fast 3G, 4x CPU, iPhone profile). The HTML shell now paints the Live Pin (primary version: Chalk pin, Signal dot, on Black) from the first byte, at about 0.7 s. The dot pulses 1 → 1.3 over 800 ms every 2 s on the one easing; nothing moves under reduced motion. The root layout fades it out in 250 ms (opacity only) once Sora has loaded and the app has drawn, then removes it.
- Every value comes from tokens.json at build time (`scripts/app-splash.html`, filled by `scripts/build-app-site.mjs`). The pin is drawn from the same 48-unit construction as `@arena/brand`.
- Also in the shell: the three Sora files and the first screen's route chunks preload beside the bundles (the walkthrough, Home or merchant Today, chosen from the saved app state), and zod's 60 locales are cut from the web bundle. Home's header lands at 19.6 s on that profile instead of 23.3 s; the rest is vendor code (Reanimated, gesture handler, Expo Router, RN-web) parsing on a slow CPU. Hashed files are cached for a year.

## Merchant Today, the stats (22 Dec 2026, 12:02 to 12:32)
- The stats sit on the black page under the green header row. One lead card (`HeroStat`, surface base, radius 24, padding 20): a caption and the date, the day's takings at scoreL 40 with a rolling number, then the hours strip (one cell per open hour, 8 high, pill ends; Pitch where booked, scaled by how much of the hour is booked; ink 700 where free; a 12 px Signal dot on the hour now), then the bookings note and the Live symbol.
- Behind it, `PitchPattern`: a centre circle and halfway line in `line.divider`, 1.5 stroke, half off the right edge. Nothing else: the stripes and full pitch were too loud (owner, 12:26).
- "More stats" (a text button with a turning chevron, 44 high) opens a 2×2 of `KpiTile`s: To collect · Hours booked · This week · Pending payout. Labels are two or three words. The open state is kept in `arena.merchant.stats.v1`.
- A `Divider` separates the stats from Needs you. Each Needs you item is an `ActionCard` (title, one short line, buttons) inside a `SwipeRow`.

## Tournament cards and "Your tournaments" (22 Dec 2026)
- `TournamentCard`: a 40 px sport tile, then the title (titleM, two lines at most) with one `StatusBadge` pill under it; the arena's photo edge to edge at 16:9; then dates, fee, the spots meter and its caption.
- `StatusBadge` gained a `pill` size (the symbol and label in a pill on raised).
- "Your tournaments" is an accordion. Folded, a `StackedCard` (raised, two tucked edges below) carries the count, one status line, one big figure (scoreM) with a short aside, the team, and form dots once there are three results. Opened, `StackHeader` ("Your tournaments" and a Show less pill) and one row per tournament: sport tile, name, a mark and a two-line caption, chevron. Finished tournaments show a trophy mark, never the red Closed symbol.

## The hub (22 Dec 2026, 11:52 request)
- Black canvas. Behind the title, the kick-off: a centre circle, its spot and the halfway line in `line.divider` (court lines are the brand's only illustration). The Live Pin lockup, then "PICK YOUR SIDE" at display 56 (40 under 900 px), then one line in secondary.
- Three equal cards (equal on purpose: a chooser between peers), radius 24 on surface base. Each shows its own screen as the device it runs on: a phone standing in the middle of a raised stage, or a browser window leaning off the right edge. Then "Phone app" or "Web dashboard" (label, secondary), the audience (title 24) with the open-in-new-tab arrow, one line in secondary, and a 4 px foot: a third Signal on Pitch, after the owner's example.
- Motion: the title and cards rise in once on load (staggered 80 ms). On hover the card lifts 4 px, the screen rises 8 px, the arrow nudges, and the Signal runs the whole foot. All transform; none with reduced motion.
- 12:46 and 12:48, owner: "add 2 more cards for website and coming soon page .. and one empty card to balance the layout" · "stick with the size of the current cards". A second row of three at the same size: Website ("The public site", /website/), Coming soon (/coming-soon/), and an empty card that carries only a pitch drawn in court lines, nothing to read or press (hidden in one column). The line under the title is now "Each opens in a new tab."
- The screens are real captures of the prototypes (`apps/web/public/hub/`), taken 22 Dec 12:41; retake them when a first screen changes a lot.

## Add arena on the web, in steps (22 Dec 2026, 12:22 request, built 13:06)
- A steps rail on the left (a sticky card): a circle marker per step joined by a thin line, the step's name and one short line. The current step: a Signal marker and a Chalk name on a lighter tone; done steps show a check; a step that breaks later shows an alert and "1 thing to fix". Steps not reached can't be clicked. The draft state sits at the rail's foot.
- One panel on the right: the step's title, its fields under quiet group headings, then Back · Save draft (quiet) · Continue (the one Signal button; Submit for review on the last step).
- Under 900 px the rail becomes "Step 2 of 6 · Where it is" over a thin progress bar. "How players see it" (the live card) sits under the rail on tall windows and in full on Review.
- Six steps: The basics · Where it is · Photos · Hours and price · Rules and policy · Review and submit. Editing an arena uses the same steps, can jump anywhere, and saves with Save changes.

## Motion
- One easing `cubic-bezier(0.22, 1, 0.36, 1)`, 150 / 250 / 400 ms, no bounce. Press feedback: scale 0.97 on pointer-down.
- **Logo reveal** (ed. 2 p 59): pin fades up 0-250 ms, wordmark slides in 500-750 ms, the dot lights at 1000 ms. Reduced motion: the logo whole, dot lit and still.
- **Drag** (sheets, map card, swiping days): critically damped springs that carry the release velocity.

## Photography
- Warm, real, night games with African players (Unsplash stand-ins, credited in `apps/web/public/tiles/PHOTOS.md`) until real Lagos venue photos arrive.

## Floodlight, the design-system site (owner, 18 Dec 21:55 · 19 Dec 00:35, 00:45, 00:55, 01:05)
- **Name:** Floodlight (studio's pick, 19 Dec; the owner may rename). Live at https://arena-design-system.netlify.app, public link, not indexed (`X-Robots-Tag: noindex`).
- **An app shell, not a document:** fixed side menu (Overview · Foundations · Web components · Phone components · Brand), a fixed app bar per page with the title and its sub-category tabs, one scrolling pane. Switching is instant; the choice lives in the URL hash. On a phone the side menu is a drawer behind the four-dot menu button; the tabs scroll sideways.
- **Pages:** Overview (start here, try every state, rules, in the code) · Foundations (read from the tokens: colour, type, spacing, radius and dividers, motion, logo) · Web components (the twelve Kitchen Sink groups, one at a time, with Scenarios) · Phone components (the Expo web build in a phone frame; the tabs switch the phone) · Brand (the owner's final brand book, as published; see below).
- **Brand (owner, 19 Dec 02:10: "brand identity module design, use this", with the link to the artifact "ARENA brand identity"):** the book itself, 69 pages plus the video gallery, served from `apps/web/public/brand-book/` and shown edge to edge in the pane. The app bar's tabs are its chapters (Start · Logo · Colour and type · System · In use · Motion and voice · Videos · Files): a tab scrolls the book there, scrolling the book lights the chapter, `#logo`-style links open on a chapter. `?embed` hides the book's own header and contents list. Our copy differs from the artifact in two ways (README in the folder): the host's page wrapper is removed, and narrow screens get a fix so pages reach both edges. The earlier web-UI version of docs/15 (Brand.tsx) is gone.
- **Build and deploy:** `node scripts/build-design-site.mjs` (Next static export + Expo web export under /phone) then `node scripts/deploy-netlify.mjs` (file-digest API; the token is read from the earn-or-die .env at run time, never stored here). Old `/kitchen-sink/` links redirect to `/design-system/web/`.

## Explainer videos (owner, 18 Dec 21:58; watched 19 Dec)
- Six films, 15-27 s, vertical. Notes, contact sheets and transcripts in `references/videos/`.
- Carry over: two ways to book (a spot in a game · the whole court split 10 ways), the Find · Book · Play · Share storyboard, a push notification opening every story, the component list (notification card, spots meter, avatar stack, split-pay row, live score card, result share card, games-near-you tile, players-in rows, week strip, Verified Arena badge, owner's Tonight list), the copy lines.
- Does not carry over: chalk, mint and Signal backgrounds. The app stays dark.


## The merchant web dashboard, batch 5a (22 Dec 2026)
- **The Dugout on a laptop:** 248 px dark-green sidebar (Live Pin lockup in chalk, three nav groups, 3 px Signal bar on the active item), icons only at 1024 and below; top bar with the arena switcher, ⌘K palette and the owner's menu. Dark only. Live at the dashboard Netlify site once the lead deploys `apps/web/out-dashboard`.
- **Six screens** (Overview, Arenas, Availability, Policies, Bookings, Payouts) read through `apps/web/features/merchant/data.ts`; W03, W04, W08–W16 open "Coming in the next batch" until 5b lands. Shots in `studio/shots/phase8/`, critique in `studio/critiques/batch5a-merchant-web.md`.
- **Rules applied:** surfaces step up in tone, no outlines; KPI numerals 24 px; one Signal button per screen; glass only on the palette, popover menus and the unsaved-changes bar; status is a symbol and a word; booking sources are block patterns (plain · dashed bar · solid bar · hatched), never colour alone; blocks sit above the now line so a name is never struck through.
- **Open:** buffer hatching on the week grid (left out on purpose, the buffer runs between bookings), a notifications bell (waits for W11), half-hour drags and resize handles on the scheduler.

## Empty states, every screen (22 Dec 2026; team meeting action item, 20 Dec: "add more empty-state designs to the design system")
- **One pattern:** a drawing in court lines (quiet `line.strong`, icon stroke), the reason (sentence case, about six words, no full stop), at most one short line, at most one way forward. Signal only when it is the screen's one main action.
- **Five drawings** in `@arena/icons` (`EMPTY_ART`), shared by web and phone through `EmptyState`'s `art` prop (default `pitch`): pitch (games, posts, reviews, money) · court (free hours, today, caught up) · pin (arenas, saved, not found) · map (no match, no arenas here) · bracket (tournaments, teams, fixtures). Never a character, a ball or a fill.
- Inside a section of a full page (arena reviews, Profile teams) the empty is one quiet line, not a drawing.
- Floodlight: phone kit "Empty states" (Players · Arena owners) and a web "Empty states" group. Inventory and open gaps: `studio/critiques/empty-states-2026-12-22.md`.

## Sponsored places (20 Dec meeting action item, built 22 Dec 2026)
- Paid listings move, unpaid stay still photos. One template, cloned per business by props alone: photo (or a clip later), name, one offer line, one action (`SponsoredCard`, `packages/ui-native/src/sponsored.tsx`; spec `docs/screens/sponsored.md`).
- The card takes the size of the card beside it: `card` = ArenaCard (Explore's list, third place), `square` = SquareArenaCard (Home's "Near you" shelf, second place), `social` = 4:5 with the lockup and one inverse pill. Never first, one per list, gone on a search or when filters rule it out.
- The loop (`motion.sponsored`, 7 s, starts and ends on the poster): hold, the lines and offer clear, the photo pushes in 1 → 1.05, the kick-off (centre circle and halfway line, Chalk 24 %) draws on top to bottom, the offer rises in, the photo settles back. Three loops in view, then the poster; off screen it stops. Still with reduce motion, save-data or 2G, weak phones.
- The label: "Sponsored" first on the line under the name ("Sponsored · Yaba · 2.8 km"), label 600 in secondary grey. Never a badge, never green, never animated.

## The calendar fold on merchant Today (22 Dec 2026, 13:14 request, built 13:25)
- **Order:** stats · divider · Needs you · **Calendar** · Right now · Next up.
- **`Fold` (ui-native):** a surface.base card whose head is a single press.
  - The head holds the title (bodyStrong), one caption line under it, and a chevron that turns 180° on transform (250 ms, the one easing, reduced motion respected).
  - Folded, the preview sits inside the press, so the whole card opens it. Opened, the body replaces the preview.
  - The parent's LinearTransition carries the height, and the preview and body cross-fade.
- **`DayRibbon` (ui-native, lanes.tsx):** one 10 pt track per pitch (sunken), running from 6 am to 11 pm.
  - Bookings are Mint bars. A held hour is a 4 pt bar in line.strong.
  - The hours already gone are dimmed, and a 2 pt Signal mark shows now.
  - The axis reads 6 am · 12 pm · 6 pm · 11 pm in tertiary caption.
  - Pitch names appear above each track only when there is more than one pitch.
  - It isn't interactive. Status lives in the lanes, with symbol and word.
- **Kit:** Owner section, "Calendar · folded to a strip per pitch, opens to the lanes".

## The welcome's two ways in (22 Dec 2026, from the 20 Dec meeting)
- "Sign up" (go, the one main button) → /sign-up.
- "Continue as a guest" (ghost) → Home.
- "I have an account" is gone from the welcome. Log in is linked from Sign up.

## Mini tournaments, P28 and P29 (22 Dec 2026, owner 12:56; Expand from the 22 Dec meeting)
- **Entry:** "Start one", a small secondary button beside the TOURNAMENTS headline.
- **P28 Start one:** four steps, one per screen. Progress bars and "Step n of 4", then a capitals headline.
  - Who's playing: Workplace · Friends · School · College · Other, the name, and an optional group name.
  - Pick the game: sport chips, League or Knockout, and a Teams tile with a stepper (3 to 16). Under it, the format line and the shape, e.g. "Lose and you're out · 5 games · 2 byes in round one".
  - Where and when: arena rows with photos, or Decide later. Then day chips, kick-off chips and "Every Friday · 6 pm".
  - Who can join: Invite only (default) or Open to players nearby, and Free or Per team.
  - Created: INVITE YOUR PEOPLE, the invite link card (Copy link, Share on WhatsApp), a summary group, and "Add teams".
- **P29 Run it (the organiser's view of their tournament):** a status mark and the name, with "You run this · Workplace · Brightwave" under it.
  - While open: the invite card and the teams group (tap to rename; "Add a team"). With no teams yet, it shows an empty state with the bracket art. "Start tournament" asks first, and needs 3 teams.
  - Once it's on: Next up (this round's games, each with "Add score"), then Table or Bracket · Fixtures · Results.
  - The score sheet has two big steppers. A level knockout asks who goes through.
  - Then the details, with End and Cancel as red rows. Each asks first in a sheet; the second button there is "Keep it" (or "Not yet" for Start).
- **Expand:** a ghost "Expand" above every bracket and results list (arena detail, Your tournaments, P29). It opens a full-height sheet: rounds as columns, both axes scroll, your team's games a step up, and Share beside Close.
- **New parts (kit, Community, "Organise"):** Stepper, ChoiceRow, FixtureRow, InviteLink, BracketSheet. Fields in any sheet now sit on the raised tone.
- **Shots:** `studio/shots/mini-tournaments-2026-12-22/` (01 to 56).

## Push notifications, iOS and Android alike (22 Dec 2026, from the 20 Dec team meeting)
- **The rule:** neither system draws our badge in text, so the **title starts with the status word**, in the app's own pill words ("Booked · Fri, 6 pm", "Available at 10 am", "Check-in is open", "Late · 15 min"), about 20 characters so Android doesn't cut it beside a picture. The **status symbol rides on the push picture**: the arena photo, square, the badge at the top right where the live dot sits on the pin, on a ring of Black. iOS shows it as the attachment thumbnail, Android as the large icon; both put it at the end, so the four parts (icon, title, line, picture) sit in the same places.
- **Android icon:** the Live Pin as a white silhouette (`apps/mobile/assets/notification/`, built by `packages/brand/scripts/build-notification-icon.mjs`), accent Signal. Android 12+ fills the circle with Signal and cuts the pin out in the card's colour (AOSP source). **The launcher picks the dot colour; we can only turn dots off per channel** (Near you has them off).
- Results carry no symbol (a result isn't a status); owners' Late uses the amber alert, as Today does. Times keep a no-break space ("7 pm").
- Copy in `en.push`; kit section `apps/mobile/src/dev/kit/Notifications.tsx`; research and the Expo config in `docs/research/notifications.md`; exports for the team in `studio/exports/notifications-2026-12-22/`.

## The bracket tree (22 Dec 2026, 13:41 to 14:00, after the owner's two posters)
- **Shape:** rounds left to right; an elbow (line.strong, 1.5) joins each pair of games to the game their winners meet in; each round's name (label, secondary) sits right above its column's first game, so the names step down like the posters; under the final, the trophy (the Tournaments icon), "Champions" and the winner, or "To be decided".
- **Expanded sheet:** fitted to the width (24 from each edge, like the title): up to three rounds side by side, about 106 pt a column at 390; names wrap to two lines, all cards one height so the elbows meet true; the first round's games 24 apart. Sixteen teams and up: sections of three rounds stacked, the last rounds centred under them. Nothing scrolls sideways.
- **Card:** 12 radius, raised on the sheet (base on the page); two rows, name left, score right (tabular); the winner semibold, the loser secondary, your team's games a step up (surface.selected); games waiting on others ("Winner SF1") tertiary. **Live** is a notch cut in the card's top edge in the ground's tone: the pulsing symbol and "Live", clear of the names.
- **On the page (inline):** the same tree at 168 a column, names on one line, a row that swipes; it fits the width outright when two rounds do. Expand opens the sheet.
- **League, expanded:** every matchday top to bottom, one line a game (home right-aligned · score · away), 32 pt rows, so a six-team league's five matchdays fit one screen.
- Tried and dropped: the faint pitch (halfway line and centre circle) behind the tree; its arcs crossed the elbows and read as stray lines.
- Code: `packages/ui-native/src/bracket.tsx` (BracketTree, ResultsList), used by `Bracket` and `BracketSheet` in community.tsx; kit `apps/mobile/src/dev/kit/Bracket.tsx` (8 teams with a champion, 16 in sections, a league). Shots: `studio/shots/bracket-2026-12-22/`.

## The folded calendar, second layout (22 Dec 2026, 13:39: "use a better layout for the clapsed state of the calender acordion")
- **Was:** each pitch's name over a thin 10 pt strip, the hour ticks in a row far below, a now mark per strip. It wasted height and the strips floated away from their names and times.
- **Now:** a small timeline, as in Apple Calendar's day view. One row per arena: the name inline at the left (64 pt, caption, secondary), a 20 pt track (sunken, 8 radius) across the open hours; Mint blocks per booking with a hairline between back-to-back games, a 4 pt bar for a held hour; faint lines at noon and 6 pm, labelled above the tracks; the hours gone dimmed; one Signal now line with an 8 pt dot at its head, down through every track and never through the names. One arena: the track alone, full width.
- Code: `DayRibbon` in `packages/ui-native/src/lanes.tsx` (the Fold's preview on merchant Today; the kit's calendar shows it). Shots: `studio/shots/calendar-fold-2026-12-22/`.

## Players' progress: score, week, trophies (22 Dec 2026, owner 13:58; the awards reference about 14:13; Past games 14:31)
- **Asked:** "Add intresting Gamification to the general users interface, badges, accolades, payer score (like snap score) etc... like used in video games, soccer games, apple apps like health app, snapchat etc". Built calm: no confetti, no slot machine, no gold.
- **Player score:** one number that only goes up, as Snapchat's: a game 100, on time 20, a new arena 50, a team game 30, a review 20, badges 100 · 250 · 500 by tier, accolades on top. A chip with the rising mark beside the name on Profile and in the Menu; its sheet lists what earns points. **Level** comes from the score (level n starts at 60·(n−1)²) with a tier name: Rookie 1 · Regular 5 · First team 10 · Star player 20 · Legend 30. One bar: "Level 10 · First team", "1,090 to level 11".
- **This week:** three rings as in Apple Fitness (Games · Hours · Friends in Signal, Chalk and Mint), a key with "1 of 2" values and a tick once closed, then the streak in weeks with eight dots. A new player sees the rings at zero and "Play this week to start a streak" across the row, with no empty dots.
- **Trophy cabinet** (`/trophies`), laid out after the reference: the monthly challenge on top (one card, one bar), accolades (MVP · top scorer · clean sheets · champions, with counts), then a section title per family (Games · Habits · Explore · Squad · Tournaments), three medals across in a raised panel, the name under each in at most two lines. Locked ones say how far ("23 of 25"); a fresh one says "New" until its sheet is opened.
- **Trophy shelf:** the three latest earned, filled from the locked ones, with See all to the cabinet. On Profile under the week card, and in Past games once a badge is earned.
- **Past games** (Bookings → Past, 14:31: "these stats should also be part of the history module"): the week card, the shelf 24 below it, then "Past games" over the list 32 below that. Nothing sticks; it all scrolls away. Loading shows the progress skeleton above the rows. A new player gets the week at zero above the empty state, and no shelf. Offline keeps cached values without a second banner (with nothing cached, the list's offline state as before).
- **Badge sheet:** the medal large, the name, how to earn it, the date or the progress bar, points; Share when earned, the action that earns it when locked.
- **Unlock moment:** once per badge, on Profile or the cabinet. Court lines draw on, the award turns in once (rotateY over 400 ms, the one easing), then the words and two buttons. Nothing is laid over the render. Reduce motion: one fade.
- **Medals:** solid 3D renders from the awards work (decisions, 14:13 to 14:35), served by `medalArt(id, earned, "cell" | "stack" | "hero")` in `apps/mobile/src/features/game/medal-art.ts` (88, 56 and 176 pt). All 23 are in (15:23). `Medal` takes `image` and shows the render as it is, with no arc and no dot of ours on it (the Live Pin brings its own lit dot), so a fresh badge says "New" with a Signal dot under its name. The flat drawing in Night, Chalk or Signal is only the fallback; it still marks the month's challenge, which has no render yet.
- **Home:** at most one small nudge card ("2 games to your next badge"), never the shelf.
- **Player card:** the owner rejected the first one at 14:33 ("this player card layout is too ugly and boring"); a separate design replaces it. Profile's row into it stays.
- **Never:** confetti, gold, purple, glow, a slot-machine reveal, points that go down, more than one nudge on Home.
- Code: `packages/ui-native/src/game.tsx` (Medal, MedalPanel, BadgeCell, Rings, RingKey, StreakDots, LevelBar, ScoreChip, ChallengeCard, AccoladeRow, NudgeCard, UnlockMoment), `apps/mobile/src/features/game/` (data, parts, sheets, Trophies), fixtures `packages/mocks/src/fixtures.game.ts`, copy `en.progress`, kit `apps/mobile/src/dev/kit/Game.tsx`. Shots: `studio/shots/gamification-2026-12-22/`.

## The awards in 3D (22 Dec 2026, 14:13 to 15:14; rendered by 15:27)
- **What they are:** 23 rendered awards (19 badges, 4 accolades), each earned and locked, at three sizes. Every award is four parts and nothing else: the category's shape, its brand colour on the face, a raised band whose step shows the tier, and one icon (or a count milestone's number) in the middle. The finish is ARENA's own, a floodlit matte cast: no chrome, no gloss.
- **Shape and colour per category:** games hexagon in Pitch · habits capsule in Mint · explore the Live Pin with its dot in Chalk · squad shield in Night · tournaments disc in Signal · accolades rounded square in Stone. The icon is Chalk on Pitch, Night and Stone, Black on Mint, Chalk and Signal. Black is the ground, never a face.
- **Tiers (night, chalk, signal):** only the band changes, a lighter step of the same family for a higher tier: Pitch green 800 / 600 / 400 · Mint green 500 / 400 / 300 · Chalk ink 400 / 300 / 200 · Night green 700 / 600 / 500 · Signal green 600 / 500 / 300 · Stone ink 600 / 500 / 300. The top tier's chamfer is reeded like a coin's edge. Accolades take the top step.
- **Detail, where the depth lives:** a narrow outer chamfer, the band's flat top, a rounded inner lip, a hairline ring just inside it in the band's colour. The icon is a raised inlay with its own small bevel in a shallow channel, a touch smoother than the face. The face has a fine matte grain on a very gentle dome. Shadows stay light: a few degrees off straight-on, a short soft contact shadow, a thin satin line on the top edges.
- **Composition:** the icon is the focal point, at the optical centre (a touch above the middle), 48% of the face width (62% on the narrow capsule, so it weighs the same). Then the band, the hairline ring, the reeded edge. Count milestones (10 · 25 · 50 · 100 games) carry the number in Sora ExtraBold as the inlay.
- **One surprise per category:** games, the centre circle and the zeros cut right through the slab · habits, the line runs past its own frame (the tick, the clock's hand, the floodlight's beam) · explore, the pin's own dot, lit Signal · squad, one part stands proud and crosses the hairline ring · tournaments, the final line runs off the face and over the rim · accolades, the one satin-polished drawing in the set. Locked, everything is one dim Stone grey.
- **Drawings:** the brand icon rules (24 grid, stroke 1.75, round caps and joins); the medal draws its own versions where it needs detail or a surprise (`MEDAL_GLYPHS` in catalog.mjs). The pitch's corner arcs are left out: at the 1.75 stroke they merge with the rect's radius-2 corners.
- **The month's challenge medal (15:41):** the challenge card's month medal is a games award, because the challenge is "play 8 games before the month ends": the Pitch hexagon with the month's three letters cut in like the counts (Sora ExtraBold, a raised inlay), the chalk band, nothing cut through. All twelve months share one letter size (the widest word sets it) and one cap line. Cell size only, as the card shows it at 72 pt: `month_jan` to `month_dec`, 48 files, 418 KB. `monthArt("2026-12", done)` in medal-art.ts returns the card's image. It replaces the flat "DEC" disc the gamification agent flagged. Shots: `month-medals.png`, `month-medals-beside-50.png`.
- **Files:** `apps/mobile/assets/medals/<id>-<hero|cell|stack>-<earned|locked>@2x.png` and `@3x.png`, square and transparent, the award 84% of the height with its shadow below. Hero 176 pt (352 / 528 px) · cell 88 pt (176 / 264 px) · stack 56 pt (112 / 168 px). 276 files, about 4.1 MB; the largest @3x cell 22.6 KB. `medalArt(id, earned, size)` in `apps/mobile/src/features/game/medal-art.ts` (generated) maps them.
- **Renderer:** `packages/brand/scripts/medals/` (render.mjs drives headless Chrome with WebGL 2; engine.js, designs.js, shapes.js, catalog.mjs). Our own code, no third-party engine: the lighting extends the owner's Reddington hospital engine (a key light with a soft shadow map, baked occlusion). Licences: Sora (SIL OFL 1.1) and ARENA's own icons; Playwright and sharp (both Apache-2.0) were already in the repo. Colours from `tokens/tokens.json` `medal`. Rebuild: `pnpm --filter @arena/brand medals` (about 30 s), then the contact sheet with `node packages/brand/scripts/medals/contact.mjs`.
- **Shots:** `studio/shots/awards-2026-12-22/`: the contact sheet (one row per category, the owner's lines above, a 44 pt strip), beside the reference, and each step's sheets (the two "deep" ones marked rejected).

## Owner sign-up and log-in on the web, no codes (22 Dec 2026, owner 14:10, about 14:21 and 14:54)
- **Asked:** "sign up flows for both users should have different options, phone, gmail, appleid, social link.. and all uses passeword .. no OTP", then "continue, social media (fb, x, IG, Tiktok)", then "for signups, google before apple.. also for the phone input user should be able to switch between the phone or to email within the input". Owners only on the web; players have no web app.
- **One panel, top to bottom:** Continue with Google, then Continue with Apple (Google first since 14:54; full width, 56, raised, the mark 20 at the left, the words centred); one centred row of four round buttons, Facebook · X · Instagram · TikTok (56 circles, raised, the mark 24 in chalk, 16 apart, a group named "Social accounts"); a quiet "or" between hairlines; one phone or email field and the password; the one main button at the panel's foot. The column is 440 wide. Log in has the same order.
- **Phone or email, one field** (`PhoneOrEmailField`, 14:54): a Phone · Email switch inside the field's right edge, each side 44 tall with a 32 pill, 14/600, the active side on the selected tone, no outline. It is a radiogroup named by the field's label: Tab lands on the active side, the arrows move between them, a click puts the cursor back in the field. Switching swaps the label (Phone number ↔ Email), the keyboard and autofill (tel-national ↔ email), the +234 and the check, and each side keeps what was typed; an @ or a letter typed as a number moves to email by itself (a screen reader hears "Email"). The field is its own size container: at 340 or narrower (a 390 screen) the +234 steps aside and the switch tightens so "803 123 4567" stays whole; 0803… and 803… both work. Errors: "Use a mobile number, like 803 123 4567" / "That doesn't look like an email."
- **Passwords:** sign up says "Create a password" with its rule under the field, a ring until it's met and a tick after (the symbol carries it, and a screen reader hears "met"); the eye is a 44 button with one name ("Show password") that says pressed while the password shows. Log in says "Password" with "Forgot password?" under it. Reset is a link, never a code: texted for a number (Text me a link, "We've texted a link to 0803 ••• 4567"), emailed for an email ("We'll email you a link to set a new one.", Email me a link, "We've emailed a link to s•••@legendscourt.ng"), then the link's page, Set a new password, the dashboard.
- **Companies:** a click turns that button to Connecting… with a spinner (a social circle swaps its mark for the spinner) and every other way in waits, the main button included. A new owner goes on to Business, a returning one to the dashboard. Cancelled is one quiet line above the buttons, not an error.
- **Errors:** said on submit, tied to the field, the cursor moved to it. The number or email already has an account: the field's own error says so ("… Log in instead.") and a secondary Log in button sits under it on the panel (a first try put it in a raised box, where the button lost its shape) and carries the number or email over with the cursor in the password. Wrong password points at Forgot password? ("That password doesn't match this number." / "… this email.").
- **Business** gains "Phone number players can call", filled from a phone sign-up, empty after a company; an email sign-up fills the business email.
- **Settings → Sign-in:** the phone or email they log in with, with Change phone or email (the same field, then the password), Password with Change password (current, then new with its rule), the devices.
- Code: `packages/ui-web/src/signin.tsx` (ProviderButton, SocialButton, SocialRow, ProviderMark, OrDivider, PhoneOrEmailField; its styles in `forms.module.css`) and PasswordField in `packages/ui-web/src/forms.tsx`; the flow in `apps/web/features/merchant/start/account.tsx`, `Start.tsx` and `data-start.ts` (`signInId` sends `{ phone }` or `{ email }`); Settings in `screens/Settings.tsx` and `data-account.ts`. Floodlight: Web components → Sign-in (`apps/web/app/kitchen-sink/SignIn.tsx`; the field at desk width 440 and phone width 296, then each state) and Owner start's first two figures. Shots: `studio/shots/auth-2026-12-22/web-*.png` (30 to 38 are the email side and the 390 field).

## Ways in on the phone: Google, Apple, the social row, a phone number or email with a password (22 Dec 2026, owner 14:10, about 14:21 and 14:54)
- **Asked:** "sign up flows for both users should have different options, phone, gmail, appleid, social link.. and all uses passeword .. no OTP"; "continue, social media (fb, x, IG, Tiktok)"; "for signups, google before apple.. also for the phone input user should be able to switch between the phone or to email within the input". Players and owners alike, sign up and log in.
- **The chooser** (`/sign-up`, `/log-in`, `?role=owner` for owners): the Live Pin (dot pulsing), the headline and one line on the left edge; open space; then Continue with Google, Continue with Apple (full width, 56, raised, mark 20), the round social row Facebook · X · Instagram · TikTok (56 circles, mark 24 in Chalk, 16 apart, centred, one group "Social accounts"), then the one primary, Continue with phone number (Signal), then the other door and the terms. Fits 390×844 without scrolling; at large text it scrolls and long labels wrap (Button and ProviderButton heights are now minimums).
- **Audit, 22 Dec** (unslop-auditor on 15 shots, fixed the same day): the faint pitch drawing in the middle went (decoration with no information, docs/10); "WELCOME BACK" became "LOG IN TO ARENA" ("Welcome back!" fails docs/10); "WHAT SHOULD WE CALL YOU" (one word left on its own line) became "WHAT'S YOUR NAME"; the owner's second "starts here" became "Create your owner account."; the chooser's quiet line got its symbol (offline, info, alert) and sits on the head's left edge; the reset's sent stage got its own title ("CHECK YOUR MESSAGES" / "CHECK YOUR EMAIL") and a tick; Forgot password? moved to the left edge; a full number is grouped "+234 803 123 4567" instead of "+234 0803…". Left for the team (they touch every screen): links are Signal (`text.link` = live), and the Input's red error ring (docs/04 lists red text + icon); the auditor would make links Chalk 600 and drop the ring.
- **Phone or email, one field** (`PhoneOrEmailField`): a Phone · Email switch inside the field at its trailing edge, each side 44 pt, the active side on the quiet selected tone (fades 250 ms). It swaps label, keyboard, autofill, the +234 and the check; each side keeps its value; a letter or @ on the phone side moves to email by itself. At 1.2× text and up the switch sits above the field. Errors: "Check the number. It should have 11 digits." / "That doesn't look like an email."
- **Passwords** (`PasswordField`, `PasswordRule`): the eye at the right (44 pt, "Show password" / "Hide password"); a new password asks the keychain for a strong one and shows "At least 8 characters" with a hollow ring that becomes a tick (read out "met"); an error replaces the rule.
- **Companies** (`ProviderButton`, `SocialButton`, `ProviderMark`): a tap shows a spinner (still under reduced motion) and "Connecting…", every other way in waits; cancelled is one quiet line. A new player gets their name filled from the account; a new owner goes to M02 Business with the phone empty; returning people go straight back.
- **Reset:** the number or email → Text me a link / Email me a link → Check your messages / Check your email, masked (0803 ••• 4567, t•••@gmail.com) → Set a new password → signed in, back where they were.
- **Owners:** the same chooser with P27's headline; a sign-up number fills "Phone number players can call", a sign-up email fills M02's email. Today has "Add an arena" in the ＋ sheet and, with no arenas, "No arenas yet" with Add arena.
- Code: `packages/ui-native/src/signin.tsx`; Input gained `trailing`, a ref, and calls the caller's onFocus/onBlur beside its own (the focus ring used to stay on); `apps/mobile/src/features/auth/` (SignUp = the chooser, WithPhone, Reset, YourName, finish.ts); `/otp` redirects to the chooser. Kit: `apps/mobile/src/dev/kit/SignIn.tsx` (`SignInKit`). Copy: `en.signIn` (shared), `en.auth` (the phone's screens). Shots: `studio/shots/auth-2026-12-22/phone-*.png`.

## Referrals: the player's invite, the owner's referrals on the phone and the web (22 Dec 2026, owner 14:45)
- **Asked:** "add a referal screen to both interfaces". Rules are studio defaults until the owner confirms them: a friend's first paid game is ₦1,000 off and the player gets ₦1,000 credit when that game is played (it comes off the next booking by itself); an owner who brings another owner gives them a month with no ARENA fee and earns a free month when the new arena's first booking lands. One code per new account. Codes are the first name or the business's first word in capitals plus three digits (TOBI284, LEGENDS284).
- **Player, `/invite`** (Menu quick action "Invite friends" and the progress sheet's invite both open it; signed out goes to the chooser and back): BRING YOUR PEOPLE and one line; the code on a Night panel (Display 40, letter-spaced, shrinks to fit one line; tap copies, "Copied" note); three figures (Invited · Played · Earned, Score 24 over a caption) only once someone has been invited; "Your invites" rows with name, date and status as dot + word (Waiting · Joined, a Signal dot · Played, a tick); "Got a code?" row for someone new (opens a sheet: Code, Apply; errors for empty, unknown and used), then "₦1,000 off your first game" over "Comes off at checkout" with a tick once applied; the terms in a caption. The one primary, Share your invite, sits in the bottom bar.
- **Owner on the phone, `/referrals`** (More → "Refer an owner", its value "30 free days", or "2 owners" before any are earned): the same build in Dugout chrome: BRING ANOTHER ARENA, the code panel, Referred · Arenas live · Free days, "Owners you brought" (name over arena; Signed up · Arena live · First booking), no avatars so names stay whole. Share invite in the footer.
- **Web, `/m/referrals`** (Grow → Referrals): two columns at desk width. Left: the Night panel with the headline, line, the code (sized by container query so it never wraps) and Copy code (secondary) + Share invite (primary); under it "Got a code?" opens an inline Code field with Apply. Right: the figures, then "Owners you brought" as a table with three columns (Owner · Arena in one cell, Status, Since; four columns wrapped names at 1280), then the terms. Under 1024 it is one column; under 600 the table becomes rows (name and arena, then status and date). Empty: "No owners yet" and one line, no second Share button (the panel's is beside it).
- **States:** loading skeleton, empty (player: the pin art, "No invites yet / Your first ₦1,000 is one share away."), error and offline, the sheet's three errors, applied; `new_user`, `empty_everything` and `merchant_new` give the empty fixtures.
- **Audit (unslop-diagnose, 22 Dec):** no tier 1 or 2 tells left. Fixed: status words in the person rows dropped from 600 to regular (two strong words per row competed with the name; the mark carries the state), and the web empty state lost its duplicate Share button. Kept on purpose: the three figures (real numbers, not cards, and they don't lead), " · " in "Owner · Arena" (owner's rule, 18 Dec).
- **Not yet:** the designed share card (owner 14:36, every share carries its design): `shareInvite` and `shareOwnerInvite` send the message and link and are marked `TODO(share)`; native copy needs expo-clipboard (copy uses the web clipboard today).
- Code: fixtures `packages/mocks/src/fixtures.referral.ts`; phone `apps/mobile/src/features/referral/` (data, share, parts, Invite), `apps/mobile/src/features/merchant/Referrals.tsx`, routes `src/app/invite.tsx` and `src/app/(merchant)/referrals.tsx`; web `apps/web/features/merchant/data-referrals.ts`, `screens/Referrals.tsx` + `referrals.module.css`, `app/(merchant)/m/referrals/page.tsx`. Copy `en.referral`. Kits: phone `apps/mobile/src/dev/kit/Referral.tsx` (in the Kitchen Sink as "referral"), web `apps/web/app/kitchen-sink/Referral.tsx` (not yet registered). Endpoints: HANDOFF §3, Referrals. Shots: `studio/shots/referral-2026-12-22/`.
