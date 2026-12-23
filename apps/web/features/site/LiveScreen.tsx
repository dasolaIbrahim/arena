"use client";
// LiveScreen: every product screen on the website moves (owner, 23 Dec 2026, about 10:45: "whenever a product screenshot
// is displayed accross the entire website, make sure the screen is animated.. simplicity is key here").
//
// One pattern for the whole site: 2 or 3 stills of one flow, captured from the prototype, played the way the app moves.
// A frame holds; a tap mark presses where the finger goes; the next frame pushes in from the right over the `enter`
// duration on the brand easing while the last one slips a quarter to the left (the app's own push). After the last frame
// it goes back to the first the same way, reversed (the back gesture). Two loops each time it comes into view, then it
// rests on the first frame (WCAG 2.2.2). It pauses under a mouse, off screen and with the tab hidden; under reduced motion
// and on save-data it is the first frame, still, and the others are never fetched. Transform and opacity only.
//
// It draws only the screen, filling its parent's width at the capture's ratio; the caller's device frame stays the caller's.
//   <LiveScreen frames={["find", "book"]} taps={[{ x: 46, y: 55 }]} alt="Find a pitch, then pick a time" />
import { useEffect, useRef, useState } from "react";
import { motion } from "@arena/tokens";
import s from "./live-screen.module.css";

type Tap = { x: number; y: number };

export type LiveScreenProps = {
  /** 2 or 3 stills of one flow, in order: names in public/website/screens (<name>-390/-780.webp, or -960/-1600 with `desktop`). */
  frames: string[];
  /** Where the finger taps on frames[i] to reach frames[i + 1], in % of the screen. */
  taps?: (Tap | null | undefined)[];
  /** One description of the whole flow, for screen readers; empty when the caller describes it, and the screen is then hidden from them. */
  alt: string;
  /** The web screens: 1600 × 1000, in 960 and 1600 widths. */
  desktop?: boolean;
  /** Load the first frame at once (a hero). */
  priority?: boolean;
  sizes?: string;
  className?: string;
};

/** How long each frame is held, in ms: six times the `enter` duration (2.4 s). */
const HOLD = motion.duration.enter * 6;
/** The push. */
const PUSH = motion.duration.enter;
/** The finger presses, and the push starts as it lifts. */
const LIFT = motion.duration.change;
const LOOPS = 2;

const still = (name: string, desktop: boolean) =>
  desktop
    ? { src: `/website/screens/${name}-960.webp`, srcSet: `/website/screens/${name}-960.webp 960w, /website/screens/${name}-1600.webp 1600w` }
    : { src: `/website/screens/${name}-390.webp`, srcSet: `/website/screens/${name}-390.webp 390w, /website/screens/${name}-780.webp 780w` };

export function LiveScreen({ frames, taps = [], alt, desktop = false, priority = false, sizes, className }: LiveScreenProps) {
  const box = useRef<HTMLDivElement>(null);
  const [armed, setArmed] = useState(false);
  const [at, setAt] = useState(0);
  const [from, setFrom] = useState<number | null>(null);
  const [tap, setTap] = useState<{ i: number; n: number } | null>(null);
  const live = useRef({ frames, taps });
  useEffect(() => { live.current = { frames, taps }; });
  const count = frames.length;

  useEffect(() => {
    const el = box.current;
    if (!el || count < 2) return;
    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData === true;
    if (saveData || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    setArmed(true);

    let cur = 0, loops = 0, timer = 0, presses = 0;
    let seen = false, hover = false, hidden = document.hidden;
    const running = () => seen && !hover && !hidden && loops < LOOPS;

    const go = (next: number) => {
      setFrom(cur);
      setAt(next);
      if (next === 0) loops += 1;
      cur = next;
      timer = window.setTimeout(step, PUSH + HOLD);
    };
    const step = () => {
      if (!running()) { timer = 0; return; }
      const next = cur === count - 1 ? 0 : cur + 1;
      // The finger taps on the way forward; the way back is the back gesture, with no tap.
      const where = next === 0 ? null : live.current.taps[cur];
      if (where) {
        presses += 1;
        setTap({ i: cur, n: presses });
        timer = window.setTimeout(() => go(next), LIFT);
      } else go(next);
    };
    const kick = () => {
      window.clearTimeout(timer);
      timer = running() ? window.setTimeout(step, HOLD) : 0;
    };

    const io = new IntersectionObserver(([e]) => {
      const now = !!e?.isIntersecting;
      // Back in view after it rested: it plays again.
      if (now && !seen && loops >= LOOPS && cur === 0) loops = 0;
      seen = now;
      kick();
    }, { threshold: 0.5 });
    io.observe(el);
    const onVisibility = () => { hidden = document.hidden; kick(); };
    const onEnter = (e: PointerEvent) => { if (e.pointerType === "mouse") { hover = true; kick(); } };
    const onLeave = (e: PointerEvent) => { if (e.pointerType === "mouse") { hover = false; kick(); } };
    document.addEventListener("visibilitychange", onVisibility);
    el.addEventListener("pointerenter", onEnter);
    el.addEventListener("pointerleave", onLeave);
    return () => {
      window.clearTimeout(timer);
      io.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      el.removeEventListener("pointerenter", onEnter);
      el.removeEventListener("pointerleave", onLeave);
    };
  }, [count]);

  /** Where frame i sits: on screen, just pushed off to a side, or out of sight. */
  const pos = (i: number) => {
    if (i === at) return "here";
    if (i === from) return at === 0 && from === count - 1 ? "right" : "left";
    return i < at ? "left-off" : "right-off";
  };
  const shown = armed ? frames : frames.slice(0, 1);
  const where = tap ? taps[tap.i] : null;
  const fit = sizes ?? (desktop ? "(min-width: 64rem) 880px, 92vw" : "(min-width: 64rem) 240px, 56vw");

  // The capture's size, as an empty SVG that sizes the box: a picture's own intrinsic width, there before any frame
  // loads, so a column that shrink-wraps its content holds the screen the way it held a plain <img>. The frames sit over it.
  const W = desktop ? 1600 : 780, H = desktop ? 1000 : 1688;
  return (
    <div ref={box} className={[s.screen, desktop && s.desktop, className].filter(Boolean).join(" ")} role={alt ? "img" : undefined} aria-label={alt || undefined} aria-hidden={alt ? undefined : true}>
      <svg className={s.size} width={W} height={H} viewBox={`0 0 ${W} ${H}`} aria-hidden="true" focusable="false" />
      {shown.map((name, i) => (
        <img
          key={name}
          {...still(name, desktop)}
          width={W}
          height={H}
          sizes={fit}
          alt=""
          className={s.frame}
          data-pos={pos(i)}
          style={{ zIndex: i }}
          loading={i === 0 && priority ? "eager" : "lazy"}
          fetchPriority={i === 0 && priority ? "high" : undefined}
          decoding="async"
          draggable={false}
        />
      ))}
      {tap && where && <span key={tap.n} className={s.tap} style={{ left: `${where.x}%`, top: `${where.y}%` }} aria-hidden="true" />}
    </div>
  );
}
