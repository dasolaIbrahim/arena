# 07 · Voice, content rules, microcopy library

## Voice: "a friend who runs the pitch"
Short, direct and warm. Confident without hype. Plain English that reads naturally in Lagos (no forced slang, and no American idioms like "awesome sauce"). Say what happened and what to do next. Never blame the user.

| Do | Don't |
|---|---|
| You're booked. | Booking successfully completed! |
| You're 640 m away. Move closer and try again. | Error: location validation failed |
| You'll get back ₦5,957 | 50% refund applies |
| Check-in opens at 6:45pm | Check-in unavailable |
| Pull up! (sharing only) | Let's gooo 🔥🔥 |

## Formatting (PRD rules, implemented in `format.ts`)
- Money: `₦12,500`. Kobo only when non-zero (`₦6,437.50`).
- Time: `6:00pm to 7:00pm`. Lowercase am/pm, no space. "Midday" and "midnight" for 12:00.
- Dates: `Sat 4 Oct`. Upcoming bookings: `Thu 18 Dec`. Relative within 2 days: "Today", "Tomorrow".
- Distance: `2.4 km` under 10 km; `13 km` from 10 km up; `640 m` under 1 km (in the check-in context only).
- Counts: "8 playing", "6 of 16 spots left", "3 slots left today".
- Phone: `0803 123 4417` displayed; stored in E.164.

## Microcopy library (keep in `copy/en.ts`, keyed)
**Statuses:** Live: "Live · 8 playing" · Available: "Available" / "3 slots left today" · Booked: "Booked" · Full: "Full today" · Ask: "Ask the venue" · Closed: "Closed today" / "Opens Fri 6:00am"

**Policies:**
- Flexible: full refund up to 2 hours before
- Moderate: full refund up to 24 hours before, then 50%
- Strict: 50% back up to 48 hours before, no refund after
- Pay when you book · card, bank transfer or USSD

**Hold:** Held for you · 9:41 → Less than a minute left → Your hold ended. Pitch A at 7:00pm is still free. [Hold it again]

**Payment:**
- Confirming with Paystack…
- Payment didn't go through. You haven't been charged.
- Your payment came through after the slot was taken. We're refunding ₦12,875 to your card. It usually takes 1–3 working days.

**Check-in:** Check-in opens at 6:45pm · Hold to check in · You're live on Pitch A · Check-in closed at 7:15pm. If you're here, ask the venue to confirm your arrival.

**Strikes:**
- Strike 1 of 2
- Two strikes in 30 days means paying online for every booking for 60 days.
- Until 15 Feb, you'll need to pay online for every booking.
- Dispute this strike · Under review · Strike removed

**Owner:**
- Release Pitch A? Nobody has checked in for the 6:00pm booking.
- They're here
- Arena released · Undo
- Pitch A is live until 7:30pm

**Empty states:**
- No games yet. Find an arena near you.
- You're all caught up.
- No tournaments near you yet. We'll tell you when one opens.

**Offline:** You're offline. Showing what we saved at 6:12pm. · Reconnect to pay.

**Permissions:**
- Location helps us show arenas near you and check you in when you arrive.
- Camera: Let ARENA use your camera to post from the pitch.

## Localisation readiness
- Leave +40% room in every text container. No truncation of prices, times or status.
- All strings live in `copy/en.ts`, with no inline literals in components (a lint rule).
- Plurals via an ICU-style helper.
