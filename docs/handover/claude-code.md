ARENA was built in Claude Code, and the project is set up for it: the rules load by themselves and the project's memory lives in files, so any session picks up where the last one stopped.

## Open it

1. Install Claude Code: the desktop app, or the command line with `npm install -g @anthropic-ai/claude-code`. Sign in with your Claude account.
2. Open your cloned folder: in the desktop app, open the folder; in a terminal, `cd arena` and run `claude`.
3. `CLAUDE.md` loads by itself. It holds the locked decisions and the rules every change follows: tokens only, every status a symbol and a word, copy in `packages/copy/src/en.ts`, money through `format.naira`, AA contrast, 44 pt targets, no gradients.
4. Start with this message:

> Read docs/brain/README.md, docs/brain/decisions.md, docs/brain/design.md, TODO.md and HANDOFF.md, then tell me where the project stands.

## The project's memory

| File | What it holds |
|---|---|
| `docs/brain/README.md` | Where everything is, and the phase status |
| `docs/brain/decisions.md` | What the owner approved and rejected, with the date and their words |
| `docs/brain/design.md` | The design as it stands |
| `TODO.md` | Every request in the owner's words, open until it is done |
| `HANDOFF.md` | The API contract (Part 7) |

Keep them current. Each new request goes into `TODO.md`, each decision into `decisions.md`, each design change into `design.md`, the same day. The next session, or the next person, starts from them.

## The studio's tools

- **Slash commands** (`.claude/commands/`): `/screen <ID>` takes a screen through the studio loop, `/critique <ID>` scores it on the rubric, `/qa <ID>` runs the checklist, `/usability` walks the personas through the flows, `/gate <N>` prepares a review.
- **Roles** (`.claude/agents/`): creative director, design critic, design-systems engineer, frontend engineer, interaction designer, motion designer, QA and accessibility, UX researcher, UX writer, visual designer, and a local worker that hands tasks to Ollama.
- **Skills** (`.claude/skills/`): the design skills the studio loads before each kind of work: frontend design, Apple design, the unslop passes, motion, brand, accessibility and code safety. `docs/SKILL_MAP.md` says which to load when, with each one's licence; the few that can't be published are listed there with where to get them.
- **Local models**: with Ollama installed, `scripts/ollama.sh <model> "<prompt>" [files]` hands bounded tasks to a model on your machine: first drafts, proofreading, QA reads.
- **Floodlight** (`/design-system`): every token and component. When you add or change a component, add it to both kitchen sinks and rebuild the site.

## Ask it like this

> Wire sign-in to the staging API. Follow HANDOFF.md §2, set NEXT_PUBLIC_API_URL, keep the screens unchanged, run pnpm typecheck, then walk the sign-up flow.

> The backend now serves GET /merchant/referral. Replace the fixture in the referral adapter with the client call, keep the hook's shape, update HANDOFF.md.

> Build W17 from this spec, through /screen, and add its components to both kitchen sinks.
