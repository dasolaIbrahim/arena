"use client";
import { useState } from "react";
import { motion } from "@arena/tokens";
import { StatusSymbol } from "@arena/brand";
import { Button } from "@arena/ui-web";
import s from "../ds.module.css";

const ROWS = [
  ["feedback", "Feedback", "a tap, a toggle"],
  ["change", "Change", "something on screen changes"],
  ["enter", "Enter", "something arrives: a sheet, a card"],
] as const;

/** Each duration on the one brand easing. Press Play to see them side by side. */
export function MotionDemo() {
  const [on, setOn] = useState(false);
  return (
    <div className={s.motion}>
      {ROWS.map(([k, name, line]) => (
        <div key={k} className={s.motionRow}>
          <div className={s.pair}>
            <span className="t-body-strong">{name} · {motion.duration[k]} ms</span>
            <span className={`t-caption ${s.muted}`}>{line}</span>
          </div>
          <div className={s.track} aria-hidden>
            <span className={s.rail} style={{ transform: on ? "translateX(100%)" : "none", transitionDuration: `${motion.duration[k]}ms` }}>
              <span className={s.puck} />
            </span>
          </div>
        </div>
      ))}
      <div className={s.motionFoot}>
        <Button variant="secondary" size="m" onClick={() => setOn((v) => !v)}>Play</Button>
        <span className={s.liveDot}><StatusSymbol status="live" size={24} pulse /> <span className={`t-caption ${s.muted}`}>The live dot: 1 → 1.3 over 800 ms, at most every 2 s</span></span>
      </div>
    </div>
  );
}
