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
// The loader (owner, 23 Dec 2026: 10:47 "percentage loading animation under the logo"; 11:13 "the loader is too fast.. and
// the loader animation should have a progress bar.. the loader screen should have a simple background effect elemengt of
// surprise"): with `progress`, a hairline bar the lockup's width sits under the logo with the percentage under it. Both
// run on a linear clock to 100% in 2.4 s, held at 90% until the page has loaded (its fonts and the window's load), 4 s at
// most. Behind, the pitch's centre circle and halfway line draw in with them, quiet, in the dark. At 100% the floodlights
// strike on (the surprise: the lines flicker up to the strong line tone, the way stadium lamps catch), and after a beat the
// splash leaves, about 3.4 s in all. One value, --p, drives the bar and the lines. A small inline script counts from the
// HTML, before the page's JavaScript arrives; the component takes over from the number it reached.
import { useEffect, useRef, useState, useSyncExternalStore, type CSSProperties } from "react";
import { DOT, LOCKUP, MARK_BOX, PIN_VIEWBOX, PinMark, WORDMARK, Wordmark } from "@arena/brand";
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

/** The count's clock, linear (the clock under the sponsored board is too): 0 to 100% over six `enter` durations, 2.4 s. */
const COUNT_CLOCK = dur.enter * 6;
/** A slow page holds the count at 90% for no longer than this from the start. */
const COUNT_MAX = dur.enter * 10;
const COUNT_WAIT = 0.9;
/** How closely the number follows its goal: it eases toward it, never jumps. */
const COUNT_LAG = dur.feedback / 2;
/** At 100% the floodlights strike on over `enter`, then a beat (`change`) before the splash leaves. */
const LIGHTS_HOLD = dur.enter + dur.change;

/** The page has loaded: its fonts, and the window's load (its scripts, styles and the pictures it doesn't defer). */
function pageReady(): Promise<void> {
  const loaded = document.readyState === "complete" ? Promise.resolve() : new Promise<void>((r) => window.addEventListener("load", () => r(), { once: true }));
  return Promise.all([loaded, document.fonts?.ready]).then(() => undefined);
}

/** Counts from the HTML until the component takes over (it marks the number data-js): the linear clock, held at 90%, writing
 *  the number and --p on the overlay. ES5. */
const COUNT_SCRIPT = `(function(){var s=document.currentScript,e=s&&s.previousElementSibling,r=e&&e.parentElement;if(!r)return;var g=r.parentElement;if(g&&g.getAttribute("data-splash-gate")==="skip")return;var t0=performance.now();function f(){if(!e.isConnected||e.hasAttribute("data-js"))return;var v=Math.floor(${Math.round(COUNT_WAIT * 100)}*Math.min(1,(performance.now()-t0)/${COUNT_CLOCK * COUNT_WAIT}));e.textContent=v+"%";r.style.setProperty("--p",String(v/100));requestAnimationFrame(f)}requestAnimationFrame(f)})();`;

/** The pitch behind the loader, in a 1600 × 1000 field that covers the screen (the camera over the centre spot): the centre
 *  circle, the halfway line drawn out from it, and the penalty arcs at the far edges. A real pitch's proportions at 22.9
 *  units a metre; every path has a length of 1, so --p draws it. */
const PITCH = [
  "M800 291A209 209 0 0 1 800 709A209 209 0 0 1 800 291",
  "M800 291V-100",
  "M800 709V1100",
  "M-23 333A209 209 0 0 1 -23 667",
  "M1623 333A209 209 0 0 0 1623 667",
];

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
      // The count takes over from the inline script, from the number it reached; at 100% the lights strike, then it leaves.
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
        const clock = Math.min(1, t / COUNT_CLOCK);
        const goal = ready || t >= COUNT_MAX ? clock : Math.min(clock, COUNT_WAIT);
        shown += Math.max(0, goal - shown) * Math.min(1, (now - last) / COUNT_LAG);
        last = now;
        if (goal >= 1 && shown > 0.995) shown = 1;
        num.textContent = `${Math.round(shown * 100)}%`;
        el.style.setProperty("--p", String(shown));
        if (shown >= 1) {
          el.setAttribute("data-lights", "on");
          timer = window.setTimeout(leave, Math.max(LIGHTS_HOLD, hold - (now - start)));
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
  const lockupW = pinW + LOCKUP.gapC * C + WORDMARK.widthC * C;
  return (
    <div
      ref={root}
      className={cx(s.root, contained && s.contained, className)}
      style={{ "--splash-mark": `${size}px`, "--splash-lockup": `${lockupW}px`, ...land } as CSSProperties}
      data-progress={progress ? "" : undefined}
      data-splash-overlay=""
      data-phase={phase}
      suppressHydrationWarning
      data-land={land ? "to" : "none"}
      aria-hidden="true"
    >
      <div className={s.ground} />
      {progress && (
        <svg className={s.pitch} viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
          {PITCH.map((d) => <path key={d} d={d} pathLength={1} />)}
        </svg>
      )}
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
      {progress && <span className={s.bar}><span className={s.fill} /></span>}
      {progress && <span ref={count} className={s.count} suppressHydrationWarning>0%</span>}
      {progress && withScript && <script dangerouslySetInnerHTML={{ __html: COUNT_SCRIPT }} />}
    </div>
  );
}
