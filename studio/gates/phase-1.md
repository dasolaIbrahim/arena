# Phase 1 gate · Direction · 18 Dec 2026

**What this phase was for:** three style tiles on one page, the same nine pieces each, so you can pick the look ARENA is built in. Open `/studio/tiles` (all three) or `/studio/tiles?tile=a|b|c` (one at a time) with the dev server running.

## In five lines
1. Three style tiles were built at `/studio/tiles`. You picked **C, Minimal, Apple-calm** (18 Dec, 20:15).
2. C was finished to your later notes: Sora for all UI type, display no bigger than its job, and a calm home feed with one arena per row at full width and no outlines.
3. The stand-in photos are now night 5-a-side games with African players, not European club pitches.
4. Five decisions need you below: the wordmark font, tab labels, Night as a player ground, dark-only Phase 2, and springs for drag.
5. Next is Phase 2, Foundations: C becomes the design system, the components and the mock API.

## What changed during the phase (your notes, all folded in before the tiles were drawn)
| Your words | What it changed |
|---|---|
| "everything about the brand is here" (the final brand book) | `docs/15_brand_final.md` is now the canonical brand. The pin was redrawn on the book's 48-unit grid, the tokens rebuilt (v2), 24 SVGs regenerated, times read "7 pm", springs removed |
| "use signal as the main green primary color" | Signal #22E27A is the one main button in every theme, with a black label. It also lights the live dot and live signals, never a large background |
| "typography specimen and combination, display and body font" | Every tile's type specimen shows your "Tap the green dot" pairing |
| "Use sora as the official typeface now: display and body font its more interesting" | Sora for display (700, capitals) and text (400/500/600). Sizes unchanged. The logo wordmark kept (decision 1) |
| "dont make the display font unnecessarily big if its not functional" | New 24 px display step. Headlines, tickets and totals use it; 40 and 56 only on posters and the specimen |
| "the homepage/dashboard should be more interesting and have more tjings…" | Your next game added to the home |
| "some of the screen is too busiy … each arena should be the full width of the screen like instagram … simplicity is the ultimate sophistication" · "apply for the entire product" | Home rebuilt as a calm feed: one arena per row at full width, no outlines, sport tiles removed. The rule now covers every screen |
| "tone down the white containers used for things like date, time slot selected etc, they are too loud" | Selected date, hours, active tab and active filter now sit on a quiet raised grey (new token `surface.selected`, Chalk at 12 %) with Chalk text |
| "let the app have a hambugger menu that opens a beautiful menu page … remove the profile icon from the main menu … use avatar image" | Menu button on Home opens a Menu page: your photo and profile link, four quick actions (Book, Join a game, Check in, Invite), the rest of the app in three quiet groups, and "List your arena" for owners. Four icon tabs |
| "always use refractoring ui skill before designing each screen" | Refactoring UI is checked before and after each screen (it moved the price off the arena name on the home cards) |
| "lets focus on this direction to not waste tokens" | C picked; A and B closed. The local models draft notes and critiques |
| "arena's own brand visual library for more inspiration.." | The 16 posters lead every tile: poster 02 for the map, 08 for the arena card, 10 for the ticket, 11 for the badge row |
| "arena is dark mode" | The tiles are dark only and judged dark. The light theme stays in the tokens and is not shown |
| "again the goal is, a high quality aesthetically pleasing UI world class beautiful UI" | All three tiles went back for another round against that bar: one hero per screen, floodlit photography with atmosphere, confident type scale |
| "apple design taste skill should haave heavy impact on the UI" | The Apple design skill now leads all three tiles: content first, glass with depth, Apple-style type tracking, press feedback, interactive pickers. See decision 6 on springs |
| "no AI slop pleasse" | Each tile is audited against the slop catalogue below; the tells found went back to the designers |

The brand specimen is at `/studio/brand` (shot: `studio/shots/phase1/brand-specimen-dark.png`).

## The three tiles
| Tile | The idea | Where it stopped |
|---|---|---|
| A · Faithful Floodlight | The brand book applied straight: Black ground, chalk cards, poster 10's ticket | Closed at round 2 (shot `r2-a.png`) |
| B · Editorial, poster-led | Poster 01's pin as the photo container, 56 px type interlocking with it | Closed at round 2 (shot `r2-b.png`) |
| **C · Minimal, Apple-calm** | **Content first: one photo, quiet type, glass only on floating chrome** | **Picked. Shots `r5-c.png` (1440); critique `studio/critiques/tile-c-2026-12-18.md`** |

Measured on C: Signal covers 0.1 % of home, 0.1 % of the map and 5.2 % of Book (the Pay button). Only a disabled past hour falls below AA contrast (allowed for disabled items). Display text is never under 24 px. The typecheck is clean.

## Recommendation
Go to Phase 2 with C as it stands, with tab labels added (decision 2).

## Decisions needing you
1. **The logo's wordmark.** Sora is now the UI typeface. The "ARENA" in the logo is still Archivo Expanded 800, because it is part of the mark. Keep it, or redraw the wordmark in Sora?
2. ~~Tab labels.~~ **Answered 21:03: "this should be icon only".** Four icon tabs; Profile moved into the menu.
3. **Night as a player ground.** The original kit kept dark green for the merchant's Dugout chrome. The brand book uses Night on 7 of 16 posters as a ground for everyone; C's map uses it. The studio proposes following the book. Merchant mode stays distinct through its mode pill and its own tab set.
4. **Dark only in Phase 2.** The studio proposes building and reviewing dark only, with the light tokens kept for later.
5. **Springs for drag gestures.** The brand says one easing, no springs. The studio proposes the brand easing everywhere, plus critically damped springs (no bounce) for things you drag: sheets, the map peek card, swiping days.

Still open from earlier: the final asset files (07_Final_Assets) have not arrived, and the BRD author has not yet confirmed that the arena is the bookable unit.

## Known gaps
- The tiles are web compositions of mobile screens. The native app (Expo) is built from the chosen tile in Phase 2.
- Photos are Unsplash stand-ins (credited in `apps/web/public/tiles/PHOTOS.md`); real Lagos venue photography is needed before launch.
- The motion in the tile is a CSS demo; Phase 2 builds it in Reanimated.

## Next: Phase 2 · Foundations
The chosen tile becomes the design system: tokens locked, every component in the inventory with all its states, the Kitchen Sink screens on mobile and web, the mock API with the scenario switcher.
