# Empty states, every screen (22 Dec 2026)

From the team meeting of 20 Dec 2026 (the owner: "I only added a few empty states. I've not necessarily added … empty state for every possible screen … which is what Tyode noticed"; action item: "add more empty-state designs to the design system").

## The pattern

One pattern for the whole product, web and phone (`EmptyState` in `packages/ui-native` and `packages/ui-web`):

1. A small drawing in court lines, in the quiet line tone (`line.strong`, the icon stroke 1.75). The brand's only illustration is lines (docs/15 §6), so there are five drawings, one per kind of empty, kept in `@arena/icons` (`EMPTY_ART`) and shared by both kits:
   - **pitch**: no games, posts, reviews or money yet (the default, the drawing that was already there)
   - **court**: no free hours, nothing booked today, nothing needs you, all caught up
   - **pin**: no arena, nothing saved, a page that isn't there
   - **map**: nothing matches a search or filter, no arenas in this area
   - **bracket**: tournaments, teams, fixtures, stats
2. The reason, sentence case, no full stop, about six words.
3. At most one short line under it, and at most one way forward. Signal green only when it's the screen's one main action (Share your arena link, Add arena, Create tournament).

Inside a section of a full screen (the arena page's reviews, the Profile's teams), the empty is one quiet line instead, so the page doesn't grow a second focal point.

Shown in Floodlight: phone kit → Empty states (`apps/mobile/src/dev/kit/EmptyStates.tsx`), web components → Empty states (`apps/web/app/design-system/web/EmptyStates.tsx`). Shots: `studio/shots/empty-states-2026-12-22/`.

## Players (phone)

| Screen | Empty when | Before today | Now | Drawing | Where |
|---|---|---|---|---|---|
| P05 Home | no arenas in the area | EmptyState "No arenas here yet" · "Try another area or come back soon." · Try again | same words; the kit drops "Try again" (nothing to retry on an empty area) | map | kit · **gap**: Home.tsx is held by the sponsored builder |
| P05 Home | no next game | the folded widget says "Nothing booked" | unchanged (a widget state, not a screen) | none | product |
| P06/07 Explore | filters match nothing | EmptyState "No arenas match these filters" · Clear filters | same, with the map | map | kit · **gap**: Explore.tsx held |
| P06/07 Explore | a search matches nothing | EmptyState whose title was the whole sentence `Nothing matches "x". Try another area or sport.` | `Nothing matches "x"` · "Try another area or sport." | map | kit · **gap**: Explore.tsx held |
| P09 Arena | no photos | court lines in the hero, "No photos yet" | unchanged | pitch | product |
| P09 Arena | nothing free today | one line, "Nothing free today" | unchanged (a line inside the page) | none | product |
| P09 Arena | no reviews | nothing: "0.0", five empty stars and "See all 0" | one line: "No reviews yet. Be the first after you play." | none | **fixed** (ArenaDetail.tsx) |
| P10 Pick a time | the day is full | a grey line and a small "Try Fri" chip | EmptyState "No free slots on Fri 18 Dec" · Try Sat 19 Dec | court | **fixed** (Times.tsx) |
| P13 Bookings | nothing upcoming | EmptyState "No upcoming games" · Find an arena | unchanged | pitch | product |
| P13 Bookings | nothing played | EmptyState "Nothing played yet" | unchanged | pitch | product |
| P18 Tournaments | none near you | EmptyState, but the line repeated the title ("No tournaments near you yet. We'll tell you…") and Notify me had no handler | "No tournaments near you yet" · "We'll tell you when one opens." · Notify me | bracket | kit · **gap**: tournaments held |
| P20 Your tournaments | none joined | EmptyState "You haven't joined one yet" · See tournaments | same, with the bracket | bracket | kit · **gap**: art only |
| P19/P20 Tournament | no fixtures | a grey line "No fixtures yet" | "No fixtures yet" · "They're drawn when sign-ups close." | bracket | kit · **gap**: tournaments held |
| Tournament stats | games not started | EmptyState titled with the tournament's name | "Stats appear once the games start" | bracket | kit · **gap**: tournaments held |
| P29 Run your tournament | no teams | a grey line "No teams yet. Add them, or send the link." | "No teams yet" · "Add them, or send the link." · Add a team | bracket | kit · **gap**: tournaments held |
| P28 Start a tournament | no arena for the sport | a line, "Decide later" stays | unchanged (inside a form) | none | product |
| P21 Live | nothing posted | EmptyState "Nothing live yet" · Post | unchanged | pitch | product |
| P23 Write a review | not played here | EmptyState titled "Write a review" (not a reason) | "No game here yet" · "You can review after you've played here." · Back | pitch | **fixed** (WriteReview.tsx) |
| P24 Notifications | all read or cleared | EmptyState "You're all caught up." | "You're all caught up" | court | **fixed** (Notifications.tsx) |
| P25 Profile | no teams | the "Your teams" label over nothing | a quiet row, "No teams yet" | none | **fixed** (Profile.tsx) |
| P25 Payment history | no payments | a grey line "No payments yet." | "No payments yet" · "Your first booking shows up here." | pitch | **fixed** (account/sheets.tsx) |
| P25 Reviews you wrote | none written | a blank sheet | "No reviews yet" · "Review an arena after you play." | pitch | **fixed** (account/sheets.tsx) |
| P26 Saved arenas | nothing saved | EmptyState titled "Saved arenas" (not a reason), 9-word line | "Nothing saved yet" · "Tap the heart on any arena." · Find an arena | pin | **fixed** (Saved.tsx) |
| Page not found | a bad link | EmptyState "We can't find that page" | same, with the pin | pin | **fixed** (+not-found.tsx) |
| Onboarding, Menu, Checkout, Confirmed, Check-in, Cancel, Strike | never empty | none | none | none | none |

## Arena owners (phone)

| Screen | Empty when | Before today | Now | Drawing | Where |
|---|---|---|---|---|---|
| M04 Today | no bookings today | EmptyState "No bookings today" · Share your arena link (Signal) | same, with the court | court | kit · **gap**: Today.tsx is being redesigned (the coordinator adds `art="court"`) |
| M04 Today | nothing needs you | one line, "Nothing needs you right now." | "Nothing needs you" · "Nothing late, nothing unpaid." | court | kit · **gap**: Today.tsx held |
| M09 Earnings | no paid booking yet | EmptyState "No earnings yet" | unchanged | pitch | product |
| M10 Alerts | all read | EmptyState "You're all caught up." | "You're all caught up" | court | **fixed** (Alerts.tsx) |
| M08 Payment link | opened without a booking | EmptyState "Pick a booking first" | same, with the court | court | **fixed** (PaymentLink.tsx) |
| Arena chooser / More | an owner with no arenas | nothing (merchant mode isn't reachable without an arena today) | "No arenas yet" · "List your first pitch to start." · List your arena | pin | kit · **note** for the owner sign-up and Add arena builder (More.tsx, Chooser.tsx held) |
| M06 Mark in use, M07 Add booking | the arena is closed that day | the hour lane draws nothing (`SlotPicker` in ui-native booking.tsx) | not changed | none | **gap**: needs a line such as "Closed this day" in `SlotPicker`; left alone because it's shared with the booking flow |

## Arena owners (web dashboard)

All dashboard files are held by other agents today, so every change here is in the Floodlight group only.

| Screen | Empty when | Before today | Kit shows | Drawing | Gap |
|---|---|---|---|---|---|
| W01 Overview | no arenas | the setup checklist (its own design) | not in the kit | none | keep: a first-run checklist beats an empty state here |
| W01 Overview | nothing needs you | one line with a tick | "Nothing needs you" · "Nothing late, nothing unpaid." | court | none (a line is right inside the alerts column) |
| W02 Arenas | none | EmptyState "Add your first arena" · Add arena (Signal) | same | pin | add `art="pin"` |
| W03 Add / edit arena | not found | EmptyState "This arena isn't here" · Back to arenas | not in the kit | pin | add `art="pin"` |
| W05 Availability | no arenas | EmptyState "No arenas to schedule" · Add arena | same | court | add `art="court"` |
| W06 Policies | no arenas | EmptyState "No arenas yet" · Add arena | same | pin | add `art="pin"` |
| W07 Bookings | no arenas | EmptyState with the Arenas words and **no action** | not repeated | pin | add Add arena and `art="pin"` |
| W07 Bookings | nothing that day or week | only the count line says "No bookings this day"; the lanes stay blank | "No bookings this day" | court | put it over the empty lanes |
| W08 Create tournament | no arenas | EmptyState · Add arena | not repeated | pin | add `art="pin"` |
| Tournaments | none | EmptyState "No tournaments yet" · Create tournament (Signal) | same | bracket | add `art="bracket"` |
| W09 Manage | no teams · no fixtures | EmptyStates | same | bracket | add `art="bracket"` |
| W10 Reviews | none · filter matches none · all replied | three EmptyStates | same | pitch · map · court | add the drawings |
| W11 Live feed | nothing posted | EmptyState | same | pitch | none |
| W11 Live feed | nothing at one arena | title "Nothing posted yet" over "Nothing posted at Pitch A yet." (says it twice) | the title and All arenas, no second line | pitch | drop the repeated line |
| W12 Blocked | nobody blocked | EmptyState · Block a player | same | pitch | none |
| W12 Blocked | the player search finds nobody | a grey line "No past player matches that." | "No player matches" · "Try another name or number." | map | use the EmptyState |
| W14 Analytics | no numbers | EmptyState · Add arena | same | pitch | none |
| W15 Payouts | none | EmptyState titled "Payouts" (the page title again) over a 13-word line | "No payouts yet" · "The first lands after an online booking." | pitch | use the new words |
| W16 Settings, chat with ARENA | no messages | a grey line in the thread | "No messages yet" · "Ask us anything." | pitch | optional: a line is fine inside a thread |
| W16 Settings, email players | no past players | a line in the form | not in the kit | none | none |
| W13 Badge, W06 change log, W09 announcements | no payments, changes or posts | one line each | not in the kit | none | none (lines inside a page) |

## Copy

New keys in `packages/copy/src/en.ts`, block `emptyStates` (above the hub). The brief named the block `empty`, but `en.empty` already exists (bookings, caughtUp, tournaments, search), and a second key with that name would not compile. Everything else reuses the screens' own words.
