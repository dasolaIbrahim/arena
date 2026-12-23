"use client";
// Content that rises into place as it scrolls into view: opacity and a short rise, on the brand easing, `index` steps
// apart so a row of items arrives in order (the stagger is longer sequences, never slower moves).
import type { CSSProperties, ElementType, ReactNode } from "react";
import { useReveal } from "./useReveal";
import m from "./motion.module.css";

export function Reveal({ as, index = 0, className, children }: { as?: ElementType; index?: number; className?: string; children: ReactNode }) {
  const Tag = (as ?? "div") as ElementType;
  const [ref, state] = useReveal<HTMLElement>();
  const cls = className ? `${m.reveal} ${className}` : m.reveal;
  return (
    <Tag ref={ref} className={cls} data-reveal={state} style={{ "--i": index } as CSSProperties}>
      {children}
    </Tag>
  );
}
