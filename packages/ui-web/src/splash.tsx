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
//
// The count (owner, 23 Dec 2026, about 10:47: "Website and coming soon page is supposed to have a animated loader screen
// with percentage loading animation under the logo"): with `progress`, a percentage sits under the logo. It follows the
// clock to 90% and finishes when the page has loaded (its fonts and the window's load), so on a quick page 100% lands as
// the dot lights and the reveal keeps its 1.6 s; a slow page holds it no longer than COUNT_MAX. A small inline script counts from the HTML,
// before the page's JavaScript arrives, and the component takes over from the number it reached.
import { useEffect, useRef, useState, useSyncExternalStore, type CSSProperties } from "react";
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

/** On a page that is ready, the count reaches 100% on this clock: as the dot lights. */
const COUNT_CLOCK = reveal.dotOn[0];
/** A slow page holds the count at 90% for no longer than this from the start (the overlay's own failsafe is 3 s). */
const COUNT_MAX = LEAVE_AT * 2;
const COUNT_WAIT = 0.9;
/** How closely the number follows its goal: it eases toward it, never jumps. */
const COUNT_LAG = dur.feedback / 2;

/** The brand easing as a function of time, for the count: the cubic-bezier, solved for x by Newton's method. */
function bezier([x1, y1, x2, y2]: readonly [number, number, number, number]) {
  const cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx;
  const cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by;
  const X = (t: number) => ((ax * t + bx) * t + cx) * t;
  const dX = (t: number) => (3 * ax * t + 2 * bx) * t + cx;
  const Y = (t: number) => ((ay * t + by) * t + cy) * t;
  return (x: number) => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    let t = x;
    for (let i = 0; i < 8; i++) {
      const d = dX(t);
      if (Math.abs(d) < 1e-6) break;
      t = Math.min(1, Math.max(0, t - (X(t) - x) / d));
    }
    return Y(t);
  };
}
const ease = bezier(motion.easing.brand);

/** The page has loaded: its fonts, and the window's load (its scripts, styles and the pictures it doesn't defer). */
function pageReady(): Promise<void> {
  const loaded = document.readyState === "complete" ? Promise.resolve() : new Promise<void>((r) => window.addEventListener("load", () => r(), { once: true }));
  return Promise.all([loaded, document.fonts?.ready]).then(() => undefined);
}

/** Counts from the HTML until the component takes over (it marks the number data-js): the clock's curve, held at 90%. ES5. */
const COUNT_SCRIPT = `(function(){var s=document.currentScript,e=s&&s.previousElementSibling;if(!e)return;var t0=performance.now();function f(){if(!e.isConnected||e.hasAttribute("data-js"))return;var x=Math.min(1,(performance.now()-t0)/${COUNT_CLOCK});e.textContent=Math.floor(${Math.round(COUNT_WAIT * 100)}*(1-Math.pow(1-x,3)))+"%";requestAnimationFrame(f)}requestAnimationFrame(f)})();`;

const noSubscribe = () => () => {};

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
  /** The loading count under the logo, 0 to 100% (the website and coming soon). */
  progress?: boolean;
  className?: string;
};

export function Splash({ size = 64, landOn, contained = false, onLeave, onDone, progress = false, className }: SplashProps) {
  const root = useRef<HTMLDivElement>(null);
  const lockup = useRef<HTMLDivElement>(null);
  const count = useRef<HTMLSpanElement>(null);
  // Only in the server's HTML and its hydration (a page load): the inline count. A client-side mount counts by itself.
  const withScript = useSyncExternalStore(noSubscribe, () => false, () => true);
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
    let frame = 0;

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
      cancelAnimationFrame(frame);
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
    const hold = Math.max(0, (reduce ? REDUCED_HOLD : LEAVE_AT) - elapsed);
    const num = count.current;
    if (!num) timer = window.setTimeout(leave, hold);
    else {
      // The count takes over from the inline script, from the number it reached; the splash leaves at 100%.
      num.setAttribute("data-js", "");
      let shown = (parseInt(num.textContent ?? "", 10) || 0) / 100;
      let ready = false;
      void pageReady().then(() => { ready = true; });
      const start = performance.now();
      const t0 = start - elapsed;
      let last = start;
      const tick = (now: number) => {
        if (state !== "play") return;
        const t = now - t0;
        const clock = ease(t / COUNT_CLOCK);
        const goal = ready || t >= COUNT_MAX ? clock : Math.min(clock, COUNT_WAIT);
        shown += Math.max(0, goal - shown) * Math.min(1, (now - last) / COUNT_LAG);
        last = now;
        if (goal >= 1 && shown > 0.995) shown = 1;
        num.textContent = `${Math.round(shown * 100)}%`;
        if (shown >= 1) {
          timer = window.setTimeout(leave, Math.max(dur.feedback, hold - (now - start)));
          return;
        }
        frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    }

    const target: HTMLElement | Window = contained ? el : window;
    target.addEventListener("pointerdown", skip);
    if (!contained) window.addEventListener("keydown", onKey);
    return () => {
      window.clearTimeout(timer);
      cancelAnimationFrame(frame);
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
      style={{ "--splash-mark": `${size}px`, ...land } as CSSProperties}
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
      {progress && <span ref={count} className={s.count} suppressHydrationWarning>0%</span>}
      {progress && withScript && <script dangerouslySetInnerHTML={{ __html: COUNT_SCRIPT }} />}
    </div>
  );
}
