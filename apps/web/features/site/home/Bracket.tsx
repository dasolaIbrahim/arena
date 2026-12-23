"use client";
// The tournament bracket, drawn on as it comes into view: eight entries, then four, two and the final, round by round
// (each line grows from where the game came from: scaleX and scaleY only). One path through it is Chalk, the winner's,
// and at its end the Live Pin comes up and its dot lights: the site's one gesture, for the champion.
// Reduced motion, already on screen, or no JavaScript: drawn already.
import type { CSSProperties } from "react";
import { PinMark } from "@arena/brand";
import { cx } from "@arena/ui-web";
import { useReveal } from "../motion";
import h from "./home.module.css";

type Seg = { x: number; y: number; w: number; h: number; d: number; win?: boolean; v?: "down" | "up" };

const R1 = [24, 68, 124, 168, 232, 276, 332, 376];
const M1 = [46, 146, 254, 354];
const M2 = [96, 304];
const FINAL = 200;
const X = [0, 140, 280, 420, 540];
const T = 1.5;

const segs: Seg[] = [
  // Round one: eight entries come in.
  ...R1.map((y, i) => ({ x: X[0]!, y: y - T / 2, w: X[1]! - X[0]!, h: T, d: i % 2 ? 1 : 0, win: i === 2 })),
  // Their pairs meet.
  ...M1.map((m, i) => ({ x: X[1]! - T / 2, y: R1[i * 2]!, w: T, h: m - R1[i * 2]!, d: 2, v: "down" as const, win: i === 1 })),
  ...M1.map((m, i) => ({ x: X[1]! - T / 2, y: m, w: T, h: R1[i * 2 + 1]! - m, d: 2, v: "up" as const })),
  // Round two.
  ...M1.map((m, i) => ({ x: X[1]!, y: m - T / 2, w: X[2]! - X[1]!, h: T, d: 3, win: i === 1 })),
  ...M2.map((m, i) => ({ x: X[2]! - T / 2, y: M1[i * 2]!, w: T, h: m - M1[i * 2]!, d: 4, v: "down" as const })),
  ...M2.map((m, i) => ({ x: X[2]! - T / 2, y: m, w: T, h: M1[i * 2 + 1]! - m, d: 4, v: "up" as const, win: i === 0 })),
  // The semi-finals.
  ...M2.map((m, i) => ({ x: X[2]!, y: m - T / 2, w: X[3]! - X[2]!, h: T, d: 5, win: i === 0 })),
  { x: X[3]! - T / 2, y: M2[0]!, w: T, h: FINAL - M2[0]!, d: 6, v: "down", win: true },
  { x: X[3]! - T / 2, y: FINAL, w: T, h: M2[1]! - FINAL, d: 6, v: "up" },
  // The final.
  { x: X[3]!, y: FINAL - T / 2, w: X[4]! - X[3]!, h: T, d: 7, win: true },
];

export function Bracket({ className }: { className?: string }) {
  const [ref, state] = useReveal<HTMLDivElement>();
  return (
    <div ref={ref} className={cx(h.bracketWrap, className)} data-reveal={state} aria-hidden="true">
      <svg className={h.bracketSvg} viewBox="0 0 600 400" focusable="false">
        {segs.map((s, i) => (
          <rect key={i} x={s.x} y={s.y} width={s.w} height={s.h} rx={T / 2}
            className={cx(h.seg, s.v && h.segV, s.v === "up" && h.segUp, s.win && h.segWin)}
            style={{ "--d": s.d } as CSSProperties} />
        ))}
      </svg>
      <span className={h.champion}><PinMark size={56} /></span>
    </div>
  );
}
