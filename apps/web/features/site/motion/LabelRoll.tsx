"use client";
// The label roll (nightfold's and oko's nav, "Label (roll)" and "Roll / Label, next"): two copies of a label stacked in
// a one-line window. When the control around it is hovered or focused, the label slides up one line and its copy
// arrives from below, on the change duration and the brand easing. Put it inside a link or a button; the host needs
// nothing else. The copy is hidden from assistive tech. Reduced motion: the label stays put.
import { cx } from "@arena/ui-web";
import m from "./motion.module.css";

export function LabelRoll({ children, className }: { children: string; className?: string }) {
  return (
    <span className={cx(m.roll, className)}>
      <span className={m.rollFace}>{children}</span>
      <span className={m.rollFace} aria-hidden="true">{children}</span>
    </span>
  );
}
