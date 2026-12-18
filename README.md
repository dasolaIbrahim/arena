# ARENA Studio Kit

Everything Claude Code needs to design and build the ARENA front-end prototype like a world-class studio.

## How to use it
1. Create (or open) the repo folder. Copy **everything in this kit** into its root, including the hidden `.claude/` folder.
2. Your 66 visual references are already in `references/inbox/`; add more any time. Optionally, add `references/inbox/notes.md` with a line per image on what you like about it.
3. Open Claude Code in that folder and paste the contents of **`MASTER_PROMPT.md`**. (CLAUDE.md loads automatically.)
4. Claude Code runs Phase 0 (intake + reference synthesis + skill map) and stops at the gate for your review. From then on it works phase by phase and stops for your approval at each gate.

## What's inside
| Path | What |
|---|---|
| `MASTER_PROMPT.md` | The prompt to paste into Claude Code |
| `CLAUDE.md` | Project memory: locked decisions, non-negotiables, rules |
| `docs/00_brief.md` | Consolidated brief from BRD v1.1, the Design PRD, Logo Book R2 and BRD v1.0 |
| `docs/01_research.md` | Lagos context, personas, old-Figma audit, competitive teardown, insights |
| `docs/02_strategy.md` | The "Floodlight" creative concept, anti-goals, decisions on the PRD's open questions |
| `docs/03_ia_and_flows.md` | IA for all 4 surfaces, navigation, 10 critical flows |
| `docs/04_design_system.md` + `tokens/tokens.json` | Colour (contrast-checked), type, space, radius, elevation, the component inventory |
| `docs/05_motion_and_interaction.md` | Motion rules, signature moments, gestures, haptics |
| `docs/06b_walkthrough.md` | The splash + animated walkthrough, scene by scene |
| `docs/screens/` | Specs for all 65 screens (player, merchant mobile, merchant web, admin, public) |
| `docs/07–11` | Copy and voice, architecture and API contract, build plan, quality and testing, open questions |
| `brand/LOGO.md` + `brand/svg/` | The Live Pin spec + redrawn SVGs (mark, 6 status badges × 2 themes, app icon) |
| `.claude/agents/` | 10 studio roles as subagents |
| `.claude/commands/` | Studio rituals: /intake /tiles /screen /critique /qa /usability /gate |
| `references/inbox/` | **The client's 66 visual reference screenshots** |
| `references/CATALOG.md` | The studio's first-pass read of every reference: patterns, where each one lands in ARENA, what to steal, what to avoid |
| `references/README.md` | Reference intake protocol |
| `docs/12_onboarding_research.md` | Brief to research Sweet, Kegel apps and other standout onboarding |
| `docs/13_agents_and_local_models.md` | Running agents concurrently + using local Ollama models |
| `scripts/ollama.sh`, `scripts/ollama-vision.sh` | Helpers for calling local models |

## Client decisions captured
- Dark-mode product (Floodlight default); light is opt-in.
- Logo: the Live Pin direction with its six shoulder status badges.
- An animated, story-led walkthrough.
- Clean, moderate, functional glass (latest-iOS style) on floating chrome only.
- The whole UI has functional, smooth, animated movement.
- Simplicity is the ultimate sophistication (the first principle).
- Agents run concurrently; local Ollama models handle bounded tasks.
- Onboarding research (Sweet, Kegel apps and others) feeds the walkthrough.

Replace `brand/svg/` with Prodoktiv's master files when they arrive (keep the filenames).
