# 05 · Motion, interaction, haptics

## Client requirement: the entire UI moves
**Every screen and every interaction should have functional, smooth, animated movement.** Nothing appears, disappears or changes state with a hard cut. Motion explains *where things came from, where they went, and what changed*. That is what makes it functional rather than decorative.

**The motion coverage checklist (every screen must tick all of these):**
- [ ] **Enter / exit:** screen transitions use native-stack motion plus content that settles in (a fade and an 8 pt rise, 260 ms). Shared elements carry continuity where it helps: arena card photo → detail hero, slot chip → ticket, pin → peek card.
- [ ] **Touch feedback:** every pressable has a pressed state within 100 ms (scale 0.97 + a tone shift) and springs back. No dead taps.
- [ ] **State changes:** selection, toggles, tabs, segmented controls, chips and status changes all animate (springs). Colour changes cross-fade; they never snap.
- [ ] **Data arrival:** skeletons cross-fade to content; lists stagger in on first load only; numbers roll; Live dots fade in with the floodlight pulse.
- [ ] **Layout changes:** items inserted into or removed from lists use layout animations (Reanimated `LinearTransition` / `FadeIn` / `FadeOut`, with entering/exiting at ≤ 220 ms). Expanding sections animate their reveal.
- [ ] **Scroll:** scroll-linked behaviour where it helps (hero parallax, glass top bar, a tab bar that hides on scroll down in long feeds, sticky headers that compress).
- [ ] **Feedback moments:** success, warning and error each have a motion + haptic pair (see the haptics table).
- [ ] **Empty and error states:** the illustration draws on (chalk-line strokes) once, then rests.
- [ ] **Reduce motion:** every item above has a calmer equivalent.

**Simplicity rule for motion:** one idea per animation, short durations, no bouncing for the sake of it, no motion while the user is reading. Motion should feel like the app is *responding*, not *performing*. (Signature moments are the only place for flourish.)

## Rules
1. **Animate only transform and opacity** (and SVG stroke-dashoffset for chalk lines in hero moments). Never animate layout width or height on lists, or shadows, or blur.
2. **Mobile:** Reanimated worklets on the UI thread, Gesture Handler for gestures, FlashList for lists. **Web:** `motion` (Framer Motion) with `transform` / `opacity`, or CSS transitions.
3. **Three durations (brand book p 53):** 150 ms for feedback, 250 ms for a change, 400 ms for something that enters. The reveal (pin, wordmark, dot) is 1 s in all. The dot's pulse is 800 ms, at most once every 2 s.
4. **One easing for everything:** `cubic-bezier(0.22, 1, 0.36, 1)`. No bounce, no overshoot, no spring. Surfaces the finger moves (sheets, the tab lens, slot drag) follow the finger and settle on the same curve. Progress lines (the hold timer) are linear.
5. **Reduce motion:** pulses stop, slides become 120 ms fades, celebrations become a single fade and scale from 0.98.
6. **Perf budget:** 60fps on a mid-range Android (Moto G / Tecno Camon class). At most 2 concurrent ambient animations on screen. Map markers: only *visible* Live markers pulse, and the pulse is one shared animation value.

## Motion tokens → usage
| Token | Used for |
|---|---|
| `duration.feedback` (150) + `easing.brand` | press (scale 0.97), chip and slot selection, toggles, colour cross-fades |
| `duration.change` (250) + `easing.brand` | the tab-bar lens, segmented thumb, card expand, peek card snap, ticket state changes |
| `duration.enter` (400) + `easing.brand` | sheets, toasts, screen push content fade and slide, markers dropping in, the ticket arriving |
| `duration.pulse` (800) every `duration.pulseEvery` (2000) | the live dot and Live badges only |
| `duration.reveal` (1000) | the logo reveal: pin, then wordmark, then the dot lights |
| `stagger.list` 30 ms, max 6 | first render of lists only; never on scroll or refresh |

(The kit's springs are gone: the brand allows no bounce or overshoot.)

## Signature moments (specify exactly; these make the product feel world-class)

### 1. Floodlight pulse (Live)
The live dot coming on (brand book p 53): the Signal dot scales 1 → 1.3 and back with a fading ring, 800 ms on `easing.brand`, at most once every 2 seconds, and only while something is live. One shared value drives every visible Live element so they breathe in sync, like stadium lights. Reduce motion: the dot stays lit and still, with its "Live" label.

### 2. Map
- Markers drop in on first load: translateY −8 → 0 + opacity, staggered 20 ms by distance from the user, max 12.
- Selecting a marker: the pin scales to 1.15 with `snappy`; the peek card rises with `sheet`. Swiping peek cards pans the map to the matching pin (the camera animates over 420 ms).
- Clusters: tap → the camera zooms and the children spring out from the cluster centre.
- The "Live now" toggle chip on the map filters to green pins; the others fade to 24% (not removed, so the user keeps a sense of place).

### 3. Time picker (SlotPicker)
- The date strip and the lanes are linked: changing the date cross-fades the lane contents (180 ms) and keeps the scroll position.
- Selecting a slot: the chip fills from its centre (scale 0.9 → 1, colour to `go`) with `snappy` + a selection haptic. Selecting a second adjacent slot extends the selection (multi-hour), drawn as one continuous pill.
- The bottom bar's price ticks up with a number roll (digits translateY, 180 ms).

### 4. Checkout hold clock
- "Held for you" appears with the timer in scoreboard numerals. A thin chalk line under the header drains from right to left over 10:00 (one linear animation, so it's cheap).
- At 1:00: the line and digits turn amber, with one warning haptic. At 0:00: the content dims and the "Hold released" card slides up, with **Pick a time again** (if still free) or **See other times**.

### 5. Booking confirmed: Matchday Ticket
- The background goes to ink (in light theme too, for this one moment). The ticket slides up from below with `celebrate` (overshoot ~4%). The perforation line draws on (dashoffset, 420 ms). The time digits roll in. Success haptic.
- One chalk-line confetti burst *only* in Floodlight theme: 12 short court-line segments, transform only, 640 ms, and no repeat.
- Under the ticket: Add to calendar · Directions · Share (WhatsApp first).

### 6. Check-in radar
- A top-down mini map: the venue pin in the centre, a 200 m ring drawn as a dashed chalk circle, and the user's dot positioned by distance (clamped).
- Distance label in scoreboard numerals ("140 m"). When inside the ring, the ring solidifies to green and the CTA enables.
- **HoldButton "Hold to check in"**: the ring fills over 900 ms with haptic ticks every 150 ms; complete → the pin's shoulder badge lights live green with the floodlight pulse, and the screen text becomes "You're live on Pitch A". Success haptic.
- Too far: the ring stays dashed and the message reads "You're 640 m away. Move closer and try again." Never an error-red screen.

### 7. Mode switch (player ⇄ merchant)
A full-screen dark-green wipe from the switch's position (clip as a scaled circle: transform only, using a large circle view scaled 0 → 1, 300 ms, `standard`). The pin mark sits centred at 72 pt for 120 ms, then merchant Today fades in. The reverse uses chalk or ink.

### 8. Pull to refresh
A custom indicator: a small court-line pin that draws its outline as you pull (dashoffset tied to pull distance); on release it spins once.

### 9. Glass behaviours (the only "liquid" motion)
- **Tab-bar lens:** a solid pill behind the active icon slides to the new tab with `spring.snappy`, stretching 8% along its travel direction mid-flight, then settling (scaleX on the lens only).
- **Scroll-in top bar:** the glass layer's opacity goes 0 → 1 over the first 24 pt of scroll; the title cross-fades from large to inline.
- **Peek card / sheet header:** they move with their sheet spring; the glass never animates its blur.
- Reduce Transparency → frosted solid; reduce motion → the lens jumps with a 120 ms fade.

### 10. Number changes
Money and counts animate with a vertical digit roll (each digit translateY, 180 ms, staggered 20 ms from the right). Used for: the price in the bottom bar, the earnings tile, the live count, spots left.

## Gestures
| Gesture | Where |
|---|---|
| Swipe peek cards | Map |
| Drag sheet | Filters, quick add, slot details |
| Long press slot | Picker (details) · Owner Today (actions) |
| Swipe left on an owner booking row | Mark paid · Release · Call |
| Press & hold | Check in · Release the arena · Cancel tournament (destructive owner actions) |
| Pinch / pan | Bracket |
| Double tap | Like (feed) |

## Haptics (expo-haptics)
| Event | Haptic |
|---|---|
| Slot select, chip toggle, tab change | `selectionAsync` |
| Booking confirmed, check-in success, marked paid | `notificationAsync(Success)` |
| Hold < 60 s, too far | `notificationAsync(Warning)` |
| Payment failed, wrong OTP | `notificationAsync(Error)` |
| Hold-to-confirm ticks | `impactAsync(Light)` every 150 ms |

## Feedback timing
- Tap → visual response within 100 ms (pressed state) **always**.
- If an action takes > 400 ms, show inline progress. If > 2 s, show progress text ("Confirming with Paystack…").
- Optimistic: save arena, like, mark paid (with Undo). **Never optimistic:** payment, booking confirmation, refunds (webhook-confirmed only).
