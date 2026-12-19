# Batch 4 · merchant mode M01–M10 · paused 19 Dec 2026, 07:55

Paused at the owner's "build the interfaces one batch after another". Builder agent id ae929994a891f8ed5; resume after batch 3 is committed and shown. Mobile tsc clean at the pause. Nothing committed.

## Written and shot (studio/shots/phase7/)
- M01 coach mark and arena chooser · M04 Today (Dugout chrome, takings roll, day lanes, needs-you swipe rows, the + sheet, quick actions, every state, arrival cover) · M06 mark in use · M07 add offline booking · M08 payment link · M09 earnings · M10 alerts · More · M03 verification (none, pending, approved, rejected, badge)
- M02 signup: built (4 steps, NIMC check, camera mock, review, draft resume); shots for steps 3–4, resume and failed not taken yet.
- M05 booking detail: written, not checked on screen (see 1).
- Shared: ui-native `lanes.tsx` and `merchant.tsx` (DayLanes, KpiTile, DayBars, NotificationRow, SwipeRow); fixtures.merchant.ts; icons chart, phone, more; `en.merchant`.

## To fix on resume
1. Route clash: the player's `app/booking/[id]/index.tsx` and the owner's `app/(merchant)/booking/[id].tsx` are both `/booking/:id`; the player's wins on web. Rename the owner's to `(merchant)/merchant-booking/[id].tsx` and update Today.tsx, Alerts.tsx, `(merchant)/_layout.tsx` and the shot script; then shoot M05.
2. Alerts: a button inside a button (NotificationRow actions inside the row press, `packages/ui-native/src/merchant.tsx`). Same fix as batch 3's notifications.
3. Payment link shows `arena.ng/p/0`: generate a code, not the index.
4. More: the "Web dashboard" row value wraps; shorten it.
5. Scenario shots (empty, offline, error, slow, merchant pending and rejected): re-shoot now that scenarios work on web again (eda26e8).
6. The player-side hooks (Become a merchant → /merchant-signup, the mode wipe into /today?switched=1) belong to batch 3's builder: check they meet.

## Resumed 19 Dec 2026 (batch 4, after batch 3 landed)
Done, with the shot that proves it (studio/shots/phase7/):
1. Route clash: the owner's detail is now `(merchant)/merchant-booking/[id]`; Today, Alerts and the layout point at it. M05 shot for the first time: booking-late, booking-live-unpaid, booking-upcoming, booking-cancel, booking-menu, booking-phone, booking-loading, booking-error. The one primary action moved into the Dugout bottom bar (Confirm arrival for check-in and late; Mark as paid for cash), release and cancel stay in the body.
2. NotificationRow: the press lies behind the words as an absolutely filled sibling; the action buttons are never inside it. Merchant Alerts and the player's /notifications both load with no console error (probe: scratchpad m7-tabs.mjs).
3. Payment link codes: `ARN-` codes come from the minute and the pitch, four characters, padded (payment-link shows arena.ng/p/ijle).
4. More: the Web dashboard row lost its value; the label no longer wraps.
5. Scenario states re-shot now that `initScenarios()` reads the saved set: today-loading, -empty, -offline, -error, earnings-empty, -loading, alerts-empty, more-pending, verification-none/pending/rejected, booking-loading/-error, signup-4-failed.
6. The player's /become-a-merchant Start meets `app/merchant-signup.tsx`; submitting switches the account to merchant mode and lands on /verification (pending).
7. Lead's extras: the tab bar uses `navigateToTab(routeKey)` (every Dugout tab tapped with real clicks, twice round, no page errors: tab-*.png); RollingNumber rolls each character on its own shared value (no entering preset; the takings roll correctly on web); the 11 lint errors are gone (state derived or keyed instead of set in effects; Undo calls the reverse request through `undoAction`, not the mutation that is being declared).
8. Seen in the shots and fixed the same pass: Today header no longer shows "0 bookings" while loading or on error (skeleton line); takings follow the arena in view (Pitch A: ₦50,000); the arrival cover moved up to the merchant layout so it covers the tabs too; the Mark-in-use clash banner sits above the durations where the sheet shows it without a scroll; the camera-denied buttons wrap instead of clipping; the sign-up content clears its taller two-button bar; entrances use `Rise` (no card stagger) everywhere in merchant mode.

Checks: `npx tsc --noEmit -p .` (apps/mobile) 0 errors; `npx eslint src` 0 errors, 8 warnings, none in merchant files. 57 of 57 shots pass with no console errors.

Still open (not mine, or for the lead to decide):
- The player's Menu and Profile switch to merchant with `ARENAS[0].id` (one pitch, "Merchant · Pitch A") and `router.replace("/today")` without `?switched=1` (no arrival cover). The venue-wide view is `setMode("merchant", OWNER.id)` and the wipe lands on `/today?switched=1`.
- ui-native `Input` shows the browser's blue focus ring on web beside its own green focus border (signup-2 shots). Not a merchant file.
- SwipeRow keeps its hidden action button in the DOM while closed (opacity 0); fine on a device, but a web locator by name must take `.last()`.
