"use client";
// Plays the walkthrough stage's one `progress` value (0 → 4: Find · Book · Play · Share) by itself: it starts when its
// box is on screen, stops while it is off screen or paused, plays `loops` times with a short hold between, then rests
// on the last frame (the night map with its pins). Starting over dips the stage out and draws the map again, so there
// is no hard cut. Reduced motion: never plays; the still last frame.
import { useEffect, useRef, useState, type RefObject } from "react";
import { animate, useMotionValue, type AnimationPlaybackControls } from "motion/react";
import { motion as tokens } from "@arena/tokens";
import { useReduceMotion } from "./motion";

/** The last frame, where the story rests. */
const END = 4;
const EASE = [...tokens.easing.brand] as [number, number, number, number];

export type StoryMode = "playing" | "paused" | "rest";

/** `box` is the element whose visibility decides whether the story plays. */
export function useStory(box: RefObject<HTMLElement | null>, { sceneMs = 2300, loops = 2, holdMs = 2400 }: { sceneMs?: number; loops?: number; holdMs?: number } = {}) {
  const reduce = useReduceMotion();
  const p = useMotionValue(0);
  const fade = useMotionValue(1);
  const [inView, setInView] = useState(false);
  const [mode, setMode] = useState<StoryMode>("playing");
  const [nonce, setNonce] = useState(0);
  const played = useRef(0);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(!!e?.isIntersecting), { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
  }, [box]);

  useEffect(() => {
    if (reduce) p.set(END);
  }, [reduce, p]);

  useEffect(() => {
    if (reduce || mode !== "playing" || !inView) return;
    let alive = true;
    let ctl: AnimationPlaybackControls | undefined;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const wait = (ms: number) => new Promise<void>((done) => { timer = setTimeout(done, ms); });
    const run = (make: (done: () => void) => AnimationPlaybackControls) => new Promise<void>((done) => { ctl = make(done); });
    (async () => {
      while (alive) {
        if (p.get() >= END) {
          // Start over: the finished map dips out, then draws itself again from nothing.
          await run((done) => animate(fade, 0, { duration: tokens.duration.change / 1000, ease: EASE, onComplete: done }));
          if (!alive) return;
          p.set(0);
          fade.set(1);
        }
        await run((done) => animate(p, END, { duration: ((END - p.get()) * sceneMs) / 1000, ease: "linear", onComplete: done }));
        if (!alive) return;
        played.current += 1;
        if (played.current >= loops) {
          setMode("rest");
          return;
        }
        await wait(holdMs);
      }
    })();
    return () => {
      alive = false;
      ctl?.stop();
      clearTimeout(timer);
      fade.set(1);
    };
  }, [reduce, mode, inView, nonce, p, fade, sceneMs, loops, holdMs]);

  const toggle = () => {
    if (mode === "playing") return setMode("paused");
    if (mode === "rest") played.current = 0;
    setMode("playing");
    setNonce((n) => n + 1);
  };

  return { p, fade, mode, toggle, reduce };
}
