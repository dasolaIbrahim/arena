"use client";
// A content block that rises 16 px and fades in the first time it scrolls into view (the appear pattern most of the
// references share: from almost nothing, a short rise, on the brand curve). `index` staggers blocks in one row by half
// the feedback duration each. Already on screen when the page loads: left as it is. Reduced motion: never hidden.
import type { CSSProperties, ElementType, ReactNode } from "react";
import { cx } from "@arena/ui-web";
import { useReveal } from "./useReveal";
import m from "./motion.module.css";

export function Reveal({ as, index = 0, className, children, ...rest }: { as?: ElementType; index?: number; className?: string; children: ReactNode; id?: string }) {
  const Tag = (as ?? "div") as ElementType;
  const [ref, state] = useReveal<HTMLElement>();
  return (
    <Tag ref={ref} className={cx(m.reveal, className)} data-reveal={state} style={{ "--i": index } as CSSProperties} {...rest}>
      {children}
    </Tag>
  );
}
