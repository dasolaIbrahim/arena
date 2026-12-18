# 13 · Working fast: parallel agents + local Ollama models

## A. Run multiple agents concurrently
The studio works like a real team: **several specialists at once.** Claude Code can launch multiple subagents in parallel (several Task/Agent calls in one message), each with its own context.

**When to fan out (examples):**
- **Phase 0:** reference synthesis (ux-researcher) ‖ onboarding research (ux-researcher #2) ‖ skill inventory (design-systems-engineer) ‖ Ollama setup (local-worker) ‖ monorepo scaffold (frontend-engineer).
- **Phase 1:** three style tiles built by three visual-designer instances at the same time, then one creative-director critique across all three.
- **Phase 2:** tokens ‖ icons and brand package ‖ format and copy packages ‖ mock API and scenarios ‖ the Glass component.
- **Screen phases:** independent screens in parallel (e.g. P13, P18 and P24 at once), with critique and QA agents reviewing finished screens while builders start the next ones.
- **Reviews:** creative-director ‖ design-critic ‖ qa-accessibility ‖ ux-writer on the same screenshots, then merge the findings.

**Rules so parallel work doesn't collide:**
1. **One owner per file or package at a time.** Assign ownership in the plan before fanning out (e.g. agent A owns `packages/tokens`, agent B owns `packages/brand`).
2. For bigger parallel builds, use **git worktrees** (one branch per agent), then merge in order: tokens → brand → ui → screens.
3. Shared contracts (tokens, component APIs, types) are frozen at the start of a parallel batch. Changes go through the design-systems-engineer only.
4. Keep up to ~4–6 agents in flight, so the orchestrator can still review everything.
5. The orchestrator (main session) reviews every agent's output against the DoD before it's merged. Parallel work never skips critique.

## B. Use local Ollama models for every task they can handle
Goal: save cloud tokens and time by giving **bounded, checkable, low-judgement** work to a local model, while Claude keeps the design judgement, architecture and final review.

### Setup (run in Phase 0; ask the user before installing anything)
1. Check: `ollama --version` (Ollama ≥ 0.14 adds the Anthropic-compatible API; any recent version works with the plain HTTP API used below).
2. If it's missing, ask the user once, then install: macOS `brew install ollama` (or download from ollama.com); Linux `curl -fsSL https://ollama.com/install.sh | sh`; Windows: the installer from ollama.com.
3. Start it with `ollama serve` (or the desktop app). Check `curl -s localhost:11434/api/tags`.
4. **Pick models that fit the machine's RAM or VRAM** (check with `sysctl hw.memsize` / `free -g` / `nvidia-smi`). Pull the best that fits:
   - Code and general (≥ 32 GB): a current Qwen coder or Qwen 3.x model (e.g. `qwen2.5-coder:32b`, `qwen3.6:27b`, or whatever is current); 16 GB: a 7–14B coder model.
   - Vision (to describe reference screenshots and check screenshots): a current Qwen-VL / LLaVA-class model (e.g. `qwen2.5vl:7b`).
   - Small and fast (copy variants, JSON fixtures): a 3–8B instruct model.
   - Write the chosen models to `docs/SKILL_MAP.md` under "Local models".
5. Use the helper `scripts/ollama.sh` (in this kit): `scripts/ollama.sh <model> "<prompt>" [file …]` prints the model's answer. `scripts/ollama-vision.sh <model> <image> "<prompt>"` does the same for images.
6. A `local-worker` subagent (`.claude/agents/local-worker.md`) wraps this: it sends a task to Ollama, validates the result, and returns it.

### What goes to the local model (default list)
| Task | Model | Validation before use |
|---|---|---|
| Mock fixtures: Lagos arenas, courts, players, reviews, feed captions, tournaments (JSON) | small or code | zod schema parse + realism spot-check |
| Copy **variants** for empty states, toasts, notifications (Claude picks the final copy) | small | ux-writer review against docs/07 |
| First-pass description of each reference image (before Claude's own look) | vision | Claude confirms against the image |
| Screenshot checks: "Is any text clipped? Any default blue links? Is the primary button in the bottom third?" | vision | flag only; Claude decides |
| Unit-test scaffolding for `format`, `rules`, hooks | code | tests must run and pass |
| Boilerplate: barrel files, story or Kitchen Sink entries, prop tables, typed route stubs | code | `tsc` + lint pass |
| Accessibility labels for list rows and cards (from props) | small | the qa agent reviews |
| Summarising long research pages into notes | general | Claude checks the key claims |
| Commit messages, changelogs, DECISIONS.md entry drafts | small | quick read |
| i18n: Pidgin / Yoruba / Hausa / Igbo **draft** strings for the later locale test (layout-expansion testing only) | general | marked as drafts, never shipped as final |

### What stays with Claude (never delegate)
Design direction, composition and visual judgement, critiques, motion design, architecture and component APIs, business-rule logic (money, refunds, strikes), anything security-sensitive, final copy, merging, and gate reviews.

### Fallback
If Ollama isn't available, the machine is too small, or the local output fails validation twice, do the task with Claude and note it in `docs/SKILL_MAP.md`. **Local models are an accelerator, never a blocker.**
