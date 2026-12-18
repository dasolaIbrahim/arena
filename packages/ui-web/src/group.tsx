// Grouping (owner, 18 Dec 2026: "use deviders where there can be functional .. for grouping purposes.. tone down the
// devider color"). A quiet hairline between rows of one list or above a total; never between unrelated blocks, where
// space does the work. Same API as @arena/ui-native.
import { Children, type CSSProperties, type ReactNode } from "react";
import { cx } from "./cx";
import s from "./group.module.css";

/** A quiet hairline. `inset` starts it where the row's text starts. */
export function Divider({ inset = 0, className }: { inset?: number; className?: string }) {
  return <hr className={cx(s.divider, className)} style={inset ? { marginLeft: inset } : undefined} aria-hidden />;
}

/** Rows of one group, a Divider between each. `pad` spaces rows that have no padding of their own. */
export function Rows({ inset = 0, pad = 0, className, children }: { inset?: number; pad?: number; className?: string; children: ReactNode }) {
  const items = Children.toArray(children).filter(Boolean);
  return (
    <div className={cx(s.rows, className)} style={{ "--rows-inset": `${inset}px`, "--rows-pad": `${pad}px` } as CSSProperties}>
      {items.map((child, i) => <div key={i} className={s.row}>{child}</div>)}
    </div>
  );
}
