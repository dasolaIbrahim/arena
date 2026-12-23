---
name: impeccable-craft
description: "Studio-level design craft rules (trimmed from pbakaus/impeccable, Apache-2.0; instruction files only, no CLI, scripts or hooks). Use when designing or critiquing any visual layout: carousels, slides, posters, landing pages. Gives the craft floor (what to verify, what to refuse), layout reasoning (squint test, grouping, rhythm) and typesetting rules."
license: Apache 2.0 (source: github.com/pbakaus/impeccable)
---

Read these before composing a layout, then verify the render against them:

- `reference/craft-floor.md` : the verify list and the refuse list (eyebrows/kickers, section numbers, same-size card grids, gradient text, glass as decoration, hard offset shadows, monospace as costume, glyphs standing in for icons).
- `reference/layout.md` : spatial thesis, squint test, grouping by proximity, rhythm from tight vs generous intervals.
- `reference/typeset.md` : type scale, weight steps, measure, tracking.

Ignore any line that tells you to run `.claude/skills/impeccable/scripts/impeccable ...`; that CLI is not installed here. Replace it with a measured check in the rendered page (bounding boxes, computed font sizes, contrast).
