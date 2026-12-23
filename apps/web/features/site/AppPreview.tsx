"use client";
// The hero's short product animation: Find · Book · Play · Share on the night map, the same stage as the app's
// walkthrough (Stage.tsx) driven by one `progress` value (0 → 4). Here the value plays itself, about 2.3 s a scene,
// twice, then rests on its last frame. It starts a beat after the preview has arrived (its entrance is the last step of
// the page's load sequence), stops while it is off screen or paused, and a step jumps to its scene. Under the pointer the
// map lifts and leans a little (Tilt). Reduced motion: no playing at all; a still frame per step, cross-faded fast.
import { useEffect, useRef, useState } from "react";
import { animate, motion, useMotionValue, useMotionValueEvent, useTransform, type AnimationPlaybackControls, type MotionValue } from "motion/react";
import { en } from "@arena/copy";
import { motion as tokens } from "@arena/tokens";
import { cx } from "@arena/ui-web";
import { lin } from "./anim";
import { Stage } from "./Stage";
import { COPY_AT, END_FRAME, sceneAt } from "./scenes";
import { Tilt, useReduceMotion } from "./motion";
import c from "./app-preview.module.css";

const t = en.comingSoon.preview;
const STEPS = (["find", "book", "play", "share"] as const).map((k) => en.pillars[k].title);

/** Milliseconds per scene on the timeline (the app's own walkthrough takes about 3.2 s). */
const SCENE_MS = 2300;
/** How many times the story plays before it rests. */
const LOOPS = 2;
/** The pause on the last frame before it starts over. */
const HOLD_MS = 2400;
/** A beat between the preview arriving and the map starting. */
const START_AFTER_MS = tokens.duration.enter;
/** A step jumps to the moment its scene begins. */
const SCENE_START = [0, 1, 2, 3] as const;

const EASE = [...tokens.easing.brand] as [number, number, number, number];

export function AppPreview({ className }: { className?: string }) {
  const reduce = useReduceMotion();
  const p = useMotionValue(0);
  const fade = useMotionValue(1);
  const box = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(true);
  const [arrived, setArrived] = useState(false);
  const [mode, setMode] = useState<"playing" | "paused" | "rest">("playing");
  const [nonce, setNonce] = useState(0);
  const [still, setStill] = useState(0);
  const [scene, setScene] = useState(0);
  const loops = useRef(0);
  const first = useRef(true);
  const pending = useRef<number | undefined>(undefined);

  useMotionValueEvent(p, "change", (v) => setScene(Math.min(3, sceneAt(v))));

  // The story waits for the preview to arrive: its entrance is a CSS animation on the figure, held back while the loader
  // plays. No entrance, no wait.
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    let alive = true;
    const done = () => {
      if (alive) setArrived(true);
    };
    const own = el.getAnimations();
    if (!own.length) done();
    else Promise.all(own.map((a) => a.finished)).then(done, done);
    return () => {
      alive = false;
    };
  }, []);

  // Only play while it is on screen.
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(!!e?.isIntersecting), { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  /** Dip the stage out, move the timeline, bring it back: a cut with no hard edge. A jump not yet made stays queued. */
  const dips = useRef<AnimationPlaybackControls[]>([]);
  const dip = (to: number, ms: number) =>
    new Promise<void>((done) => {
      pending.current = to;
      dips.current.push(animate(fade, 0, { duration: ms / 1000, ease: EASE, onComplete: () => {
        pending.current = undefined;
        p.set(to);
        dips.current.push(animate(fade, 1, { duration: ms / 1000, ease: EASE, onComplete: done }));
      } }));
    });

  // Reduced motion: the still frame of the chosen step.
  useEffect(() => {
    if (!reduce) return;
    let alive = true;
    animate(fade, 0, { duration: tokens.duration.feedback / 1000, ease: EASE, onComplete: () => {
      if (!alive) return;
      p.set(END_FRAME[still] ?? 0);
      animate(fade, 1, { duration: tokens.duration.feedback / 1000, ease: EASE });
    } });
    return () => { alive = false; fade.set(1); };
  }, [reduce, still, p, fade]);

  // The story plays itself.
  useEffect(() => {
    if (reduce || mode !== "playing" || !inView || !arrived) return;
    let alive = true;
    let ctl: AnimationPlaybackControls | undefined;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const wait = (ms: number) => new Promise<void>((done) => { timer = setTimeout(done, ms); });
    const play = () => new Promise<void>((done) => {
      const from = p.get();
      ctl = animate(p, 4, { duration: ((4 - from) * SCENE_MS) / 1000, ease: "linear", onComplete: done });
    });
    (async () => {
      if (first.current) {
        first.current = false;
        await wait(START_AFTER_MS);
      }
      while (alive) {
        if (pending.current !== undefined) {
          await dip(pending.current, tokens.duration.change);
          if (!alive) return;
        }
        await play();
        if (!alive) return;
        loops.current += 1;
        if (loops.current >= LOOPS) return setMode("rest");
        await wait(HOLD_MS);
        if (!alive) return;
        pending.current = 0;
      }
    })();
    return () => {
      alive = false;
      ctl?.stop();
      dips.current.forEach((d) => d.stop());
      dips.current = [];
      clearTimeout(timer);
      fade.set(1);
    };
    // `dip` only reads motion values, so it never changes what the effect does.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduce, mode, inView, arrived, nonce, p, fade]);

  const jump = (i: number) => {
    if (reduce) return setStill(i);
    loops.current = 0;
    pending.current = SCENE_START[i] ?? 0;
    setMode("playing");
    setNonce((n) => n + 1);
  };
  const toggle = () => {
    if (mode === "playing") return setMode("paused");
    if (mode === "rest") {
      loops.current = 0;
      pending.current = 0;
    }
    setMode("playing");
    setNonce((n) => n + 1);
  };

  const on = reduce ? still : scene;
  return (
    <figure ref={box} className={cx(c.preview, className)}>
      <Tilt className={c.tilt}>
        <motion.div className={c.stageWrap} style={{ opacity: fade }}>
          <Stage p={p} className={c.stage} />
        </motion.div>
      </Tilt>
      <div className={c.controls}>
        <nav className={c.steps} aria-label={t.steps}>
          {STEPS.map((name, i) => (
            <button key={name} type="button" className={c.step} data-on={on === i || undefined} aria-current={on === i ? "step" : undefined} aria-label={t.stepTo(name)} onClick={() => jump(i)}>
              <Bar p={p} from={i ? (COPY_AT[i - 1] ?? i) : 0} to={COPY_AT[i] ?? i + 1} still={reduce ? (still >= i ? 1 : 0) : undefined} />
              <span className="t-label">{name}</span>
            </button>
          ))}
        </nav>
        {!reduce && (
          <button type="button" className={c.pause} onClick={toggle} aria-label={mode === "playing" ? t.pause : t.play}>
            {mode === "playing" ? (
              <svg width={24} height={24} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
                <path d="M9 6v12M15 6v12" />
              </svg>
            ) : (
              <svg width={24} height={24} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
                <path d="M8 5.5v13l10.5-6.5z" />
              </svg>
            )}
          </button>
        )}
      </div>
      <figcaption className={cx("t-caption", c.caption)}>{t.label} · {t.note}</figcaption>
    </figure>
  );
}

function Bar({ p, from, to, still }: { p: MotionValue<number>; from: number; to: number; still?: number }) {
  const scaleX = useTransform(p, (v) => lin(v, from, to));
  return (
    <span className={c.bar} aria-hidden="true">
      {still === undefined ? <motion.span className={c.barFill} style={{ scaleX }} /> : <span className={c.barFill} style={{ transform: `scaleX(${still})` }} />}
    </span>
  );
}
