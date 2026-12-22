"use client";
// A number that rolls into place (docs/05 §10), for the web stage: each digit is a column of 0 to 9 that slides,
// starting from the right. Transform only. `t` is 0 → 1; digits roll from `from` (or 0) to `to`; ₦ , m stay put.
import { motion, useTransform, type MotionValue } from "motion/react";
import { cx } from "@arena/ui-web";
import { clamp01, ease } from "./anim";
import st from "./stage.module.css";

const DIGITS = ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9"] as const;
const STAGGER = 0.08;

export function Roll({ to, from, t, className }: { to: string; from?: string; t: MotionValue<number>; className: string }) {
  const chars = to.split("");
  const digitAt = chars.map((ch, i) => (/\d/.test(ch) ? i : -1)).filter((i) => i >= 0);
  return (
    <span className={cx(className, st.roll)}>
      {chars.map((ch, i) => {
        const k = digitAt.indexOf(i);
        if (k < 0) return <span key={i}>{ch}</span>;
        const f = from?.[i];
        return <Digit key={i} from={f && /\d/.test(f) ? Number(f) : 0} to={Number(ch)} order={digitAt.length - 1 - k} count={digitAt.length} t={t} />;
      })}
    </span>
  );
}

function Digit({ from, to, order, count, t }: { from: number; to: number; order: number; count: number; t: MotionValue<number> }) {
  const y = useTransform(t, (v) => {
    const span = 1 - (count - 1) * STAGGER;
    const e = ease(clamp01((v - order * STAGGER) / span));
    return `${-(from + (to - from) * e) * 10}%`;
  });
  return (
    <span className={st.digit}>
      <motion.span className={st.column} style={{ y }}>
        {DIGITS.map((d) => <span key={d}>{d}</span>)}
      </motion.span>
      <span className={st.digitSize}>{to}</span>
    </span>
  );
}
