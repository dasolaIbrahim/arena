# Skill map: which skill to load for which work

The design skills this project uses are in the repo, in **`.claude/skills/`**. Claude Code loads them by itself for anyone who opens the project, so there is nothing to install or look for. The few that can't be published here are listed at the end, with where to get them.

**The rule (MASTER_PROMPT §3):** load the relevant skill(s) before each kind of work, and apply their checklists explicitly in critiques. When skills conflict, this order wins: locked decisions (`CLAUDE.md`) → PRD principles (60fps, low data, sunlight, one thumb, honest money) → design-system docs (`docs/04`, `docs/15`) → skill advice. Anything a skill suggests that the brand bans (gradients, glows, blur, bounce, a second typeface, decorative glass) loses.

## Which skill for which work

| Work | Load | Used by | Phases |
|---|---|---|---|
| Frontend design: any new UI, tiles, components, screens | `frontend-design` · `impeccable-craft` | visual-designer · frontend-engineer | 1-11 |
| Apple design taste: composition, navigation, materials (glass), springs, gestures | `apple-design` (read it before composing any screen) | creative-director · visual · motion | 1-11 |
| Refactoring UI: hierarchy, spacing, colour, depth; every critique | `refactoring-ui` | visual-designer · design-critic | 1-11 |
| Unslop: before every critique and gate | `unslop`, which runs its passes: `unslop-diagnose` · `unslop-direction` · `unslop-layout` · `unslop-surfaces` · `unslop-typography` · `unslop-color` · `unslop-navigation` · `unslop-dataviz` · `unslop-verify` · `unslop-code` · `unslop-figma` · `unslop-principles`; also `charles-unslop` | design-critic · creative-director | 1-11 |
| Graphic design: brand package, walkthrough frames, share cards, posters, typography | `impeccable-craft` · `rampstack-brand-identity` · `rampstack-brand-style-guide` | visual-designer | 2, 3, 10 |
| Motion and animation | `animate` · `animation-vocabulary` · `find-animation-opportunities` · `improve-animations` · `review-animations` · `emil-design-eng`; springs from `apple-design` | motion-designer | 3-11 |
| Interaction design: flows, gestures, states, feedback timing | `apple-design` · `emil-design-eng` · `unslop-navigation` | interaction-designer | 1-9 |
| Layout taste: screen composition, web grids, admin density | `unslop-layout` · `unslop-principles` · `impeccable-craft` | visual-designer | 1-11 |
| Creative direction and design process: phase planning, critiques, gates | `rampstack-brand-discovery` · `unslop-direction`, with `.claude/agents/creative-director.md`, `/critique` and `/gate` | creative-director | every gate |
| Data views: earnings, analytics, heatmaps, KPI tiles | `dataviz` (built into Claude Code) · `unslop-dataviz` | visual · frontend | 7-9 |
| Figma review copies (optional) | the Figma plugin's skills: `figma:figma-use` · `figma:figma-generate-design` · `figma:figma-generate-library` · `figma:figma-design-to-code` · `figma:figma-implement-motion` | visual-designer | any |
| Accessibility: every /qa, contrast, glass legibility | `accessibility-review` | qa-accessibility | 2-11 |
| Code safety: before handoff, and when the mock API swaps to real endpoints | `insecure-defaults` · `sharp-edges`, plus `/code-review` and `/simplify` | frontend-engineer · backend | 11 |
| Quick prototypes and library choices | `prototype` · `pick-ui-library` | frontend-engineer · motion | 2, 3 |

## What's in `.claude/skills/`, and its licence

| Skills | Source | Licence |
|---|---|---|
| `frontend-design` | Anthropic | Apache-2.0 (`LICENSE.txt`) |
| `impeccable-craft` | trimmed from pbakaus/impeccable (instruction files only) | Apache-2.0 |
| `accessibility-review` | anthropics/knowledge-work-plugins | Apache-2.0 |
| `unslop` and its 12 `unslop-*` passes | Bogdan Petrescu | MIT (a `LICENSE` in each folder) |
| `charles-unslop` | Charles Liu, adapted from heydamir/unslop by Damir Sokolovsky | MIT, with the CC BY 4.0 credit kept in its `SKILL.md` and `README.md` |
| `rampstack-brand-identity` · `rampstack-brand-style-guide` · `rampstack-brand-discovery` | RampStack Co. | MIT |
| `apple-design` · `animate` · `animation-vocabulary` · `find-animation-opportunities` · `improve-animations` · `review-animations` · `emil-design-eng` · `prototype` · `pick-ui-library` | Emil Kowalski, github.com/emilkowalski/skills | MIT |
| `refactoring-ui` | Paraphrased from the owner's copy of the book *Refactoring UI* (Adam Wathan and Steve Schoger) | **Private.** No licence to publish: it's here because the repo is private to the team (owner, 23 Dec 2026). Delete the folder before the repo is ever made public (its `NOTICE.md` says the same) |
| `insecure-defaults` · `sharp-edges` | Trail of Bits | CC BY-SA 4.0: keep the credit, and changes to these two folders stay under the same licence |

Keep each skill's licence file with it when you copy or edit it.

## Not in the repo, and where to get them

| Skill | Why it isn't here | Where to get it |
|---|---|---|
| The rest of Emil Kowalski's set (`gestures`, `animate-expo`, `mobile-native` and more) | Not used yet | `npx skills@latest add emilkowalski/skills`, or in Claude Code `/plugin marketplace add emilkowalski/skills`, then `/plugin install emil@emilkowalski` (the repo's README) |
| `hig-foundations` | No licence or source recorded | Apple's Human Interface Guidelines: developer.apple.com/design/human-interface-guidelines |
| `color-accessibility-audit` | Its copy has no licence file | github.com/georgekhananaev/claude-skills-vault |
| `react-bits` | No licence for the catalogue | The components themselves: github.com/DavidHDev/react-bits (check each one's licence) |
| `distilled-aesthetics` | No licence, and it pushes gradients and glows, which the brand bans | Optional; the brand wins |
| `logo-designer` · `remotion-animation` | No source recorded; the logo is final | Not needed |

## Project agents and rituals
- Agents (`.claude/agents/`): creative-director · ux-researcher · interaction-designer · visual-designer · motion-designer · design-systems-engineer · frontend-engineer · ux-writer · qa-accessibility · design-critic · local-worker. They load when Claude Code starts inside this folder.
- Rituals (`.claude/commands/`): /intake · /tiles · /screen · /critique · /qa · /usability · /gate.

## Local models
Bounded tasks (reading, summaries, copy variants, fixtures, proofreading, lint checks) go to local Ollama models on `localhost:11434` through `scripts/ollama.sh` and the `local-worker` agent. Setup and the full rules are in `docs/13` §B (install Ollama from ollama.com; ask before installing anything).

| Use | Model |
|---|---|
| General reading, summaries, copy variants, decision drafts | `qwen2.5:14b` |
| Reasoning-heavy drafting (fixtures with rules, test plans) | `qwen3:14b` |
| Vision: reference descriptions, screenshot lint checks | `qwen2.5vl:7b`, or `gemma3:12b` |
| Code: fixtures, test scaffolds, barrel files, prop tables | `qwen2.5-coder:14b` |
| Small and fast: short copy variants, JSON fixtures, commit messages | `qwen2.5:3b` |

Local output is a draft: validate it (zod, tsc, tests, review) before use. Design judgement, architecture, money logic, final copy and critiques stay with Claude.
