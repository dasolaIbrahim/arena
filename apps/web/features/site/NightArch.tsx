"use client";
// The hero's photograph (owner, 23 Dec 2026, about 07:44, on the dot screen: "this type of background is weird and looks
// like AI slop"). The brand book's own night photography in the brand's own frame: the book's opener (p 3, "The home of
// local sport"), a floodlit court at night, two players in the pool of light, the towers behind, in the Arch, the pin's
// head as a window, "for places" (p 44). Whole, large, upright. No words on it, no scrim; only the app's solid card cuts
// into its lower corner. Decorative, so it has no alt text.
// Its motion is cloned from the owner's lit-stadium reference (extended-moment-826268.framer.app), whose hero is a 3D
// stadium: a still photo takes the place of the scene, and the frame stays put while the picture moves inside it.
//   Enter: the scene comes up out of the dark as the camera settles in (brightness 0.35 → 1, scale 1.2 → 1.1), a beat
//   after the headline, on the brand curve (coming-soon.module.css, lightsOn).
//   Pointer: the camera follows the pointer and settles behind it; the photo pans the other way, 12 px across and 8 px
//   up and down at most, on a 1 s transition. Mouse and pen only.
//   Scroll: the camera dollies in as the page moves; the photo grows a little and drifts while the arch crosses the
//   screen (a CSS view timeline, so it costs no script; .dolly).
// Reduced motion: the photo is there at once, and still.
// It also keeps the page's one load sequence in step with the loader (v3's Ground did this before): the sequence is timed
// in CSS to start when the splash hands over (--seq-at); a tap or key that skips the splash early brings it forward.
import { useEffect, useRef } from "react";
import { SPLASH_TOTAL, cx } from "@arena/ui-web";
import { motion as tokens } from "@arena/tokens";
import { useReduceMotion } from "./motion";
import c from "./coming-soon.module.css";

/** When the splash hands over to the page, from its first frame: the dot lit, plus half its pulse (splash.tsx). */
export const SEQ_AT = SPLASH_TOTAL - tokens.duration.enter;

/** The photo's widths (public/site/PHOTOS.md): about 70 KB for a desktop screen, under 100 KB for a phone's. */
const WIDTHS = [480, 720, 960, 1110] as const;
const srcSet = (type: "avif" | "webp") => WIDTHS.map((w) => `/site/court-floodlight-${w}.${type} ${w}w`).join(", ");
/** The arch's width (coming-soon.module.css): the column on a phone, 400 at most in one column, 300 to 380 beside the words. */
const SIZES = "(max-width: 520px) calc(100vw - 48px), (max-width: 900px) 400px, 380px";

/** The page's sequence animations carry --seq-at in their delay; anything shorter isn't part of the sequence. */
function bringForward(page: HTMLElement) {
  for (const a of page.getAnimations({ subtree: true })) {
    const delay = Number(a.effect?.getTiming().delay ?? 0);
    const now = Number(a.currentTime ?? 0);
    if (delay >= SEQ_AT && now < SEQ_AT) a.currentTime = SEQ_AT;
  }
}

export function NightArch({ className }: { className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReduceMotion();

  // The loader: if it leaves before its time (a tap or a key), the sequence starts now rather than at --seq-at.
  useEffect(() => {
    const page = ref.current?.closest<HTMLElement>(`.${c.page}`);
    const stage = page?.closest<HTMLElement>("[data-splash-stage]");
    if (!page || !stage || stage.getAttribute("data-splash-gate") !== "play" || stage.getAttribute("data-splash") !== "play") return;
    const watch = new MutationObserver(() => {
      if (stage.getAttribute("data-splash") === "play") return;
      bringForward(page);
      watch.disconnect();
    });
    watch.observe(stage, { attributes: true, attributeFilter: ["data-splash"] });
    return () => watch.disconnect();
  }, []);

  // The camera follows the pointer: -1 to 1 across the window, once a frame at most; the CSS turns it into a pan.
  useEffect(() => {
    const el = ref.current;
    if (!el || reduce || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    let raf = 0;
    let x = 0;
    let y = 0;
    const apply = () => {
      raf = 0;
      el.style.setProperty("--pan-x", x.toFixed(3));
      el.style.setProperty("--pan-y", y.toFixed(3));
    };
    const queue = () => {
      if (!raf) raf = requestAnimationFrame(apply);
    };
    const move = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      x = Math.max(-1, Math.min(1, (e.clientX / window.innerWidth) * 2 - 1));
      y = Math.max(-1, Math.min(1, (e.clientY / window.innerHeight) * 2 - 1));
      queue();
    };
    const rest = () => {
      x = 0;
      y = 0;
      queue();
    };
    window.addEventListener("pointermove", move, { passive: true });
    document.documentElement.addEventListener("pointerleave", rest);
    window.addEventListener("blur", rest);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", move);
      document.documentElement.removeEventListener("pointerleave", rest);
      window.removeEventListener("blur", rest);
    };
  }, [reduce]);

  return (
    <div ref={ref} className={cx(c.arch, className)} aria-hidden="true">
      <div className={c.dolly}>
        <div className={c.pan}>
          <picture>
            <source type="image/avif" srcSet={srcSet("avif")} sizes={SIZES} />
            <img className={c.photo} src="/site/court-floodlight-960.webp" srcSet={srcSet("webp")} sizes={SIZES} alt="" width={960} height={1152} decoding="async" fetchPriority="high" />
          </picture>
        </div>
      </div>
    </div>
  );
}
