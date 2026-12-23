"use client";
// The hero's ground (owner, 23 Dec 2026: "lets introduce background effects"), "lights on" made literal: two floodlight
// beams switch on with the page and lean a little toward the pointer. Solid shapes only (the no-gradient rule): each beam
// is one flat low tone, and where the two cross the tone steps up once. No glow, no fade, no mask. Decorative.
// It also keeps the page's one load sequence in step with the loader: the sequence is timed in CSS to start when the
// splash hands over (--seq-at); a tap or key that skips the splash early brings the sequence forward to that moment.
// Mouse and pen only, transform only, on the brand easing. Reduced motion: lit at once, and still.
import { useEffect, useRef } from "react";
import { SPLASH_TOTAL } from "@arena/ui-web";
import { motion as tokens } from "@arena/tokens";
import { useReduceMotion } from "./motion";
import c from "./coming-soon.module.css";

/** When the splash hands over to the page, from its first frame: the dot lit, plus half its pulse (splash.tsx). */
export const SEQ_AT = SPLASH_TOTAL - tokens.duration.enter;

/** The page's sequence animations carry --seq-at in their delay; anything shorter isn't part of the sequence. */
function bringForward(page: HTMLElement) {
  for (const a of page.getAnimations({ subtree: true })) {
    const delay = Number(a.effect?.getTiming().delay ?? 0);
    const now = Number(a.currentTime ?? 0);
    if (delay >= SEQ_AT && now < SEQ_AT) a.currentTime = SEQ_AT;
  }
}

/** The two lamps, above the page (y -40), in the SVG's 0–100 box: each beam's three steps, outer to core. The left one
 *  lights the words, the right one the app; they cross low in the middle. */
const BEAMS = [
  { ox: 12, steps: ["10,-40 14,-40 64,100 14,100", "11,-40 13,-40 56,100 22,100", "11.5,-40 12.5,-40 48,100 30,100"] },
  { ox: 88, steps: ["86,-40 90,-40 92,100 38,100", "87,-40 89,-40 84,100 48,100", "87.5,-40 88.5,-40 76,100 58,100"] },
] as const;

export function Ground() {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReduceMotion();

  // The loader: if it leaves before its time (a tap or a key), the sequence starts now rather than at --seq-at.
  useEffect(() => {
    const page = ref.current?.parentElement;
    const stage = page?.closest<HTMLElement>("[data-splash-stage]");
    if (!page || !stage || stage.getAttribute("data-splash-gate") !== "play") return;
    const watch = new MutationObserver(() => {
      if (stage.getAttribute("data-splash") === "play") return;
      bringForward(page);
      watch.disconnect();
    });
    watch.observe(stage, { attributes: true, attributeFilter: ["data-splash"] });
    return () => watch.disconnect();
  }, []);

  // The lean: the pointer's place in the window, -0.5 to 0.5 on each axis, for the stylesheet.
  useEffect(() => {
    const page = ref.current?.parentElement;
    if (!page || reduce) return;
    let frame = 0;
    let x = 0;
    let y = 0;
    const set = () => {
      frame = 0;
      page.style.setProperty("--gx", x.toFixed(3));
      page.style.setProperty("--gy", y.toFixed(3));
    };
    const move = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      x = e.clientX / window.innerWidth - 0.5;
      y = e.clientY / window.innerHeight - 0.5;
      if (!frame) frame = requestAnimationFrame(set);
    };
    const rest = () => {
      x = 0;
      y = 0;
      if (!frame) frame = requestAnimationFrame(set);
    };
    window.addEventListener("pointermove", move, { passive: true });
    document.documentElement.addEventListener("pointerleave", rest);
    window.addEventListener("blur", rest);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", move);
      document.documentElement.removeEventListener("pointerleave", rest);
      window.removeEventListener("blur", rest);
      page.style.removeProperty("--gx");
      page.style.removeProperty("--gy");
    };
  }, [reduce]);

  return (
    <div ref={ref} className={c.ground} aria-hidden="true">
      <svg className={c.beams} viewBox="0 0 100 100" preserveAspectRatio="none" focusable="false">
        {BEAMS.map((b, i) => (
          <g key={b.ox} className={c.beam} style={{ "--i": i, "--ox": `${b.ox}%` } as never}>
            {b.steps.map((pts) => <polygon key={pts} points={pts} />)}
          </g>
        ))}
      </svg>
    </div>
  );
}
