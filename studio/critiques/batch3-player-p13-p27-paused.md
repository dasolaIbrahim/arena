# Batch 3 · player P13–P27 · paused 19 Dec 2026, 07:50

Paused at the owner's "build the interfaces one batch after another" (07:45). Builder agent id a98942cd4c3370e55; resume it when batch 2 (player core P02–P12) is committed and shown. Mobile tsc was clean at the pause. Nothing committed.

## Written, routed, shot (studio/shots/phase5-6/, 55 shots)
- P13 Your games · P14 Booking detail · P15 Check-in and radar · P16 Cancel · P17 Strike and dispute
- P18–P20 Tournaments (list, detail, mine) · P21–P23 Live feed, create post, write review
- P24–P27 Notifications, profile, saved, become a merchant
- Shared pieces: `features/bookings/lib.tsx`; ui-native `checkin.tsx` (CheckInRadar, BookingTimeline) and `social.tsx` (SpotsMeter, LiveScore); fixtures history, tournaments, feed, notifications; seven icons; copy namespaces.

## To fix on resume (its own critique pass)
1. BottomBar sits inside the scroll content, so on short or tall pages it lands near the top. Use the Screen's bar slot or a wrapper outside the ScrollView.
2. Scenario shots didn't take (the scenario seed was ignored). Re-shoot with `?scenario=`: check-in near, far, early, closed, denied; bookings empty and offline; cancel owner-cancelled; the empty states; check-in live; hold-to-cancel done.
3. Check-in countdown shows "664:22" for far-off games: show hours past 60 minutes.
4. Notifications: a button inside a button (row press plus action buttons). Drop the row press when the row has an action.
5. Tournament detail, registered banner: remove its action (the bottom bar has it) so the text doesn't wrap into a column.
6. Profile, appearance tile: "Dark · Default" wraps; Default on its own caption line.
7. Known compromises to note at the gate: no expo-location (walk-in simulated); the feed's like count isn't controlled; venue names from mocks; refund fixture amounts carry kobo decimals.
