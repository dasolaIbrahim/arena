# Owner start and Add arena, phone: critique (22 Dec 2026)

Owner, 13:16: "the merchant onboarding flow for both mobile and web is no where to be found, also i cant fint add arena in merchant mobile". Owner, 13:33: "arena owners doesnt need initiator and authorizer.. so creating arena or anyother form doesnt require sending for review". Owner, 13:42: "remove the Scenerio badges from all UI".

Shots: `studio/shots/owner-start-2026-12-22/` (390×844, iPhone 14). The whole fresh flow was walked end to end with no page errors: P27 → sign up → code → Business → NIN → ID photo → Check → your first arena (6 steps) → live → Today → More → Verification → Your arenas → second arena draft → resume.

## What works
- **One path, no dead ends.** A fresh install reaches a live arena in 14 screens (P27, phone, code, four M02 steps, six arena steps, live), and every step has a back. Back from the first M02 step returns to P27. Back from a new arena's first step keeps the draft. Owners skip Location and Preferences.
- **Nothing waits.** NIN and photo are checked on the spot, Verification is a result ("Checked Tue 22 Dec · 5:20 pm"), and the last button says what happens: Publish arena. The done state says "PITCH A IS LIVE" and offers Share link (copies on web, honest toast) and See it as players do.
- **The new owner's Today is honest:** ₦0, 0 bookings, the empty day with Share your arena link, the pill says Pitch A, tips 1 of 3.
- **Carry-over cuts typing.** The verified phone fills the business phone. The business name fills Venue. The business address fills the street, the area and the pin.
- **Worked naira examples** on Rules ("They pay ₦25,750 · you get ₦23,750"; "3 hours before · they get ₦12,388 back") come from the mock pricing rules, not hand-written numbers.

## Fixed in this pass (seen on the shots)
- The empty Photos step said "The first photo is the cover" twice. Now it says it once.
- On web the photo bar's "move later" arrow pointed left (the rotation was dropped). It now uses its own chevron, and Remove sits on the caption row, so the bar no longer wraps.
- Price fields had a "12,500" placeholder that read as a value next to the "Set ₦1,000 or more" error. The placeholder is gone.
- The Where it is summary said "Surulere · Surulere". Hours and price were cut off at "6 …". Both are fixed.
- "See it as players do" sat left of the centred done state. It is now centred, and the header back goes to Today.
- Verification showed the fixture date (Wed 2 Dec). It now shows when this owner finished.
- The drafts row in Your arenas had a boxed icon when there was no photo. The box is gone.
- The resume banner had Start over and a close ×, squeezing the text to three lines. The × is gone, and the banner goes once the owner moves on a step.
- Last-step labels no longer say "Review": M02 says "Step 4 of 4 · Check", Add arena says "Check and publish".
- The start-mode agree line said "By finishing" under a Continue button. It now says "By continuing".

## Still open (not in my files)
- **Today with no arenas** (a new owner who backs out of the first arena) still shows "No bookings today · Share your arena link". With nothing to share it should be the noArenas empty state with Add arena (Today.tsx).
- **Today's ＋ sheet** has no "Add an arena" row yet (Today.tsx, coordinator).
- Today has no "live" mark for a just-published arena beyond the pill. A one-time toast, or the arena's status in the lanes header, would close the loop.
- When an existing owner logs in on a fresh phone they get the tips. That's defensible, since it's their first time on this phone.

## Checks
- `npx tsc --noEmit` clean in apps/mobile and apps/web.
- A local model (qwen2.5:14b) did a copy pass on the new en.ts blocks. It found nothing worth taking: its suggestions were synonyms or keys that don't exist.
