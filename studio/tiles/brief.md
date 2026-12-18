# Phase 1 · Style tiles brief · 18 Dec 2026

Owner's bar: **"i want the most aesthetically pleasing design directions."** Each tile is a finished, beautiful composition you could mistake for the shipped app, not a swatch sheet. Dark (Floodlight) first; light must hold the same bar. Live Pin on all three. Simplicity is the ultimate sophistication.

## What every tile shows (frozen; same content, same data)
One page, `/studio/tiles`, three tiles side by side at 1440 and stacked at 390. Each tile is a **phone composition** (390 × 844 frame) plus a **specimen strip** beside it:

| Piece | What it must contain | Source |
|---|---|---|
| 1. Home hero | The Live Pin lockup in the header; the status badges (6) as a small row in the specimen strip | `brand/svg`, `packages/brand` |
| 2. ArenaCard | Photo 16:10 · "Pitch A · Legends Court" · "Surulere · 2.1 km" · sport glyph · ★ 4.7 (82) · "from ₦12,500/hr" · StatusBadge "Live · 8 playing" · the today strip (hour cells: past, live, taken, free) | `data.ts` |
| 3. Time picker (SlotPicker) | Date strip (3-5 days, numerals large over a small weekday) · one lane of SlotChips 4pm-11pm with states past · live · taken · free · **selected 7pm + 8pm as one pill** | `data.ts` |
| 4. Checkout bottom bar + HoldTimer | "Held for you · 9:41" in scoreboard digits with the draining chalk line · "₦12,875" · **Pay ₦12,875** (go) on a glass bar; the button is solid | `data.ts` |
| 5. MatchdayTicket | Pitch A · Legends Court · Thu 18 Dec · **7:00pm to 8:00pm** · 4 players · ARN-7Q2K · perforation · status strip "Check-in opens 6:45pm" | `data.ts` |
| 6. Map with glass chrome | A night map (chalk streets on ink, from an SVG, no map provider) · 3 MapPins (live pulsing, available, full) · glass search field + sport chips at the top · the floating glass tab bar with the chalk lens on Home at the bottom | `packages/brand` MapPin |
| 7. Type specimen | displayL, titleM, body, label, scoreL in the tile's voice; tabular numerals | `tokens.json` |
| 8. Colour application | The palette as it is used in that tile (not swatches): the ≤ 5% live green rule made visible | |
| 9. Motion sample (3 s, loops on hover or button) | Floodlight pulse on the live pin and the Live badge · slot select (7pm fills from centre, 8pm extends the pill, the price rolls 0 → 12,500) · the tab-bar lens sliding Home → Explore | `motion` |

Dark/light toggle on the page switches all three tiles. Reduce-motion respected.

## Shared contracts (do not change inside a tile)
- Tokens: `packages/tokens` → CSS variables for both themes. Tiles use only variables. A tile may *propose* deltas in its `NOTES.md`, never hard-code.
- Fonts: Archivo variable via `next/font/google` with the `wdth` axis. Expanded = `font-stretch: 125%`. Tabular numerals on money, time, counts.
- Data: `apps/web/app/studio/tiles/data.ts` (one export, used by all three).
- Brand: `packages/brand` React components: `Logo`, `PinMark status`, `MapPin sport status`, `StatusBadge`.
- Photos: `apps/web/public/tiles/` (real night-pitch photography, credited in `PHOTOS.md`).
- Glass: one `.glass` recipe per theme from `tokens.material.glass`; only on the tab bar, the map controls and the checkout bar. Nothing else.
- Ownership: tile A → `tiles/a/`, B → `tiles/b/`, C → `tiles/c/` (each a folder with `Tile.tsx`, `tile.module.css`, `NOTES.md`). The shell, data, brand and photos are owned by the orchestrator.

## The three worlds

### A · Faithful Floodlight
The docs as written, sharpened by the synthesis. Night pitch, chalk lines with a grammar (dashed = not yet, solid = settled, lit = now). Photo above, solid sheet below. Scoreboard numerals in Archivo Expanded. The glass dock with a chalk lens. Calm, ordered, one light on. References: 13-18-09 · 13-20-27 · 13-14-01 · 13-07-05 · 13-22-55 · 13-23-40 · 12-02-12.
Risk to watch: "template with green". Earn every element.

### B · Editorial, poster-led
Matchday turned up. Wide heavy headlines that run to the edge, ghost numerals behind the ticket, wide-tracked names on the bracket, photo mosaics, the ticket as a poster. The most energy. One matchday moment per screen, still. References: 13-15-34 · 13-18-44 · 13-20-14 · 13-20-07 · 13-06-57 · 13-06-01 · 12-00-49.
Risk to watch: shouting. Body and controls stay in normal-width Archivo at 16.

### C · Minimal, Apple-calm
Monochrome restraint. One number per view. Dot-matrix countdown. Almost no borders; surfaces step instead. Generous space. Green appears only when something is live or you can go. The glass is barely there and exactly right. References: 13-05-42 · 13-25-55 · 13-21-44 · 13-21-52 · 13-22-08 · 13-26-29 · 13-21-10.
Risk to watch: cold. The night pitch and the live light must still feel like Lagos at 7pm.

## Definition of done (per tile)
- All 9 pieces present and readable at 390 and 1440, dark and light.
- Tokens only. Live green ≤ ~5% of the dark frame. Red nowhere (no Closed in the sample).
- Status = symbol + label. Money via the shared `naira()` helper. Body ≥ 16.
- Glass only on the three allowed surfaces; text on glass passes AA over the photo and the map.
- Motion: transform and opacity only; reduce-motion path; one idea per animation.
- No slop: no eyebrow labels, no section numbers, no cards-in-cards, no emoji, no gradient text, no neon glow, no uniform radius on everything, no lorem ipsum.
- `NOTES.md`: 5 lines on the idea, what you removed, and any token deltas proposed.
- Screenshots: `studio/shots/phase1/tile-<a|b|c>-<dark|light>-<390|1440>.png`.
