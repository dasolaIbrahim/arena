"use client";
// StoryProgress: the walkthrough's progress, one segment per scene (owner, 23 Dec 2026, 02:24: "add walkthrough screen
// after the splash screen"). A segment before the open one is full, the open one fills in a straight line over `duration`
// (autoplay) and says so when it's full, the rest are empty. Without a `duration` the open segment is simply full
// (reduced motion, or a picture of the state). `paused` freezes the fill where it is. With `onPick` each segment is a 44 px
// button that jumps to its scene; the bar itself stays 4 px. Chalk on the quiet line tone, never Signal.
import type { CSSProperties } from "react";
import { cx } from "./cx";
import s from "./story.module.css";

export type StoryProgressProps = {
  total: number;
  /** The open segment, from 0; -1 when nothing has started. */
  current: number;
  /** How long the open segment takes to fill, in ms. Leave out for no autoplay: the open segment is full. */
  duration?: number;
  /** Freeze the fill (hover, focus, a hidden tab). */
  paused?: boolean;
  /** The open segment has filled completely. */
  onDone?: () => void;
  /** Make each segment a button that jumps to its scene. */
  onPick?: (i: number) => void;
  /** The group's name. */
  label: string;
  /** Each segment's name, "Step 2 of 4". */
  itemLabel: (n: number, total: number) => string;
  className?: string;
};

export function StoryProgress({ total, current, duration, paused, onDone, onPick, label, itemLabel, className }: StoryProgressProps) {
  return (
    <div role="group" aria-label={label} className={cx(s.root, paused && s.paused, className)}>
      {Array.from({ length: total }, (_, i) => {
        const open = i === current;
        const fill = (
          <span className={s.bar} aria-hidden="true">
            <span
              className={cx(s.fill, (i < current || (open && !duration)) && s.full, open && !!duration && s.running)}
              style={open && duration ? ({ "--story-ms": `${duration}ms` } as CSSProperties) : undefined}
              onAnimationEnd={open && duration ? (e) => { if (e.target === e.currentTarget) onDone?.(); } : undefined}
            />
          </span>
        );
        const name = itemLabel(i + 1, total);
        return onPick ? (
          <button key={i} type="button" className={s.seg} aria-label={name} aria-current={open ? "step" : undefined} onClick={() => onPick(i)}>{fill}</button>
        ) : (
          <span key={i} className={s.seg} role="img" aria-label={name} aria-current={open ? "step" : undefined}>{fill}</span>
        );
      })}
    </div>
  );
}
