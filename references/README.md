# Visual references: intake protocol

The client will add visual references (screenshots, Dribbble or Behance shots, app recordings, photos, moodboards). Put them in `references/inbox/`, with an optional note per file in `references/inbox/notes.md` saying what the client likes about each one.

## Claude Code: run this before Phase 1 (and again whenever new references arrive)

For **each** reference, look at it (open the image), then add an entry to `references/SYNTHESIS.md`:

```
### R07 · <filename>
- What it is: <app / site / shot, screen type>
- What the client likes (from notes, or ask if there are none): …
- Steal (specific, transferable): e.g. "headline sits flush-left on a 20 px gutter with numerals 3× body size", "sheet over map with a 12 px peek of the next card"
- Don't take: e.g. "the purple gradient", "frosted glass content cards" (glass is only for floating chrome; see docs/04 §9) (anything against the brand or anti-goals)
- Maps to ARENA: which screen or component it informs (P06 map, MatchdayTicket, W14 heatmap…)
- Token impact: does it suggest changing spacing, radii, type scale, motion? (proposal only)
```

Then write a **synthesis** at the top of SYNTHESIS.md:
1. **Patterns across references:** 5–8 recurring qualities (e.g. "oversized numerals", "edge-to-edge photography with tight crops", "very few borders", "springy sheets").
2. **How they sharpen Floodlight:** concrete adjustments to the direction, and which pillar each affects.
3. **Conflicts:** where the references disagree with the brand, the PRD (sunlight, 60fps, low data) or the locked decisions, and how we resolve each.
4. **Proposed token deltas:** a diff against `tokens/tokens.json` (not yet applied).
5. **What goes into the 3 style tiles** in Phase 1 (A faithful / B editorial / C minimal) and which references drive each.

Present the synthesis at the Phase 0 gate. Don't apply token changes until the client picks a tile.

**Rules:** references inspire; we never copy a layout or brand wholesale. No third-party logos or brand assets in the product.
