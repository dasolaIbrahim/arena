// A five-a-side pitch seen from above, in hairlines: the help centre's one drawing. Court lines are the brand's only
// illustration (docs/website/direction.md §3). Drawn at its own size (400 × 274, a 19 × 13 pitch at 21 units a metre, the
// proportions of the pitch icon) so the strokes are true hairlines. Each line draws itself on once, 75 ms after the last;
// reduced motion shows them at rest. Decorative, so hidden from screen readers. No fill, no gradient, no glow.
import type { CSSProperties } from "react";
import c from "./help.module.css";

const LINES: { tag: "rect" | "path" | "circle"; props: Record<string, string | number> }[] = [
  { tag: "rect", props: { x: 1, y: 1, width: 398, height: 272, rx: 2 } },
  { tag: "path", props: { d: "M200 1V273" } },
  { tag: "circle", props: { cx: 200, cy: 137, r: 44 } },
  { tag: "path", props: { d: "M1 74H74V200H1" } },
  { tag: "path", props: { d: "M1 105H38V168H1" } },
  { tag: "path", props: { d: "M399 74H326V200H399" } },
  { tag: "path", props: { d: "M399 105H362V168H399" } },
];

/** The drawing alone (the kit shows it in a plain box). */
export function CourtDrawing() {
  return (
    <svg viewBox="0 0 400 274" focusable="false" aria-hidden="true" className={c.courtSvg}>
      {LINES.map(({ tag: Tag, props }, i) => (
        <Tag key={i} {...props} pathLength={1} className={c.courtLine} style={{ "--i": i } as CSSProperties} />
      ))}
      <circle cx={200} cy={137} r={2.5} className={c.courtSpot} />
    </svg>
  );
}

/** The drawing placed at the right of the page's head, behind the title and search; a wide laptop and up. */
export function CourtLines() {
  return (
    <div className={c.court} aria-hidden="true">
      <CourtDrawing />
    </div>
  );
}
