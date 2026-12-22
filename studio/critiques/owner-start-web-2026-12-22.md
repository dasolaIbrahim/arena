# Owner start on the web, /m/start (22 Dec 2026)

The owner (13:16): "the merchant onboarding flow for both mobile and web is no where to be found". This is the web half. The phone is built separately. Owner rule from 13:33: "arena owners doesnt need initiator and authorizer". Nothing an owner sends waits for ARENA.

Shots: `studio/shots/phase8b/owner-start/`. There are 39 desktop shots at 1440×900 (`d-…`) and 39 phone-width shots at 390×844 (`m-…`), all from one walk that runs from /m/start, through Overview's setup list, to the first arena published live and Log in. The walk had no page errors. The Floodlight section is in `floodlight-owner-start-1…4.png`.

## What it is

- **One focused page, no dashboard chrome.** It has the ARENA lockup, one quiet action at the top right ("Save and finish later"), and a steps rail beside one panel. The rail reuses the arena form's rail pattern: done (check), now (chalk disc), needs a fix (alert), to do (number).
- **Under 900 px** the rail folds into "Step 2 of 5 · Business" with a thin bar, and the draft time sits on the same line.
- **Account** is a phone and a 6-digit code, with no password. "Log in" is a quiet underlined link. That path is just the code, then straight to /m with "Welcome back, Seyi".
- **Business** asks for the name, venue type (chips), phone and email side by side, and the address. Errors show after blur or Continue, each with an alert icon.
- **NIN** gives format help ("11 digits. Dial \*346# to get yours.") and a live count, then "Checking with NIMC…". The result is one of:
  - "Matched · Seyi Bakare"
  - "No match for that NIN", with a "What to do" block
  - "Couldn't reach NIMC" · Try again
- **ID photo** accepts a drag-drop or "Choose a file", JPEG or PNG only. It shows a preview, with progress drawn on the photo. The check comes back with the upload: the first photo is "Too blurry, try again", the next "Looks good". A wrong type gets "That's a PDF file. Use a JPEG or PNG." A failed upload gets "Upload didn't go through" · Try again · Use another photo.
- **Review** has one row per part, each with Edit. The NIN is masked (•••• •••• 012 · name).
- **Finish sign-up** verifies the owner at once (no review): the pin with its check badge, "YOU'RE VERIFIED", the setup list, then **Add your first arena** (the one green button) and Go to the dashboard.
- **Overview, for a new owner,** shows "Set up your arena", three rows that are done or to do (no "In review"), "2 of 3 done", the next step's button, and Hide (with an Undo toast).
- **Adding the first arena:** publishing puts "Pitch D is live" with View as players see it and Share link. The arena lists first in Arenas as Active, and the setup list goes once all three steps are done.

## Checked against the rules

- **Refactoring UI**:
  - One focal point per step: the single Signal button at the bottom right of the panel.
  - The rail and the draft line are de-emphasised (secondary and tertiary text).
  - Grouping is shown by space, not lines. Panels step up in tone (`surface.base` on the canvas) with no outlines. The only dividers are in the review rows and the setup list, where they group.
  - The form is narrow (640 px) and stays one column on a phone.
- **Apple taste**:
  - The page carries no chrome it doesn't need.
  - The headline is the one display line ("LIST YOUR ARENA", 3 words, capitals).
  - Motion is the brand easing on transform and opacity: the step body rises 8 px over 250 ms; the drop zone scales 1.01 while a file is over it; the progress bars use scaleX. Everything has a reduced-motion path.
- **Unslop**:
  - No eyebrow labels and no boxed icons.
  - No card grid: one panel at a time.
  - The links are chalk with a quiet underline, not Signal, so the green stays on the one main button.
  - Statuses are always a symbol plus a word (rail markers, "Matched", "Looks good", "Active").
- **Copy**:
  - Copy lives in `en.merchantWeb.ownerStartDesk`. Lists use " · ". There are no exclamation marks.
  - Nothing says pending, review or approval. The arena form's "Submit for review" is now "Publish arena".
  - qwen2.5:14b did a first copy pass. Nothing it suggested was taken: its changes were less plain or wrong. For example, "NIN verification failed" for a network failure would read as a no-match.

## Fixed during this pass

1. **"Picked up where you left off" appeared on a first run.** It showed just after sign-in, because the autosaved draft changed the prop it was read from. It is now read once at mount, and it goes away when the owner moves to another step.
2. **The venue-type error had no alert icon.** The other field errors had one; it does now.
3. **Log in put the "New to ARENA?" link between the field and the button.** The button now sits under the field and the other path sits below it. The account step's "Already on ARENA? Log in" now shows only on the phone step, not on the code step.
4. **At 390 px, "Try again" and "Use another photo" overflowed the page sideways.** The actions now wrap, and the step columns use `minmax(0, 1fr)`.
5. **At 390 px, the resume notice ran to three lines.** It now says "Your draft is back", with no icon. The `Icon` component's inline `display: block` overrode a class, so the icon is now wrapped in a span.
6. **The link buttons' 4 px side padding knocked "Change number" out of line when it wrapped.** That padding is now 0; the 44 px tap height is kept.
7. **New arenas repeated their own name as the venue in the Arenas list.** A missing venue is now left out.
8. **The scenario switcher left the UI at 13:42, so reviewers could not reach the step failures.** A draft saved on the device now opens offline. A link such as `/m/start?scenario=server_error` on a saved draft shows NIMC unreachable and the failed upload; `?scenario=offline` shows "You're offline. Reconnect to submit." With nothing saved, the same links show the page's error and offline states.

## Still open

- **The dashboard isn't new-owner aware beyond Overview's setup list.**
  - When the list is hidden or done, the demo dashboard shows: "3 arenas · 12 bookings today", fixture lanes, and the "All of Legends Court" switcher. The Arenas list does show 4, including the new one.
  - On the phone, `merchant_new` gives a true new-owner state. The web should honour it too; it touches screens outside this brief.
- **The arena form still offers "Copy from Legends Court" to a brand-new owner**, and the Venue field is empty. The business name from the start would be the natural default.
- **"View as players see it" opens a dialog with the preview card.** It isn't the public page yet: a static export has no page for a new arena's slug. The done page also shows the same card beside it, which is a little redundant on a laptop.
- **"Verified · Not yet" (with a clock) on a new arena in Arenas** is the W13 badge column. A clock reads like waiting. Leave it to the W13 builder.
- **The rail's "now" marker doesn't match.** It is chalk in the start and Signal in the arena form. Chalk keeps Signal for the one main action; the arena form should follow.
- **The dashboard itself isn't built for 390 px:** the top bar, the KPI row and the Arenas table overflow. The phone app is the owner's phone surface. The start itself works at 390.
