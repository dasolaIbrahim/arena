"use client";
// A sum whose digits roll up to their value the first time it comes into view, the rightmost first (the counters of
// milastone and spinn; docs/05 §10's rolling digits). The text itself is real and read once by assistive tech.
import type { CSSProperties } from "react";
import { cx } from "@arena/ui-web";
import { useReveal } from "../motion";
import h from "./home.module.css";

const DIGITS = "0123456789".split("");

export function Rolling({ value, className }: { value: string; className?: string }) {
  const [ref, state] = useReveal<HTMLSpanElement>();
  const chars = Array.from(value);
  return (
    <span ref={ref} className={cx(h.rolling, className)} data-reveal={state}>
      <span className="sr-only">{value}</span>
      <span className={h.rollingFaces} aria-hidden="true">
        {chars.map((ch, i) =>
          /\d/.test(ch) ? (
            <span key={i} className={h.rollCol} style={{ "--n": Number(ch), "--k": chars.length - i } as CSSProperties}>
              <span className={h.rollStrip}>{DIGITS.map((d) => <span key={d}>{d}</span>)}</span>
            </span>
          ) : (
            <span key={i}>{ch}</span>
          ),
        )}
      </span>
    </span>
  );
}
