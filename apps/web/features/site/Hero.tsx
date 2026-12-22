"use client";
// The website's hero (PW3): the walkthrough, scroll-linked (docs/06b). The section is tall; inside it the copy and the
// stage stay pinned while the page's scroll moves one `progress` value from Find's end frame (0.8) to Welcome (4).
// On load the first 0.8 plays by itself, so the page opens on a lit map. The headline swaps with the phone's per-word
// mask reveal; four bars under it show where you are and jump to a scene. Reduced motion: no pinning and no scrubbing,
// each scene is a still frame (its end frame), one after another.
import { Fragment, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { animate, motion, useMotionValue, useMotionValueEvent, useScroll, useTransform, type MotionValue } from "motion/react";
import { en } from "@arena/copy";
import { motion as tokens } from "@arena/tokens";
import { cx } from "@arena/ui-web";
import { lin } from "./anim";
import { COPY_AT, END_FRAME, SCENES, SCENE_MS, sceneAt } from "./scenes";
import { Stage } from "./Stage";
import st from "./site.module.css";

const t = en.site.hero;

type Line = { text: string; live?: boolean };
type Frame = { key: string; lines: Line[]; body: string };

/** The four scenes (headline + pillar line, as in the app), then Welcome: the brand line, its last line live. */
const FRAMES: Frame[] = [
  { key: "find", lines: [{ text: en.walkthrough.headline.find }], body: en.pillars.find.line },
  { key: "book", lines: [{ text: en.walkthrough.headline.book }], body: en.pillars.book.line },
  { key: "play", lines: [{ text: en.walkthrough.headline.play }], body: en.pillars.play.line },
  { key: "share", lines: [{ text: en.walkthrough.headline.share }], body: en.pillars.share.line },
  {
    key: "welcome",
    lines: [{ text: en.walkthrough.welcome.line1 }, { text: en.walkthrough.welcome.line2 }, { text: en.walkthrough.welcome.line3, live: true }],
    body: t.welcomeLine,
  },
];
const STEPS = (["find", "book", "play", "share"] as const).map((k) => en.pillars[k].title);

/** Scroll runs the story over the first 90% of the section; the last 10% holds Welcome. */
const RUN = 0.9;
const START = END_FRAME[0] ?? 0.8;

const REDUCE = "(prefers-reduced-motion: reduce)";

/** The reduced-motion setting, false on the server and through hydration, then the real value (no mismatch). */
function useReduceMotion(): boolean {
  return useSyncExternalStore(
    (on) => {
      const m = window.matchMedia(REDUCE);
      m.addEventListener("change", on);
      return () => m.removeEventListener("change", on);
    },
    () => window.matchMedia(REDUCE).matches,
    () => false,
  );
}

export function Hero() {
  return useReduceMotion() ? <StillHero /> : <ScrollHero />;
}

function ScrollHero() {
  const track = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: track, offset: ["start start", "end end"] });
  const intro = useMotionValue(0);
  useEffect(() => {
    const run = animate(intro, 1, { duration: ((SCENE_MS[0] ?? 3200) * START) / 1000, ease: "linear" });
    return () => run.stop();
  }, [intro]);
  const p = useTransform(() => START * intro.get() + Math.min(1, scrollYProgress.get() / RUN) * (SCENES - START));
  const [scene, setScene] = useState(0);
  useMotionValueEvent(p, "change", (v) => setScene(sceneAt(v)));

  // A step jumps to that scene's end frame, on the brand curve.
  const jump = (i: number) => {
    const el = track.current;
    if (!el) return;
    const travel = el.offsetHeight - window.innerHeight;
    const top = el.getBoundingClientRect().top + window.scrollY;
    const target = top + (((END_FRAME[i] ?? i) - START) / (SCENES - START)) * RUN * travel;
    animate(window.scrollY, target, { duration: tokens.duration.reveal / 1000, ease: [...tokens.easing.brand] as [number, number, number, number], onUpdate: (y) => window.scrollTo(0, y) });
  };

  return (
    <section ref={track} className={st.heroTrack} aria-labelledby="hero-title">
      <div className={st.heroPin}>
        <div className={st.heroInner}>
          <div className={st.heroCopy}>
            <h1 id="hero-title" className={st.srOnly}>{en.site.hero.title}</h1>
            <div className={st.frames}>
              {FRAMES.map((f, i) => <Copy key={f.key} frame={f} on={scene === i} />)}
            </div>
            <nav className={st.steps} aria-label={t.steps}>
              {STEPS.map((name, i) => (
                <button key={name} type="button" className={st.step} data-on={scene === i || undefined} aria-current={scene === i ? "step" : undefined} aria-label={t.stepTo(name)} onClick={() => jump(i)}>
                  <Bar p={p} from={i ? (COPY_AT[i - 1] ?? i) : 0} to={COPY_AT[i] ?? i + 1} />
                  <span className="t-label">{name}</span>
                </button>
              ))}
            </nav>
          </div>
          <Stage p={p} className={st.heroStage} />
        </div>
      </div>
    </section>
  );
}

function Bar({ p, from, to }: { p: MotionValue<number>; from: number; to: number }) {
  const scaleX = useTransform(p, (v) => lin(v, from, to));
  return (
    <span className={st.bar} aria-hidden="true">
      <motion.span className={st.barFill} style={{ scaleX }} />
    </span>
  );
}

/** One frame's copy: words rise from a clipped baseline, 40 ms apart; the line follows. All frames stay in the page. */
function Copy({ frame, on }: { frame: Frame; on: boolean }) {
  let n = 0;
  return (
    <div className={st.frame} data-on={on}>
      <h2 className={st.headline}>
        {frame.lines.map((l, li) => (
          <span key={li} className={cx(st.headLine, l.live && st.live)}>
            {l.text.split(" ").map((w, wi) => (
              <Fragment key={wi}>
                {wi > 0 && " "}
                <span className={st.mask}>
                  <span className={st.word} style={{ "--i": n++ } as never}>{w}</span>
                </span>
              </Fragment>
            ))}
          </span>
        ))}
      </h2>
      <p className={st.body}>{frame.body}</p>
    </div>
  );
}

/** Reduced motion: each scene as a still, its end frame, one after another. Nothing pins and nothing scrubs. */
function StillHero() {
  return (
    <section className={st.stills} aria-labelledby="hero-title">
      <h1 id="hero-title" className={st.srOnly}>{en.site.hero.title}</h1>
      {FRAMES.map((f, i) => <Still key={f.key} frame={f} at={END_FRAME[i] ?? i} />)}
    </section>
  );
}

function Still({ frame, at }: { frame: Frame; at: number }) {
  const p = useMotionValue(at);
  return (
    <div className={st.still}>
      <div className={st.heroCopy}>
        <Copy frame={frame} on />
      </div>
      <Stage p={p} className={st.heroStage} />
    </div>
  );
}
