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
