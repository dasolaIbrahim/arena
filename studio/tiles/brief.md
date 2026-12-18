# Phase 1 · Style tiles brief · 18 Dec 2026

Owner's bar: **"i want the most aesthetically pleasing design directions."** Each tile is a finished, beautiful composition you could mistake for the shipped app, not a swatch sheet. **Dark only (owner, 18 Dec: "arena is dark mode").** The Chalk theme exists in the tokens for Settings → Appearance later; no light variant is built or shown in Phase 1. Live Pin on all three. Simplicity is the ultimate sophistication.

**The brand is final (18 Dec, after this brief was first written): read `docs/15_brand_final.md` before drawing anything.** In short: Black base, Night the second ground (cards, panels, maps), Chalk type, Pitch for courts and states, **Signal #22E27A is the main green primary: the one main button, the live dot, live signals; never a large background** (owner: "use signal as the main green primary color"). Stone for secondary text on Black. Display = Archivo Expanded 800 in capitals, never under 20 px; text = Inter Tight 400/500/600 in sentence case (owner's pairing: `references/brand/type-pairing-tap-the-green-dot.png`). Six type sizes: 56 · 40 · 24 · 20 · 17 · 14. Radii 8 thumbs · 16 cards · 24 panels · 36 posters · pill buttons and chips. One easing `cubic-bezier(0.22, 1, 0.36, 1)`, 150 / 250 / 400 ms, no springs; the dot pulses 1 → 1.3 over 800 ms at most every 2 s. Times read "7 pm". Headlines ≤ 6 words in caps, no full stop.

## Apple design taste leads (owner, 18 Dec: "apple design taste skill should haave heavy impact on the UI")
Read `~/.claude/skills/.agents/skills/apple-design/SKILL.md` before composing. It applies to all three tiles, not only C. In practice:
- **Content first, chrome recedes.** The photo, the arena and the time are the interface; bars and controls are a quiet floating layer with content running under them (glass on floating chrome only, as already locked).
- **Materials with depth.** Glass with a bright top edge (light catching the material), heavier blur and shadow for bigger surfaces, never glass on glass. Scroll-edge fades where content meets floating chrome, not 1 px dividers.
- **Hierarchy from order, spacing and contrast,** so the most important thing is the most obvious. Simplicity, not minimalism: never empty.
- **Type set like Apple's:** tracking by size (tight on large display, near 0 on body, slightly open at 14), tight leading on display, comfortable on body, emphasis by weight.
- **Interactive, not a picture:** the slot picker, the date strip and the tab bar respond to a press (instant press state on pointer-down, scale 0.97), and the selection animates from where it is. An interactive prototype is worth a million static designs.
- **Wayfinding on every screen:** where am I, where can I go, how do I get out (a back control on detail screens).
- **Motion:** the brand's one easing (`--easing-brand`) for transitions. Springs are only proposed for drag and sheet gestures (critically damped, no bounce) and wait for the owner at the gate.

## What every tile shows (frozen; same content, same data)
One page, `/studio/tiles`, three tiles side by side at 1440 and stacked at 390. Each tile is a **phone composition** (390 × 844 frame) plus a **specimen strip** beside it:

| Piece | What it must contain | Source |
|---|---|---|
| 1. Home hero | The Live Pin lockup in the header (poster 07: a Live pill may sit beside it); the six status badges as a row with Stone labels in the specimen strip (poster 11); the app icon tile | `packages/brand`, `references/brand/posters` |
| 2. ArenaCard | Photo 16:10 · "Pitch A · Legends Court" · "Surulere · 2.1 km" · sport glyph · ★ 4.7 (82) · "from ₦12,500/hr" · StatusBadge "Live · 8 playing" · the today strip (hour cells: past, live, taken, free) | `data.ts` |
| 3. Time picker (SlotPicker) | Date strip (3-5 days, numerals large over a small weekday) · one lane of SlotChips 4 pm to 11 pm with states past · live · taken · free · **selected 7 pm + 8 pm as one pill** | `data.ts` |
| 4. Checkout bottom bar + HoldTimer | "Held for you · 9:41" in scoreboard digits with the draining chalk line · "₦12,875" · **Pay ₦12,875** (Signal, black label) on a glass bar; the button is solid | `data.ts` |
| 5. MatchdayTicket | Pitch A · Legends Court · Fri 18 Dec · **7 pm to 8 pm** · 4 players · ARN-7Q2K · perforation · status strip "Check-in opens 6:45 pm" | `data.ts` |
| 6. Map with glass chrome | A Night map (chalk streets on Night, from an SVG, no map provider) · 3 MapPins (live pulsing, available, full) · glass search field + sport chips at the top · the floating glass tab bar with the chalk lens on Home at the bottom | `packages/brand` MapPin |
| 7. Type specimen | **The owner's pairing, as in `references/brand/type-pairing-tap-the-green-dot.png`:** "TAP THE GREEN DOT" in displayL (Archivo Expanded 800 caps) over "Someone's playing there right now. Go and join them" in body (Inter Tight 400) · plus titleL, label, caption and scoreL "7–5 ₦3,000 1.2 KM 7 PM" with tabular numerals | `tokens.json`, `docs/15` §3 |
| 8. Colour application | The palette as it is used in that tile (not swatches): Black 55 · Night 20 · Chalk 12 · Pitch 6 · Mint 4 · Signal 3, with Signal only on the dot, the Live badge and the one main button | `docs/15` §2 |
| 9. Motion sample (3 s, loops on hover or button) | The dot coming on (1 → 1.3, fading ring, 800 ms, once per 2 s) on the live pin and the Live badge · slot select (7 pm fills from centre, 8 pm extends the pill, the price rolls 0 → 12,500) · the tab-bar lens sliding Home → Explore, all on the one easing | `motion` |

Reduce-motion respected. No theme toggle on the tiles page: the tiles are dark only.

## Shared contracts (do not change inside a tile)
- Tokens: `packages/tokens` → CSS variables for both themes. Tiles use only variables. A tile may *propose* deltas in its `NOTES.md`, never hard-code.
- Fonts: Archivo variable via `next/font/google` with the `wdth` axis (display: `font-stretch: 125%`, weight 800, capitals, never under 20 px) and Inter Tight via `next/font/google` for all text (400 text, 500 labels and buttons, 600 titles). `--font-display` and `--font-text` are set by the app layout. Tabular numerals on money, time, counts.
- Data: `apps/web/app/studio/tiles/data.ts` (one export, used by all three).
- Brand: `packages/brand` React components: `Logo`, `PinMark status`, `MapPin sport status`, `StatusBadge`.
- Photos: `apps/web/public/tiles/` (real night-pitch photography, credited in `PHOTOS.md`).
- Glass: one `.glass` recipe per theme from `tokens.material.glass`; only on the tab bar, the map controls and the checkout bar. Nothing else.
- Ownership: tile A → `tiles/a/`, B → `tiles/b/`, C → `tiles/c/` (each a folder with `Tile.tsx`, `tile.module.css`, `NOTES.md`). The shell, data, brand and photos are owned by the orchestrator.

## The three worlds

All three share the final brand (docs/15). They differ in how they use Night, the photo, the headline and space, never in the palette, the type or the mark.

**ARENA's own visual library comes first** (owner, 18 Dec: "arena's own brand visual library for more inspiration.."): the 16 brand posters in `references/brand/posters/`, catalogued in `references/brand/README.md`. The map piece follows poster 02 (Night ground, soft curved streets, chalk pins, the selected pin with a chalk pill). The ArenaCard and peek card follow poster 08's app card. The ticket follows poster 10's fixture table (Where / Kick-off / Players, Stone labels, hairline rules). The badge row follows poster 11. Pills are inverse surfaces (Chalk on dark, Black on light), the badge first, one per layout. The inbox IDs below are secondary.

### A · Faithful Floodlight
The brand book's own product frames, sharpened by the synthesis: Night maps and panels on a Black base, Chalk cards, Signal only where something is live or needs a tap. Chalk lines with a grammar (dashed = not yet, solid = settled, lit = now). Photo above, solid sheet below. Scoreboard numerals in Archivo Expanded. The glass dock with a chalk lens. Calm, ordered, one light on. References: 13-18-09 · 13-20-27 · 13-14-01 · 13-07-05 · 13-22-55 · 13-23-40 · 12-02-12.
Risk to watch: "template with green". Earn every element.

### B · Editorial, poster-led
The poster system (docs/15 §6) brought into the app. Wide heavy capitals that run to the edge, ghost numerals behind the ticket, photos in the brand's own containers (the pin, the arch, the circle with the dot on its rim), the ticket as a poster. The most energy. One matchday moment per screen, still. References: 13-15-34 · 13-18-44 · 13-20-14 · 13-20-07 · 13-06-57 · 13-06-01 · 12-00-49.
Risk to watch: shouting. Body and controls stay in Inter Tight at 17; headlines ≤ 6 words.

### C · Minimal, Apple-calm
Monochrome restraint on Black with Stone. One number per view. Almost no borders; surfaces step (Black → Night) instead. Generous space. Signal appears only when something is live or you can go. The glass is barely there and exactly right. References: 13-05-42 · 13-25-55 · 13-21-44 · 13-21-52 · 13-22-08 · 13-26-29 · 13-21-10.
Risk to watch: cold. The night pitch and the live light must still feel like Lagos at 7 pm.

## Definition of done (per tile)
- All 9 pieces present and readable at 390 and 1440, in the dark theme.
- Tokens only. Signal ≤ ~3-5% of the dark frame and never a large background. Red nowhere (no Closed in the sample).
- Status = symbol + label (the brand's six badges). Money via the shared `naira()` helper; times via `time()` ("7 pm"). Body 17, nothing under 14; Archivo never under 20.
- Capitals only in Archivo display; labels in Inter Tight 500 sentence case. No full stop on one-line headlines, captions or buttons.
- Glass only on the three allowed surfaces; text on glass passes AA over the photo and the map.
- Motion: transform and opacity only, on the one easing; reduce-motion path; one idea per animation.
- No slop: no eyebrow labels, no section numbers, no cards-in-cards, no emoji, no gradient text, no neon glow, no uniform radius on everything, no lorem ipsum, no green-tinted people.
- `NOTES.md`: 5 lines on the idea, what you removed, and any token deltas proposed.
- Screenshots: `studio/shots/phase1/tile-<a|b|c>-dark-<390|1440>.png`.
