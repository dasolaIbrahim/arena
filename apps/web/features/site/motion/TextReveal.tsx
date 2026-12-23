"use client";
// A headline that reveals line by line: each line rises out of its own mask, one stagger step after the last.
// `on="load"` plays as soon as the page paints (after `delay` steps); `on="view"` plays when it scrolls into view.
// Reduced motion: the lines simply fade in, together.
import type { CSSProperties, ElementType } from "react";
import { useReveal } from "./useReveal";
import m from "./motion.module.css";

export function TextReveal({ lines, as, id, on = "load", delay = 0, className, lineClassName }: {
  lines: readonly string[]; as?: ElementType; id?: string; on?: "load" | "view"; delay?: number; className?: string; lineClassName?: string;
}) {
  const Tag = (as ?? "h2") as ElementType;
  const [ref, state] = useReveal<HTMLElement>();
  const cls = [m.text, on === "load" ? m.onLoad : m.onView, className].filter(Boolean).join(" ");
  return (
    <Tag ref={on === "view" ? ref : undefined} id={id} className={cls} data-reveal={on === "view" ? state : undefined}>
      {lines.map((line, i) => (
        <span key={i} className={m.mask}>
          <span className={lineClassName ? `${m.line} ${lineClassName}` : m.line} style={{ "--i": delay + i } as CSSProperties}>
            {line}
          </span>
        </span>
      ))}
    </Tag>
  );
}
