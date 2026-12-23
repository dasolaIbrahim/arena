# Teams (player app)

Owner, 23 Dec 2026: "yes" to "No screen lets players create or edit a team. Should they be able to, and who pays when a team books?" and "each team should have their own avatar, with either their badge, or an image, or initials". Code: `apps/mobile/src/features/teams/`. Words: `en.teams`. Data and endpoints: `HANDOFF.md` §3, Teams. Format as in `player.md`: Goal · Layout · Primary action · Data · States.

## Screens

| Screen | Route | Goal and layout | Primary action (bottom) |
|---|---|---|---|
| **Your teams** | `/teams` (Menu and Profile → Teams) | See the teams you are in. `TeamRow` per team: avatar 40, name, "Football 5 · 8 players", a "Captain" tag when you lead it | Create a team |
| **Create a team** | `/teams/new` | One form: name (2 to 28), sport (the 7), avatar. A 96 pt preview follows the name and the avatar. Then **Invite your team**: the designed team-invite card, the link, Send the invite, Not now | Create team → Send the invite |
| **Team page** | `/teams/[id]` | Avatar 96, name, sport · count. Members (Captain, Member; you are marked). Upcoming games: slots booked for the team and its next tournament match | Invite (Edit is a quiet button in the top bar, captain only; Leave is the last row, members only) |
| **Edit team** (captain only) | `/teams/[id]/edit` | Rename, sport, avatar, members. A member's row opens an options sheet: **Make captain**, **Remove from team**. **Delete team** is the one red row and opens a danger confirmation | Save changes |
| **Leave** | sheet on the team page | Any member except the captain. "Leave Surulere Stars?" · "You'll need a new invite to come back." | Leave team (Stay) |

## The avatar

One component, `TeamAvatar` (`packages/ui-native/src/teams.tsx`, twin in `packages/ui-web/src/teams.tsx`). Shown in this order: **photo**, else **badge**, else **initials**.
- **Photo:** uploaded, cropped to a square. Web: a file input; phone: a mock picker (TODO(api): `expo-image-picker`, then `POST /teams/:id/avatar`).
- **Badge:** 6 shapes (shield, circle, hexagon, pennant, diamond, arch) on 5 tones, carrying the initials or the sport icon.
- **Initials:** on a solid tone, what a team has when it picks neither. One letter at 24.
- **Tones:** pitch, night, chalk, mint, stone. All AA against their mark. Never Signal (that is live), never red (that is closed and delete). No gradients.
- **Sizes:** 24 (bracket row, checkout chip) · 32 (lists, "You're in as") · 40 (team row, live score) · 64 (share card) · 96 (team page, preview).
- **Create and edit:** a segmented control **Initials · Badge · Photo** under the preview; Badge shows a shape row, a tone row and "Initials / Sport icon"; Photo shows "Add a photo" or "Change photo". Swatches are 56 pt with a check as well as the outline.
- **Where it shows:** the bracket, standings, fixtures and results, live score, teams in a tournament, "You're in as ...", run-tournament rows, my tournaments, the team-invite share card, the checkout team chips, Profile and every team row. Names that are not the player's own teams get the demo's stable avatar (`teamAvatarFor`; TODO(api): the tournament entries carry it).

## Rules
- **Captain:** edits the team, removes members, hands over the captaincy, deletes the team. The captain cannot leave: hand over or delete first.
- **Member:** sees the team, invites, and can leave.
- **Who pays:** the player who books pays the whole slot. At checkout, once a team is chosen, the line under the chips reads "8 players · You pay the whole slot". No split payment. It is the studio default and `docs/11` #16 stays open.
- **Delete** keeps games already booked for the team.

## States (Scenarios sheet, or `?scenario=` on the web)
- **Loading:** `slow_network`: row and page skeletons.
- **Empty:** `new_user` or `empty_everything`: "No teams yet" and **Create a team**.
- **Error:** `server_error`: a message with Retry; a failed save keeps the form and says what went wrong.
- **Offline:** `offline`: the banner, the saved teams, and the network actions off.
- A team made here is kept (localStorage on the web, memory on the phone) and is bookable at checkout straight away.

## Components in the kits
Phone kit (`apps/mobile/src/dev/kit/Teams.tsx`, section "Teams", also in Floodlight's Phone components): `TeamAvatar` (3 kinds, 5 sizes, 6 shapes, 5 tones), `TeamAvatarStack`, the avatar editor, `TeamRow`, `MemberRow`, game rows, the team link, the confirm sheets, empty and loading states, and the tournament pieces with avatars (`Bracket`, `StandingsTable`, `FixtureRow`, `LiveScore`). Web kit (`apps/web/app/kitchen-sink/Teams.tsx`): `TeamAvatar`, and `Bracket` and `StandingsTable` with avatars.
