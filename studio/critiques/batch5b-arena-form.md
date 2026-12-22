# Batch 5b critique: W03 Add / edit arena (W04 folded in)

Builder: batch 5b, W03. Date: 22 Dec 2026. Shots: `studio/shots/phase8b/arena-form/` (47, at 1440 × 900, 1024 × 768, 860 and 390 wide).

## What was built

- `/m/arenas/new` and `/m/arenas/[id]` (static params from the owner's three fixture arenas). `?from=<id>` starts a new arena with that venue's details; `?step=price` opens a step.
- One form for both, in six steps: The basics · Where it is · Photos · Hours and price · Rules and policy · Review and submit (Review on an edit).
- W04 is part of the arena: sport, surface, setting, weekday and weekend price per hour, buffer, shortest and longest booking, and (new arena only) how players pay and the cancellation preset.
- States: blank · copied from a venue · draft restored · autosaving · draft saved on this laptop (offline) · draft failed · uploading · upload failed · step errors · rail error markers · review with fixes · sent for review · edit clean · edit dirty · edit invalid · leave guard · saved with Undo · remove (bookings ahead → hide from search; none → remove) · loading · error · offline · not found · pending listing.

## Round 1: the two-column form (before the owner's steps request)

| Pass | Found | Changed |
| --- | --- | --- |
| refactoring-ui | The side column (card, readiness list, actions) ran past 900 px; Submit sat on the fold, Save draft under it | Readiness list 2 × 2 with one-word labels · draft line shrunk · sticky off under 700 px tall. Superseded by the steps |
| refactoring-ui | Dialog on `surface-raised` hid its secondary buttons, which are the same tone | Dialog on `surface-base`, like the kit's BottomSheet |
| refactoring-ui | Emptying the name on an edit showed the "Pitch A" example as if it were the value | Examples only on a new arena |
| refactoring-ui | The upload bar was a sliver (its width resolved against a content-sized grid track) | The veil's column spans the tile; the bar is 120 px, at most 70 % |
| apple-design | Error and offline on an edit dropped the way back | Back link kept above the retry |
| apple-design | "Copied from Legends Court · Undo" stayed up after Submit | Toast hidden on success |
| apple-design | Photo menu: only Remove had an icon, so the labels didn't line up | Every item has one (star · back · chevron · trash), as the other menus do |

## Round 2: steps instead of one long scroll (owner, 22 Dec, 12:22)

"the add arena flow on web should be categorized into steps instead of endless scroll"

- **Rail** (left, sticky under the top bar): a card of six steps, circle markers joined by a thin `line.default` line, the name and one short line under it. The current step sits on `surface-raised` with a Signal marker and a Chalk name; the others are Stone. A finished step shows a check; a step that broke shows an alert and "1 thing to fix" in red. Steps not reached yet are disabled. The draft's state ("Draft saved", "Draft saved on this laptop", "Draft didn't save · Try again") or, on an edit, "Not saved yet · Discard" sits at the foot of the rail.
- **Panel** (right): the step title, the fields, quiet group headings where a step has two groups (Price per hour · Opening hours; Bookings · Payment and refunds) with a divider between them, then the foot: Back (ghost) on the left; Save draft (ghost) and Continue (the one Signal button; Submit for review on the last step) on the right. On an edit, Continue is secondary and Save changes is the Signal button, disabled with "Nothing changed yet".
- **Checks**: Continue checks the step's fields and shows errors inline, focus on the first. The rail goes back to any finished step; going forward through it runs the same checks. An edit moves freely; Save checks everything and opens the first step that needs a fix.
- **Rules and policy** is new: a new arena picks Prepay or Pay at venue, and Flexible, Moderate or Strict with its refund rule beside it ("Full refund up to 24 hours before, then 50%"). An edit shows the current policy and links to Policies, which keeps the change log.
- **Review**: each step in a line or two with Change (Fix, secondary, when something is missing, with the error in red); the card as players see it beside it at the true 4 : 3.4 crop; Remove this arena at the end of an edit.
- **Live card**: under the rail while the window is at least 1280 × 900 (cropped 16 : 10 to fit), and always on Review.
- **Narrow**: under 900 px the rail becomes "Step 2 of 6 · Where it is" and a thin Chalk progress bar.
- **Copy offer**: from a banner over the whole form to one button in The basics' header, "Copy from Legends Court".
- **Toasts**: moving to another step hides the last toast; its Undo would act on a step out of sight.
- **Scroll**: a new step brings the panel's top under the top bar (a shorter step could leave the page scrolled past it) and moves focus to the step title.

## unslop-diagnose (screenshots, then source)

Kind: form (a flow of six steps).
First read: a quiet steps rail and one panel of fields on black, one green button.
Swap test: the rail and panel would hold another product's wizard. What ties it to ARENA is the Night map with the pin and the 200 m check-in ring, the pitch-outline empty card, the arena card preview, the sport chips and the naira prices.

| Tier | Tell | Where | Evidence | Done |
| --- | --- | --- | --- | --- |
| 2 | A card around every form group | Round 1, the whole form | Six `Panel` sections down one page | Gone: one panel per step |
| 2 | Subtitle under everything | Rail | A short line under each step name | Kept: the owner's reference asks for it; lines are 2 to 4 words |
| 3 | Radius drift | Review thumbs · photo tiles · inputs and current step · panels · buttons and chips | `--radius-xs` 8 · `sm` 12 · `md` 16 · `lg` 24 · `pill` | Left: every value is a kit token, one per kind of element |
| 3 | Mixed corner languages | Pill chips and buttons beside rounded-rectangle inputs | `Chip`, `Button` vs `Input`, `Select` | Left: the kit's documented language |

Not tells here: Signal green (the brand's one primary) · the Black canvas and Dugout sidebar (brand, 5a's shell) · Sora 600 on labels, names and buttons (brand type rule) · " · " between list items (owner, 18 Dec) · the line under each step name (owner's reference).
Not checked: light theme (not built) · screen reader pass beyond roles and labels · 1.3× font scale.

## Copy review (local qwen2.5:14b)

The model flagged 16 strings, mostly asking for clipped forms ("Set ₦1,000+", "Changes to Pitch A lost."). Taken: "Name the arena" (verb first) and "6 am to 11 pm every day to start". Kept the rest; they already say what to do next in the voice of docs/07.

## Open

- The shell's Scenarios switcher (5a, bottom right) covers the right end of the panel foot when the foot sits at the bottom of a 900 px window.
- On The basics at 1440 × 900 the foot sits just under the fold (the step is the longest one before the map).
- The card under the rail is cropped 16 : 10 to fit; the true crop is on Review.

First draft: qwen2.5:14b from the build notes (it came back after 22 minutes, the local model shared with other builders). Edited by hand: states list, the copy review, the photo-menu row, the scroll fix and the "Not checked" line added; its one-line summary of what was built replaced with the routes and fields.
