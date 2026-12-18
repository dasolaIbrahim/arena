---
description: Build one screen end to end with the studio loop. Usage /screen P10
---
Screen: $ARGUMENTS
1. Brief: read its spec in docs/screens/*, plus the relevant docs (04, 05, 07, 08) and references/SYNTHESIS.md.
2. Sketch: the interaction-designer writes the layout intent (hierarchy, primary action, signature element, states, gestures).
3. Build: the frontend-engineer builds it with kit components, tokens and copy only.
4. States: implement every state; wire each to the scenario switcher.
5. Motion: the motion-designer adds the specified motion plus reduce motion.
6. Shoot: screenshots in dark then light (and merchant chrome if relevant) at 375 and 430 (or 1280 and 1440 for web) → studio/shots/.
7. Critique: run /critique $ARGUMENTS; fix everything below 4; re-shoot.
8. QA: run /qa $ARGUMENTS.
9. Log decisions in docs/DECISIONS.md and commit.
