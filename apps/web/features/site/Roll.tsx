"use client";
// A number that rolls into place (docs/05 §10), for the web stage. It counts from `from` to `to` as `t` goes 0 → 1, in
// whole steps, and every frame is the formatter's own output, so the reader only ever sees a real price or distance
// (23 Dec 2026: a shot caught the old digit columns mid-roll as "₦00,500", a leading zero and a half-turned digit; "the
// roll must never show a malformed value"). Tabular figures, so the digits don't jostle as they change.
import { motion, useTransform, type MotionValue } from "motion/react";
import { cx } from "@arena/ui-web";
import st from "./stage.module.css";

type Props = {
  to: number;
  from?: number;
  /** The count moves in steps of this much (₦50 for a price), and lands on `to` exactly. */
  step?: number;
  format: (value: number) => string;
  t: MotionValue<number>;
  className: string;
};

export function Roll({ to, from = 0, step = 1, format, t, className }: Props) {
  const text = useTransform(t, (v) => {
    if (v <= 0) return format(from);
    if (v >= 1) return format(to);
    return format(Math.round((from + (to - from) * v) / step) * step);
  });
  return <motion.span className={cx(className, st.roll)}>{text}</motion.span>;
}
