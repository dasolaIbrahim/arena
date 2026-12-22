# Batch 5b · community (W10 to W12) critique

22 Dec 2026. First draft by local qwen2.5:14b from the builder's notes, then edited by hand. Shots: `studio/shots/phase8b/community/` (40 states at 1440 × 900, plus 1024 × 768 and 390 wide).

## What was checked
- Screens: W10 Reviews (`/m/reviews`) · W11 Live Feed monitor (`/m/feed`) · W12 Blocked players (`/m/blocked`).
- Passes on the renders: refactoring-ui · apple-design · unslop-diagnose catalogue.
- Copy: reviewed by local qwen2.5:14b against the house rules. Two of its eleven suggestions were taken ("Can't highlight a reported post" · "Too many no-shows"). The rest made lines terser but less clear, or wrong ("Only you see this" when the team sees it too).

## What changed
**Reviews**
- The average score was 40 display type; it is now 24 ("only as big as its job").
- The per-arena line "5.0 · 4" was unclear; it now reads "5.0 · 4 reviews".
- The page line repeated the summary; it now says "5 waiting for a reply", and the segmented control lost its count.
- "Mentioned most" chips were the same tone as the panel and disappeared; they now sit one tone up.
- A reported review lost its more menu and its stars jumped right; the menu column now has a fixed width, so the stars line up.
- The sticky summary slid under the 64 top bar; it now sticks below it (Live Feed too).
- With no matches there were two "Clear filters" buttons; the one in the filter row now hides while the empty state offers it.
- At 1024 the summary filled the first screen and pushed the reviews below the fold; it now lies flat in two halves.
- At 390 the stars sat on top of the name; they move to their own row.

**Live Feed**
- The highlighted post at 4:5 was taller than the window; it is now 4:3.
- Row actions were loud: "Highlight" is now a ghost button, and "Remove highlight" moved into the more menu.
- At 1024 the highlight panel repeated the post at full size; below 1100 it becomes a compact row.

**Blocked players**
- "Block a player" on the page is secondary, not green. The red button only appears in the drawer, after a player and a reason are chosen, under "What blocking does" in four plain lines.
- The "Reason" label sat under the quick chips; it now sits above them.
- At 390 the table was cut off; below 600 it becomes a list of cards.

**All three**
- Filter chips and small buttons were 36 tall; every control is now at least 44.

## Left as is
- Error and offline states replace the whole page, title included. This matches the 5a screens through the shared `QueryState`.
- Hover feedback fades the background colour, the same way the kit `Button` does.
- Fixture photos repeat in `OWNER_FEED` (night-run and night-stride twice each). Mocks are read-only to this builder.
- Video posts show the poster with a "Video" label; there is no mp4 in the web public folder.

## Still open
- `data.ts` has no unblock and no reason on `blockPlayer`. Players blocked from the booking drawer show here as "Blocked from a booking"; unblocking them only hides them on this page, so the drawer still says blocked.
- `TextArea`, `ReasonList` and `ReportDrawer` (in `screens/CommunityReport.tsx`) are shared by W10 and W11 and should move to `packages/ui-web`.
- Kit `Chip` and small `Button` are 36 tall; this batch raises them to 44 locally with a class.
