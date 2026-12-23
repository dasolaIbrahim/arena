"use client";
// Splash: ARENA's own reveal for the web (owner, 23 Dec 2026, about 01:59: "arena ownsers web should start from its own
// splash screen"), the brand book's sequence exactly (docs/15 ed. 2 p 59), as the phone's Splash.tsx draws it: the pin
// fades up over 0–250 ms, the wordmark slides in over 500–750 ms, the dot lights at 1000 ms and pulses once, then the
// splash leaves over 400 ms. Black ground, the Chalk lockup, the Signal dot; no gradient, no glow. Total 1.6 s.
// The animations are CSS (splash.module.css) and start with the HTML; this component only decides when the splash
// leaves, lets a tap, click or key skip it, and tells its parent. It is aria-hidden and takes no focus.
//
// The hand-off: with `landOn` (a selector) the lockup shrinks and flies to that element, the page's own lockup, while the
// ground fades; without it the lockup drifts out with the ground (the website's loader). Reduced motion: the logo whole
// and still, the dot lit, then one 200 ms cross-fade. `contained` fills its parent instead of the window (the kit).
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { DOT, LOCKUP, MARK_BOX, PIN_VIEWBOX, PinMark, Wordmark } from "@arena/brand";
import { motion } from "@arena/tokens";
import { cx } from "./cx";
import s from "./splash.module.css";

const { duration: dur, reveal } = motion;
/** The dot pulses once over this long (the brand's 800 ms is the most it may take). */
const PULSE = dur.enter;
/** The splash starts to leave while the dot's pulse settles: the dot lit (1000) + half the pulse (200). */
const LEAVE_AT = reveal.dotOn[0] + PULSE / 2;
const LEAVE = dur.enter;
/** The whole reveal, in ms: 1.6 s. */
export const SPLASH_TOTAL = LEAVE_AT + LEAVE;
/** Reduced motion: the logo whole for a beat, then one cross-fade. */
const REDUCED_HOLD = reveal.dotOn[0] - 200;
const REDUCED_FADE = 200;

type Phase = "play" | "leave" | "skip" | "done";

export type SplashProps = {
  /** The mark's height in px; the lockup follows the book's geometry from it. */
  size?: number;
  /** A selector for the element the lockup lands on as the splash leaves; its height sets the landing size. */
  landOn?: string;
  /** Fill the parent (which must be positioned) instead of the window. */
  contained?: boolean;
  /** The splash starts to leave: `land` flies to the target, `fade` drifts out, `skip` was a tap or a key. */
  onLeave?: (how: "land" | "fade" | "skip") => void;
  /** The splash has gone. */
  onDone?: () => void;
  className?: string;
};

export function Splash({ size = 64, landOn, contained = false, onLeave, onDone, className }: SplashProps) {
  const root = useRef<HTMLDivElement>(null);
  const lockup = useRef<HTMLDivElement>(null);
  const [phase, setPhase] = useState<Phase>("play");
  const [land, setLand] = useState<CSSProperties | null>(null);
  const live = useRef({ landOn, onLeave, onDone });
  useEffect(() => { live.current = { landOn, onLeave, onDone }; });

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let state: Phase = "play";
    let timer = 0;

    const done = () => {
      state = "done";
      setPhase("done");
      live.current.onDone?.();
    };
    const leave = () => {
      state = "leave";
      const sel = live.current.landOn;
      const target = !reduce && sel ? document.querySelector(sel) : null;
      const box = lockup.current;
      if (target && box) {
        const t = target.getBoundingClientRect();
        const l = box.getBoundingClientRect();
        setLand({
          "--land-x": `${t.left + t.width / 2 - (l.left + l.width / 2)}px`,
          "--land-y": `${t.top + t.height / 2 - (l.top + l.height / 2)}px`,
          "--land-k": t.height / l.height,
        } as CSSProperties);
      } else setLand(null);
      setPhase("leave");
      live.current.onLeave?.(target && box ? "land" : "fade");
      timer = window.setTimeout(done, reduce ? REDUCED_FADE : LEAVE);
    };
    const skip = () => {
      if (state !== "play") return;
      window.clearTimeout(timer);
      state = "skip";
      setPhase("skip");
      live.current.onLeave?.("skip");
      timer = window.setTimeout(done, reduce ? REDUCED_FADE : dur.feedback);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Shift" || e.key === "Control" || e.key === "Alt" || e.key === "Meta") return;
      skip();
    };

    // The reveal began with the HTML: if the page took a while to hydrate, leave when the clock says so, not later.
    const elapsed = reduce ? 0 : Number(el.getAnimations({ subtree: true })[0]?.currentTime ?? 0);
    timer = window.setTimeout(leave, Math.max(0, (reduce ? REDUCED_HOLD : LEAVE_AT) - elapsed));

    const target: HTMLElement | Window = contained ? el : window;
    target.addEventListener("pointerdown", skip);
    if (!contained) window.addEventListener("keydown", onKey);
    return () => {
      window.clearTimeout(timer);
      target.removeEventListener("pointerdown", skip);
      window.removeEventListener("keydown", onKey);
    };
  }, [contained]);

  if (phase === "done") return null;

  const C = size / LOCKUP.markC;
  const pinW = (size * MARK_BOX.w) / MARK_BOX.h;
  return (
    <div
      ref={root}
      className={cx(s.root, contained && s.contained, className)}
      style={land ?? undefined}
      data-splash-overlay=""
      data-phase={phase}
      data-land={land ? "to" : "none"}
      aria-hidden="true"
    >
      <div className={s.ground} />
      <div ref={lockup} className={s.lockup} style={{ gap: LOCKUP.gapC * C }}>
        <div className={s.pin} style={{ width: pinW, height: size }}>
          <PinMark size={size} dot="mono" />
          <svg className={s.dot} viewBox={PIN_VIEWBOX} aria-hidden="true" focusable="false">
            <circle className={s.ring} cx={DOT.cx} cy={DOT.cy} r={DOT.r} fill="none" stroke="var(--color-brand-live)" strokeWidth={1} />
            {/* A hair over the pin's own dot, so the chalk edge underneath doesn't ring the green one. */}
            <circle className={s.core} cx={DOT.cx} cy={DOT.cy} r={DOT.r + 0.12} fill="var(--color-brand-live)" />
          </svg>
        </div>
        <div className={s.word}><Wordmark cap={C} /></div>
      </div>
    </div>
  );
}
