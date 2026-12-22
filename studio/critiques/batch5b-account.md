# Batch 5b · account (W13 · W14 · W16) critique

22 Dec 2026. First draft by local qwen2.5:14b from the builder's notes, then corrected and finished by hand (its draft dropped the drawer bug's cause and broke the diagnosis table). Shots: `studio/shots/phase8b/account/` (72 files: every state at 1440 × 900, plus 1024 × 768 and 390 wide).

## What was checked
- Screens: W13 Verified badge (`/m/badge`) · W14 Analytics (`/m/analytics`) · W16 Settings and support (`/m/settings`, tabs in the URL hash).
- Before building: refactoring-ui · apple-design · dataviz (the heatmap ramp, `--palette-green-800` to `500`, passed the validator on the dark surface: one hue, monotone, ΔL ≥ 0.06).
- On the renders: refactoring-ui · apple-design · the unslop-diagnose catalogue, plus a script that lists every element wider than its parent at 390.
- Copy: reviewed by local qwen2.5:14b against the house rules. None of its findings were usable. It marked sentence-case strings as needing sentence case and wanted the capitals headlines lower-cased, which the brand asks for. A by-hand pass found three unused keys, now removed (`badgeDesk.checkout.tryAgain` · `settingsDesk.contacts.ownerStays` · `settingsDesk.security.codeTitle`).

## What changed
**Verified badge**
- Expired showed a validity bar at "0 days left" under a line that already gave the end date. The bar now shows only while the badge is active.
- The NIN field lost focus after one key. The shared `SideDrawer` re-focuses its panel whenever its `onClose` prop changes, and our close handler was new on every render. Every drawer on these screens now gets a stable handler. The kit should keep `onClose` in a ref (reported, not changed: shared file).
- "Not verified" used the verified shield, which said the opposite of the label. It now uses the info mark.
- After renewing, the meter claimed a 365-day maximum with 430 days left. Its range now stretches to the real number.

**Analytics**
- The arena switcher narrowed only the heatmap, so "Pitch A · last 30 days" sat over venue revenue. The data layer now scopes every figure to the chosen arena, and so does the CSV.
- The no-show line was green when the rate hadn't moved. It is now green only when the rate fell, and "Same as the period before" is grey.
- A colour swatch beside each booking source read as a stray dot. Removed: one series, one colour, and the labels carry identity.
- Revenue date labels ran into each other on narrow charts. They now thin out to keep 80 px apart, counting back from the latest day.
- At 390 the fill-rate title broke into four lines next to the toggle, and player names were squeezed by the avatars. Panel heads now wrap, and the avatars drop out below 600.

**Settings**
- Email: the test and send buttons wrapped into two right-aligned rows. "Send me a test" moved under the preview, where it tests what you see, and the send button stands alone under the composer with its reason. Sending clears the draft, and Undo puts it back. With no past players the button reads "Send to players" and the reason isn't repeated under it.
- Business: the registered name and RC number fields didn't line up, because the helper text stretched the row. They now align to the top.
- CSV: the import showed a toast and an inline result saying the same thing. The toast is gone.
- Support: Send was disabled with no reason given when the box was empty. Now it moves focus to the box. The empty-thread line is centred.
- Sign-in: the device rows had no air around the divider. Each row now has 12 px of padding above and below it. "Sign out everywhere else" became "Sign out all others" and moved under the list, so it fits a phone.
- At 390 the page measured 851 px wide. The page, panel and form grids now use `minmax(0, 1fr)`. The tab row scrolls and keeps the open tab in view, and the CSV preview table scrolls inside its panel.

**Code**
- Three react-hooks lint errors: counters changed during render (heatmap rows, chat day markers) and setState in an effect (business form, which now resets by key when the saved data changes).
- Raw animation durations in the settings CSS now use the duration tokens.

## Unslop diagnosis
Kinds: badge = focus · analytics = work · settings = form.

| Tier | Pattern | Where | Verdict |
| --- | --- | --- | --- |
| 1 | Palette · typeface · dominant element | All three | Not a tell. ARENA palette (Black canvas, Night rail, Signal only on the one main button), Sora throughout. The badge page leads with the Live Pin, and analytics leads with the fill heatmap rather than a stat row |
| 2 | Every section in the same panel | All three | Explained by the shared 5a `Panel` (surfaces step up in tone, no outlines). Kept |
| 2 | Tab label repeated as the lead title ("Business" / "Business") | Settings | Kept for the two-column form (supporting text beside fields). Watch item |
| 3 | Dot-separated text | Lines and lists | Not a tell. It's the owner's " · " rule |
| 3 | Pills beside rounded panels | Buttons, tabs, segmented controls | The brand's button shape. Kept |
| 3 | Check-mark lists | Badge perks | Kept: they carry state (a check when on, a dash when the badge has lapsed) |

Swap test: the badge page (Live Pin, NIN, Paystack, arenas) and the heatmap (arena × weekday × hour) wouldn't survive a swap to another product. Revenue and top players use generic forms with product data.

## Open
- At 390 the shared 5a top bar (search and account menu) makes every merchant screen 515 px wide. That's the Shell, not these screens.
- Overview still reads the badge expiry from fixtures, so renewing here doesn't move its countdown. `data.ts` should read the badge from `data-account.ts` once it's promoted.
- Built locally, to promote into `@arena/ui-web` and Floodlight: TextArea · LineChart · Heatmap · compact naira axis helper · sr-only class.
