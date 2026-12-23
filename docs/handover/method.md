ARENA was not prompted screen by screen. It came out of a kit, a master prompt and a fixed way of working, and the same three can start your next product at the same level. The master prompt and the kit follow as Appendices A and B; this part explains how they work together.

## Start with a kit

Before Claude Code was opened, the owner prepared one folder, generated with Claude in the normal chat interface from prompts in the owner's own words and the project documentation:

- `MASTER_PROMPT.md`: the mission and the process.
- `CLAUDE.md`: the project's memory, with its locked decisions and non-negotiables. Claude Code loads it by itself in every session.
- `docs/00` to `docs/13`: the brief (consolidated from the business requirements), research, a strategy with one creative concept, information architecture and flows, the design system with `tokens.json`, motion, the walkthrough, content and copy, architecture and the API contract, a build plan with phases and gates, a quality rubric, open questions, onboarding research, and how to use agents and local models.
- Specs for 65 screens, the brand (the logo spec and its SVGs), and 66 visual references with a catalogue.
- The studio's roles as subagents (`.claude/agents`) and its rituals as slash commands (`.claude/commands`: `/intake`, `/tiles`, `/screen`, `/critique`, `/qa`, `/usability`, `/gate`), plus helpers for local models.

For the next product, keep the shape and change the content: a new brief, brand, references and screen specs.

## Work in phases, and stop at each gate

Open Claude Code in the folder and paste the master prompt. Claude Code then works phase by phase and stops at a gate after each one, with screenshots and a short summary, for the client's approval.

- **Phase 0, intake.** Read everything, synthesise the references, map the installed skills to studio roles, and scaffold the repository.
- **Phase 1, direction.** Three style tiles built on the same four pieces of UI, each a different reading of the concept (faithful, editorial and poster-led, minimal and calm). The client picks one.
- **Phase 2, foundations.** Tokens, fonts, icons, the brand package, every component in every state in a kitchen sink, a mock API with a scenario switcher, and a design-system site for the team.
- **Phases 3 to 10, the screens**, area by area, each through the studio loop below.
- **Phase 11, polish:** motion, copy, accessibility and performance audits, then the fixes.

## Put every screen through the studio loop

1. **Brief:** read the spec and the references.
2. **Sketch:** a five-line layout intent (hierarchy, the primary action, the signature element).
3. **Build:** tokens only, components from the kit, real copy, mock data through the typed client.
4. **States:** loading, empty, error, offline and the domain states.
5. **Motion.**
6. **Shoot:** a real-size screenshot.
7. **Critique:** a 13-line rubric scored 1 to 5. Anything under 4 is fixed.
8. **Test:** usability walkthroughs with personas, and a QA checklist.
9. **Iterate.**

## Keep it from looking AI-made

- **One concept from the subject's own world.** For ARENA that is Floodlight: a pitch at night, a black ground, chalk lines, and one green light that means "game on". The brand's own posters supply the visual grammar.
- **Restraint.** One accent colour, kept for go and live. One typeface, used decisively, on a small type scale. One easing. Generous spacing. Surfaces that step up in tone instead of outlines, and dividers only for grouping. No gradients, no decorative glass, no emoji icons, no lorem ipsum.
- **Tokens only, and real content.** Lagos arenas, naira amounts and real names, never placeholders.
- **Remove before adding.** Every critique asks what can go: "simplicity is the ultimate sophistication".
- **Judge the render, not the code.** Every screen is checked on a real-size screenshot against the references, and audited against a catalogue of AI tells: a default palette, a row of stat cards leading a page, everything in a card, uniform grids, labels above every heading, decorative numbering, icons in tinted boxes.
- **Load the design rules before each screen.** Here those were Refactoring UI's rules, Apple's design taste and an anti-slop catalogue, installed as Claude Code skills on the studio's machine. They are not in the repository, so install your own equivalents.

## Keep a memory

- Every request goes into `TODO.md` in the client's own words, with the time.
- Every decision goes into `docs/brain/decisions.md` with the client's words and the date.
- The design as it stands goes into `docs/brain/design.md`.

Any session, or any person, can then pick up from the files. Feedback is applied across the whole product, not only on the screen where it was given. When it is meant to last, it becomes a rule in `CLAUDE.md`, as "no gradients anywhere" and "calm screens" did here.

## Move fast without losing the thread

- Independent work runs as parallel agents, with one writer per area.
- Keep the number of agents small. A burst of agents working at full effort can use up a plan's usage limit in an evening, as six did here on 22 December 2026.
- Local models (Ollama) take bounded tasks: first drafts, proofreading and QA reads. Check everything they claim.
- Commits are small and named, and the design-system site is updated with every new component.
