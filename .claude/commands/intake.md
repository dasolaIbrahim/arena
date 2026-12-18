---
description: Phase 0. Ingest the docs and visual references, map the installed design skills to studio roles, and write the synthesis.
---
1. Read CLAUDE.md, MASTER_PROMPT.md, and every file in docs/ and brand/.
2. Skill inventory: list every installed skill (personal and project). Map each to a studio role and phase in docs/SKILL_MAP.md (name → what it's for → when we load it). Flag any expected skill that's missing.
3. Run these **in parallel** (docs/13 §A):
   a. ux-researcher #1: run references/README.md on all 66 images in references/inbox/, starting from references/CATALOG.md (the local-worker can draft the first-pass descriptions with the vision model), and write references/SYNTHESIS.md.
   b. ux-researcher #2: run the onboarding research in docs/12_onboarding_research.md and write docs/research/onboarding.md.
   c. local-worker: check for Ollama; if it's missing, ask the user and install it; pull models that fit the machine; record them in docs/SKILL_MAP.md.
   d. frontend-engineer: scaffold the empty monorepo (no UI yet).
4. Ask the user once: does the backend have an OpenAPI spec or shared types yet? If not, proceed with packages/api types.
5. Start docs/DECISIONS.md with the locked decisions from CLAUDE.md.
6. Stop at the Phase 0 gate: present the reference synthesis, the onboarding research with its proposed walkthrough changes, the skill and local-model map, and any proposed direction tweaks. Ask the client to confirm which "Sweet" app they meant.
