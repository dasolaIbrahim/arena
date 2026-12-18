# Skill map: installed skills → studio roles and phases

Checked 18 Dec 2026 on the owner's Mac (personal skills in `~/.claude/skills`, the hidden set in `~/.claude/skills/.agents/skills`, plugin skills, and this project's `.claude/agents` and `.claude/commands`). When skills disagree, this order wins: locked decisions → PRD principles (60fps, low data, sunlight, one thumb, honest money) → docs/04 design system → skill advice.

## Expected skills (MASTER_PROMPT §3) and what we use for each

| Expected | Installed skill(s) | Load it when | Role | Phases |
|---|---|---|---|---|
| Frontend design | `frontend-design` · `distilled-aesthetics` · `impeccable-craft` | Any new UI: tiles, components, screens | visual-designer · frontend-engineer | 1-11 |
| Apple design taste | `apple-design` (hidden set: `~/.claude/skills/.agents/skills/apple-design/SKILL.md`, read the file directly) · `hig-foundations` | Composition, navigation, materials (glass), springs, gestures, critique | creative-director · visual · motion | 1-11 |
| Refactoring UI | `refactoring-ui` | Hierarchy, spacing, colour, depth; every critique | visual-designer · design-critic | 1-11 |
| Unslop | `unslop` and its passes: `unslop-diagnose` · `unslop-direction` · `unslop-layout` · `unslop-surfaces` · `unslop-typography` · `unslop-color` · `unslop-navigation` · `unslop-dataviz` · `unslop-verify` · `unslop-principles` · `unslop-code` · `charles-unslop`; agents `unslop-auditor` · `unslop-critic` | Before every critique and gate (anti-generic pass); copy pass at the end of each phase | design-critic · creative-director | 1-11 |
| Graphic design | `impeccable-craft` · `rampstack-brand-identity` · `rampstack-brand-style-guide` · `logo-designer` | Brand package, walkthrough frames, OG images, posters, typography | visual-designer | 2, 3, 10 |
| Motion / animation UI | Hidden set: `animate` · `animation-vocabulary` · `find-animation-opportunities` · `improve-animations` · `review-animations` · `emil-design-eng`; plus `apple-design` (springs), `react-bits` (web motion patterns), `remotion-animation` (gate recordings / promo video only) | Walkthrough, signature moments, transitions, motion coverage checks | motion-designer | 2, 3, 4-11 |
| Interaction design | No dedicated skill. Covered by `apple-design` (gestures, interruptible springs) · `hig-foundations` · `unslop-navigation` | Flows, gestures, states, feedback timing | interaction-designer | 1-9 |
| Layout taste | `unslop-layout` · `unslop-principles` · `impeccable-craft` | Screen composition, web grids, admin density | visual-designer | 1-11 |
| Creative director / design process / design team | No dedicated skill. Covered by `rampstack-brand-discovery` · `unslop-direction` · our `.claude/agents/creative-director.md` and `/critique` + `/gate` | Phase planning, critiques, gates | creative-director | all gates |
| dataviz (built in) | `dataviz` · `unslop-dataviz` | Earnings, analytics, heatmaps, KPI tiles | visual · frontend | 7, 8, 9 |
| Figma (built in) | `figma:figma-use` · `figma:figma-generate-design` · `figma:figma-generate-library` · `figma:figma-design-to-code` · `figma:figma-implement-motion` · `figma:figma-use-motion` | Optional: push key screens to the client's "Arena" file for review | visual-designer | optional at gates |
| Accessibility | `accessibility-review` · `color-accessibility-audit` | Every /qa, contrast checks, glass legibility | qa-accessibility | 2-11 |
| Code safety | `insecure-defaults` · `sharp-edges` · `/code-review` · `/simplify` | Before handoff; mock → http adapter | frontend-engineer | 11 |
| Prototyping helpers | Hidden set: `prototype` · `pick-ui-library` | Quick spikes (e.g. the walkthrough stage) | frontend-engineer · motion | 2, 3 |

**Missing (flagged):** no dedicated interaction-design, layout-taste or creative-director skill. The table above names what covers each. Nothing blocks Phase 1.

## Project agents and rituals
- Agents (`.claude/agents/`): creative-director · ux-researcher · interaction-designer · visual-designer · motion-designer · design-systems-engineer · frontend-engineer · ux-writer · qa-accessibility · design-critic · local-worker. They load when Claude Code starts inside this folder. A session started elsewhere uses general agents with the role file's text pasted in.
- Rituals (`.claude/commands/`): /intake · /tiles · /screen · /critique · /qa · /usability · /gate.

## Local models
Ollama serves on `localhost:11434` from the binary bundled in another project (`…/Projects 4/billionaire-circuit/.ollama/bin/ollama serve`, running since 24 Nov, models stored in `billionaire-circuit/.ollama/models`). The `ollama` command isn't on PATH, so `scripts/ollama.sh` and `scripts/ollama-vision.sh` use the HTTP API, and models are pulled with `POST /api/pull`. Machine: Apple M4 Pro, 24 GB unified memory, so 12-14B models fit one at a time. If that server ever stops, start it from the same binary or install Ollama with Homebrew.

| Use | Model | Status |
|---|---|---|
| General reading, summaries, copy variants, DECISIONS drafts | `qwen2.5:14b` (9.0 GB) | installed |
| Reasoning-heavy drafting (fixtures with rules, test plans) | `qwen3:14b` (9.3 GB) | installed |
| Vision: reference descriptions, screenshot lint checks | `qwen2.5vl:7b` (UI-strong) · fallback `gemma3:12b` (8.2 GB, installed) | qwen2.5vl pulling 18 Dec |
| Code: fixtures, test scaffolds, barrel files, prop tables | `qwen2.5-coder:14b` | pulling 18 Dec |
| Small and fast: short copy variants, JSON fixtures, commit messages | `qwen2.5:3b` | pulling 18 Dec |

Rules (docs/13 §B): local output is a draft. Validate it (zod, tsc, tests, review) before use. Design judgement, architecture, money logic, final copy and critiques stay with Claude. Two failures → Claude does it and notes it here.

## Fallback log
(none yet)
