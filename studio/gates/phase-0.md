# Phase 0 gate · Intake · 18 Dec 2026

**What this phase was for:** read everything, study the 66 references and the earlier work, research onboarding, set up the tools and the empty repo, and come back with what changes before we design.

## In five lines
1. The references don't change the Floodlight direction. They sharpen it: one hero number per view, dashed lines for "not yet", lit for "now", glass only on the dock and controls.
2. The earlier 53 screens are a previous round. 41 carry an idea we keep (hour strips on cards, a word on every slot, policy as a deadline). The look is off-brand (lime, purple, orange, blue) and is not reused.
3. The onboarding research says: let people browse before they sign up, ask two questions ("What do you play?", "Where do you play?"), then open Home already filtered with a real "3 games live near you" count. 4 forms become 2 taps.
4. Tools: skills mapped to roles, local models in place (two were useful, the vision model was not), and the empty pnpm + Turborepo monorepo builds and type-checks.
5. Six decisions need you (below). Everything else proceeds on documented defaults.

## What to look at
| Document | Why | Minutes |
|---|---|---|
| `references/SYNTHESIS.md` §1-5 | 8 patterns, how they sharpen Floodlight, the token diff, what drives each of the three tiles | 6 |
| `docs/research/onboarding.md` §4 | The 14 walkthrough changes and the new first-run path | 5 |
| `docs/research/prior-work-audit.md` §5 | The 12 ideas carried from the earlier screens | 4 |
| `docs/SKILL_MAP.md` | Skills → roles, local models and their verdicts | 2 |

## Decisions that need you

| # | Question | Studio recommendation |
|---|---|---|
| 1 | **Browse before sign-up?** Today the kit asks for a phone number right after the walkthrough. The research (Apple's guidelines, Airbnb, Duolingo, ChatGPT) says let people see live courts first and ask for the phone at the first booking, check-in, join or post | **Yes.** Welcome's button becomes **Find a game**. The mock API serves guests; the real one needs a guest endpoint (noted for the backend team) |
| 2 | **Phone + OTP only, no password?** The PRD lists name, email, password, terms. With phone + OTP a password is an extra screen and something to forget | **Yes:** phone → OTP → first name. Email optional, later, in Profile. A terms line under the button, not a checkbox screen |
| 3 | **Which "Sweet" app did you mean?** No app called Sweet with known onboarding exists. We studied **Sweat** (Kayla Itsines); Sweatcoin is the other candidate | Confirm, and we'll add a short pass on the right one if it's neither |
| 4 | **Ask badge: grey or green?** On the 29 Nov call you said green (37:44); Logo Book R2 p6 shows grey | **Grey**, as the book is later and written. Green would make Ask look bookable |
| 5 | **"Court" or "Pitch"?** The earlier screens say Pitch A/B/C; the BRD says court | **Court** is the system word; owners name each one, so "Pitch A" still appears where they typed it |
| 6 | **The 53 earlier screens:** who made them, and is anything in them approved? | We treat them as ideas only. If any are approved, tell us which |

Also from the walkthrough proposal (yes unless you object): the CTA stays chalk during the story and fills live green at the Welcome frame, so the light coming on is the last beat; the user taps the slot in scene 2 instead of a ghost finger; scene 4 ends on one post card, not three; no notification prompt during onboarding.

## Direction tweaks going into Phase 1 (studio calls, logged in `docs/DECISIONS.md`)
- A **line grammar** for chalk lines: dashed = open or not yet (200 m ring before you're inside, TBD bracket slots, empty tiles) · solid = settled · lit green = now. One `border.dash` token.
- **Dot-matrix numerals** only for countdowns (hold clock, "check-in opens in") and the walkthrough, 40 pt up, always with a text label.
- **Brackets in chalk lines**, live green only for the live match and the winner's path. Not gold → green everywhere.
- **Photo above, solid sheet below** for arena detail, booking detail and the owner's booking view.
- **Opaque gradient fades** on photo cards, not blur. Cheaper, and inside the glass rule.
- Glass highlight becomes a **gradient rim** (13-23-40 is the bar). Tested on the map controls in Phase 2.
- Token proposals are a diff in `SYNTHESIS.md` §4; nothing is applied until you pick a tile.

## Tools and setup
| Item | Result |
|---|---|
| Skills | 60+ installed; mapped in `docs/SKILL_MAP.md`. No dedicated interaction-design or creative-director skill; covered by apple-design, hig-foundations, unslop-* and our agents |
| Local models | `qwen2.5:14b` read the call transcript well (4 misattributions, all caught by checking quotes). `gemma3:12b` as a vision model was not usable: 24-93 s per image, timed out 4 times, invented glass. Reference reading stays with Claude. `qwen2.5vl:7b`, `qwen2.5-coder:14b` and `qwen2.5:3b` are downloading for screenshot lint, fixtures and short copy |
| Monorepo | PENDING_SCAFFOLD |
| Backend | Your answer: no backend import; a full demo on mocks, built for a friction-free handover. One typed `ApiClient`, mock adapter default, `http` skeleton mirrors every method, HANDOFF.md per endpoint |

## Coverage check against the 65 screens
- Earlier work covers 36 of 37 mobile screens as frames (no walkthrough, no light theme, no error or permission states).
- Merchant web W01-W16, admin A01-A09 and public PW1-PW3 have nothing prior. We start them from the specs.

## Known gaps
- Path to the project has spaces. Expo Go, Expo web and EAS builds are fine; a local native `expo run:ios` may not be. We'll clone to a no-space path for that if needed.
- The 30 Nov call covers the logo and status colours only; nothing on screens, onboarding, dark mode, glass or merchant mode came from the client's own words. Those stay as kit decisions.
- The animation must be checked on an old Android ("you wouldn't like how this animation come up", 42:17). Planned for the Phase 3 gate with a release build.

## Next: Phase 1 · Direction
`/tiles`: three style tiles on one page, the same four pieces each (arena card, court lanes, checkout bar, Matchday Ticket), dark first, Live Pin on all three. A: faithful Floodlight. B: editorial and poster-led. C: minimal and Apple-calm. You pick one or a mix.
