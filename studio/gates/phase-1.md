# Phase 1 gate · Direction · 18 Dec 2026

**What this phase was for:** three style tiles on one page, the same nine pieces each, so you can pick the look ARENA is built in. Open `/studio/tiles` (all three) or `/studio/tiles?tile=a|b|c` (one at a time) with the dev server running.

## In five lines
<!-- FILL after the critiques: 1 tiles built · 2 recommendation · 3 what changed mid-phase · 4 decisions needed · 5 next -->

## What changed during the phase (your notes, all folded in before the tiles were drawn)
| Your words | What it changed |
|---|---|
| "everything about the brand is here" (the final brand book) | `docs/15_brand_final.md` is now the canonical brand. The pin was redrawn on the book's 48-unit grid, the tokens rebuilt (v2), 24 SVGs regenerated, times read "7 pm", springs removed |
| "use signal as the main green primary color" | Signal #22E27A is the one main button in every theme, with a black label. It also lights the live dot and live signals, never a large background |
| "typography specimen and combination, display and body font" | Archivo Expanded 800 in capitals for display, Inter Tight for everything you read. Every tile's type specimen shows your "Tap the green dot" pairing |
| "arena's own brand visual library for more inspiration.." | The 16 posters lead every tile: poster 02 for the map, 08 for the arena card, 10 for the ticket, 11 for the badge row |
| "arena is dark mode" | The tiles are dark only and judged dark. The light theme stays in the tokens and is not shown |
| "again the goal is, a high quality aesthetically pleasing UI world class beautiful UI" | All three tiles went back for another round against that bar: one hero per screen, floodlit photography with atmosphere, confident type scale |
| "apple design taste skill should haave heavy impact on the UI" | The Apple design skill now leads all three tiles: content first, glass with depth, Apple-style type tracking, press feedback, interactive pickers. See decision 6 on springs |
| "no AI slop pleasse" | Each tile is audited against the slop catalogue below; the tells found went back to the designers |

The brand specimen is at `/studio/brand` (shot: `studio/shots/phase1/brand-specimen-dark.png`).

## The three tiles
<!-- FILL: per tile: the idea in one line, shots (390 and 1440), critique score, Signal share measured, what the red team said -->

## Recommendation
<!-- FILL -->

## Decisions needing you
1. **Pick a tile, or a mix.** For a mix, name the pieces ("A's map, B's ticket").
2. **Night as a player ground.** The original kit kept dark green for the merchant's Dugout chrome. The final brand book uses Night on 7 of 16 posters as a ground for everyone: maps, cards, the app icon. The studio proposes following the book. Merchant mode stays distinct through its mode pill, its own tab set and a Pitch strip.
3. **Light theme in Phase 2.** The build plan reviews every component "in both themes". After "arena is dark mode", the studio proposes building and reviewing dark only, with the light tokens kept for later. Confirm, or say if light should still be built.
4. **The final asset files (07_Final_Assets, 558 files)** have not arrived. The studio redrew the pin from the book's numbers. When the files arrive they replace the redraw.
5. **Springs for gestures.** Apple's fluid interfaces need springs for anything you drag (sheets, the map peek card, swiping between days), because only a spring can be grabbed and reversed mid-move. Your brand book says "one easing, no springs". The studio proposes the brand easing for every transition, and critically damped springs, which have no bounce, for drag gestures only. Say yes or no.
6. **Still open from Phase 0:** confirm with the BRD author that the arena is the bookable unit.

## Known gaps
- The tiles are web compositions of mobile screens. The native app (Expo) is built from the chosen tile in Phase 2.
- Photos are Unsplash stand-ins (credited in `apps/web/public/tiles/PHOTOS.md`); real Lagos venue photography is needed before launch.
- The final asset files are missing (decision 4).

## Next: Phase 2 · Foundations
The chosen tile becomes the design system: tokens locked, every component in the inventory with all its states, the Kitchen Sink screens on mobile and web, the mock API with the scenario switcher.
