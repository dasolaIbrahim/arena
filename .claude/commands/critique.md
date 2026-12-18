---
description: Studio critique of a screen or component (Creative Director + Red-team Critic). Usage /critique P09
---
Target: $ARGUMENTS
Open the latest screenshots for the target (take them first if they're missing). Use the creative-director agent to score the rubric in docs/10_quality.md, then the design-critic agent for the red-team pass. Load the installed taste skills (Apple design taste, Refactoring UI, unslop, layout taste) and apply their checklists explicitly. Output studio/critiques/$ARGUMENTS-<date>.md with scores, the fix list and the verdict. If ITERATE: apply the fixes, re-shoot and re-score until SHIP.
