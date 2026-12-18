# Studio decisions and assumptions log

Locked client decisions are in `CLAUDE.md` and, with the owner's words, in `docs/brain/decisions.md`. This file logs the studio's own calls and defaults, so any of them can be reversed later.

| Date | Decision | Why | Reversible by |
|---|---|---|---|
| 18 Dec 2026 | Project lives at `Dasola - Claude Code Projects 4/arena`, created from `~/Downloads/arena-studio-kit` (identical to the pasted kit) | Owner's convention for client projects | Moving the folder |
| 18 Dec 2026 | The path has spaces. Expo Go, Expo web and EAS cloud builds are fine with that. Local native builds (`expo run:ios`) can break on spaces | Keeping the owner's folder convention | Clone to a no-space path for local native builds |
| 18 Dec 2026 | The 53 floodlight-dark screens are treated as the previous design round: audited for ideas, not used as the direction (they use lime, purple, orange and blue, off the locked palette) | Build from what exists; locked palette wins | Owner says they're approved |
| 18 Dec 2026 | Ollama runs as the desktop app (HTTP on port 11434, CLI not on PATH). No install needed; models pulled through the HTTP API | Already installed | n/a |
| 18 Dec 2026 | pnpm 9 installed globally with npm | Stack needs pnpm | n/a |
| 18 Dec 2026 | Two decision files: owner words in `docs/brain/decisions.md`, studio defaults here | Owner rule (project brain) and kit rule (DECISIONS.md) both apply | n/a |
| 18 Dec 2026 | Backend API: owner said don't import any backend; demo on mocks, hand over without friction. We own the contract in `packages/api` (zod), mock adapter is the default, `http` adapter skeleton mirrors every method | Owner answer at intake (see brain/decisions.md) | Front-end team switches per endpoint |
| 18 Dec 2026 | **The arena is the bookable unit** (owner, gate answer). Types: `Arena` carries its own `slots`, `priceWeekday/Weekend`, `state` and `liveUntil`; no `Court` type, no `courtId`. The UI never shows a court picker. P10 becomes a date strip + one lane of time slots; M04 Today shows the owner's arenas as lanes; W04 "Courts setup" folds into W03 (one arena = one unit); walkthrough scene 2 taps "7pm", not "Court 2 · 7pm" | Owner's product call, conflicts with BRD v1.1 (flagged for the BRD author) | If the backend keeps courts, the `http` adapter maps each court to an arena record (one-court arenas map 1:1). The UI doesn't change |
| 18 Dec 2026 | Walkthrough and first run follow `docs/research/onboarding.md` §4 (14 changes): Find a game → What do you play? → Where do you play? → radar payoff → Home. Phone + OTP at the first account action. `docs/06b` is updated to match in Phase 3's brief | Owner approved browse-first and no password at the gate; the rest went unopposed | Owner |
| 18 Dec 2026 | Reference synthesis token diff (`border.dash`, `scoreDot`, `scoreGhost`, `displayPoster`, gradient glass rim, `lensInset`) stays a proposal until a tile is picked | Kit rule: no token changes before Phase 1 | Tile choice |
