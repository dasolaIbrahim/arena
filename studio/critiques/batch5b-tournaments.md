# Batch 5b · Tournaments (W08 create, W09 manage, the list) · 22 Dec 2026

Shots: `studio/shots/phase8b/tournaments/` (51 shots, 2× scale: every screen and state at 1440×900, the main ones also at 1024×768 and 390 wide). Taken from the dev server with reduced motion on. The first draft of this note came from the local model (qwen2.5:14b), then was checked against the shots and the code.

## What was built

- **/m/tournaments.** The owner's tournaments in two groups, Current and Past. Each row: name · format, dates and arena · a teams meter (or "8 teams" for a draft, "Ojuelegba FC won" when finished) · status as symbol and word · chevron. One green button, "Create tournament". Empty state invites the first one. Unverified owners see one banner with Get verified. Filters by the arena switcher.
- **/m/tournaments/new (W08).** Five steps: Basics · Format · Fee and prize · Bracket · Review. A rail of steps at desktop, a progress bar under 1024 px. Back keeps everything. Each step checks itself, focuses the first bad field and says how many need a look. The draft is kept on this device and comes back with a "Start over" banner. The fee step shows what the owner gets a team after ARENA's 5%. The bracket step previews the draw for a knockout, the matchdays for a league, and the groups with the knockout that follows. Publish goes to the manage page; an unverified owner gets "Sent to ARENA". A rejected tournament opens as "Fix and resubmit" with ARENA's reason.
- **/m/tournaments/[id] (W09).** Tabs: Teams · Fixtures and results · Bracket · Announcements · Analytics. Teams approve, remove (with the refund in naira) and send a payment link, each with Undo. Scores go in where the fixture is; the league table beside it recomputes and the two rows that moved light up. The bracket opens a match in a drawer to score it, and the draw can be shuffled until the first result. Bracket and results can be opened full window and shared. Cancel sits in the More menu. Banners for pending, rejected, draft, cancelled and finished.

## What the passes found and what changed

### Refactoring UI
- The league table squeezed team names to one letter beside the fixtures. Changed: the table keeps a fixed 480 px column, the number columns are 24 to 40 px, form is 64 px; under 1440 px the table moves above the fixtures.
- Fixture rows kept a wide right column for "Full time", "Upcoming" and "Enter score", which pushed names into ellipses. Changed: the result pill is the one control (the score, to edit it · "Enter score" once the match day has come · "vs" before). A live game shows Live and the minute where the kick-off time was. Names fit at 1440.
- Nine green Approved badges in the teams table competed with the one row that needs the owner. Changed: Approved is a quiet tick like Paid; only Waiting keeps a status colour. The phone moved under the team name with the captain, so the table fits at 1024.
- The review step was three separate cards. Changed: one surface, a divider between groups only.
- Typing into a score kept the old value (1 became 12). Changed: the field selects its value on focus.
- After Save the toast came before the row changed. Changed: the editor stays in its saving state until the fixtures and the table have the new score, then focus returns to the result.
- The stepper ticked steps the owner had not opened yet. Changed: a step is ticked once it has been seen and is valid.
- Date and time slid out of line when one showed an error. Changed: the pair aligns to the top.
- The stepper said the unverified notice twice on the review step. Changed: once, in the spec's words, above Submit.

### Apple design
- Copy link was a filled pill beside a bare More button. Changed: both quiet, so the status reads first.
- Cancel was first a tab, then a loud button in the header. Changed: it sits in the More menu and confirms in a drawer with the refund total and a hold.
- Bracket matches had the panel's tone and disappeared. Changed: matches step up one tone, one more on hover.
- The 16-team preview in the stepper cut off the final. Changed: narrower columns in the preview, so the whole draw fits the form.
- Moving between steps left the title under the top bar. Changed: the page goes back to the top.
- Phone width: titles and actions fought for one line. Changed: the title takes the line and the actions sit under it; list rows wrap instead of cutting.

### Unslop diagnosis
Kinds: the list is a collection, the stepper a form and flow, the manage page a work view.
- Tier 1: none. The black canvas, Night green chrome, Signal green on the one main button and live signals, and Sora are brand decisions (docs/15).
- Tier 2: "everything in a card" on the review step, fixed above. Panels elsewhere are the house surface (one tone up, no borders).
- Tier 3: "one highlighted bar" in the sign-ups chart (grey bars, the last one lit, no values). Changed: every bar carries its count; today stays lit. "Badge in every row" in the teams table and "mixed control treatments" in the header, both fixed above.
- Not tells here: " · " between list items (owner rule) · a status symbol and word on every list row (brand rule) · pill buttons beside rounded panels (brand radii).

## Copy
The local model's full review of the `tournamentDesk` block was not usable: it flagged almost every key for "verb first" and suggested placeholders. A second, focused pass over 26 sentences returned 20 OK and 6 fixes. Taken: the name error is now "Use at least 3 letters"; the payout recovery line is now "Fees already paid out to you are taken back from your next payouts." Not taken: the unverified notice (the spec's own words), the empty-state line and the push helper (the rewrites lost meaning). Our own pass changed "Post to participants" to "Send to players" and dropped "a team" after a fee already labelled per team.

## Where we departed from the spec, and why
- Cancel is not a tab. It is in the More menu with a confirmation drawer and a hold, because it is destructive and rare.
- The sport is not picked in the stepper. It comes from the arena, because the arena is the bookable unit (docs/14).
- A league has no Bracket tab; its table sits beside the fixtures instead.
- Scores can be entered only from the match day on.
- The full-window bracket is for looking and sharing; scores are entered in the tab.
- The local model's announcement lines read like headlines and were not used; the seed announcements are hand-written.

## Still open
- Groups format: the stepper previews groups and the knockout after them, but group fixtures and group tables are not built in the manage page.
- Drafts live on this device until the API saves them.
- The static export needs a pool of ids (t_new_1 to t_new_8) for tournaments made in the demo; the real API needs a server route or an id query.
- The share link points at `/phone/tournaments/<id>`; the phone app needs to open that route for a player who arrives from outside.
- To promote to ui-web: the standings table with a form column, form dots, the interactive and full-window bracket, the score editor and a textarea field. Once promoted they need their Floodlight pages (owner rule, 22 Dec).
- The Overview card still reads the old fixtures and links to the list, not to the manage page.
