"use client";
// The owners' web walkthrough (owner, 23 Dec 2026, 02:24: "add walkthrough screen after the splash screen"), "one arena,
// four moments" on one continuous stage (WalkStage). It plays after ARENA's splash and before the first step, in the start's
// own Frame, so the lockup the splash lands on never moves when the walkthrough hands over (Start.tsx).
//   Autoplay about 3.2 s a scene; it waits while the pointer is over the page, while a control has keyboard focus (the
//   headline the splash hands focus to doesn't count), and while
//   the tab is hidden. Skip (top right, in the Frame) leaves at any time. Back and Next step; the four segments jump.
//   Keys: ← → step · Enter next, or List your arena on the last scene · Esc skip. A swipe on the stage steps too.
//   Reduced motion: no autoplay; the stage cross-fades in 150 ms and shows each scene's end state.
//   Screen readers: each scene is read out (aria-live polite); focus sits on the headline when the splash goes, and stays on
//   the Next button, which becomes List your arena on the last scene (the same button, so focus holds).
import Link from "next/link";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type PointerEvent as ReactPointerEvent } from "react";
import { en } from "@arena/copy";
import { Button, StoryProgress, cx } from "@arena/ui-web";
import { SCENES, SCENE_MS } from "./walk-data";
import { WalkStage } from "./WalkStage";
import s from "./walkthrough.module.css";

const W = en.merchantWeb.ownerStartDesk.walkthrough;
const LAST = SCENES - 1;
const REDUCED = "(prefers-reduced-motion: reduce)";
const subscribe = (cb: () => void) => {
  const m = matchMedia(REDUCED);
  m.addEventListener("change", cb);
  return () => m.removeEventListener("change", cb);
};
const useReduced = () => useSyncExternalStore(subscribe, () => matchMedia(REDUCED).matches, () => false);

export function Walkthrough({ onLeave }: { onLeave: (to: "start" | "skip") => void }) {
  const root = useRef<HTMLElement>(null);
  const reduced = useReduced();
  const [scene, setScene] = useState(0);
  const [on, setOn] = useState(false);
  const [fading, setFading] = useState(false);
  const [hover, setHover] = useState(false);
  const [keyFocus, setKeyFocus] = useState(false);
  const [hidden, setHidden] = useState(false);
  const target = useRef(0);
  const timer = useRef(0);
  const swipe = useRef<{ x: number; y: number } | null>(null);
  const last = scene === LAST;

  // The stage begins once the splash has gone (or at once, with no splash), after one painted frame of its hidden state.
  useEffect(() => {
    const stage = root.current?.closest("[data-splash-stage]") ?? null;
    const gone = () => {
      const v = stage?.getAttribute("data-splash");
      return !stage || v === "done" || v === "skip";
    };
    let a = 0;
    let b = 0;
    const begin = () => { a = requestAnimationFrame(() => { b = requestAnimationFrame(() => setOn(true)); }); };
    const watch = new MutationObserver(() => { if (gone()) { watch.disconnect(); begin(); } });
    if (gone()) begin();
    else if (stage) watch.observe(stage, { attributes: true, attributeFilter: ["data-splash"] });
    return () => { watch.disconnect(); cancelAnimationFrame(a); cancelAnimationFrame(b); };
  }, []);

  useEffect(() => {
    const f = () => setHidden(document.hidden);
    f();
    document.addEventListener("visibilitychange", f);
    return () => document.removeEventListener("visibilitychange", f);
  }, []);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const goTo = useCallback((i: number) => {
    if (i < 0 || i > LAST || i === target.current) return;
    target.current = i;
    if (!reduced) { setScene(i); return; }
    // Reduced motion: the stage fades out, the scene changes behind it, the stage fades in.
    setFading(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => { setScene(target.current); setFading(false); }, 150);
  }, [reduced]);
  const next = useCallback(() => goTo(target.current + 1), [goTo]);
  const prev = useCallback(() => {
    goTo(target.current - 1);
    // Back is hidden on the first scene: hand focus to Next so the keyboard isn't left on nothing.
    if (target.current === 0 && document.activeElement?.hasAttribute("data-walk-back")) root.current?.querySelector<HTMLElement>("[data-walk-next]")?.focus();
  }, [goTo]);

  // Keys, once the splash has gone. A key on a button or a link is the button's or link's own.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey) return;
      const stage = root.current?.closest("[data-splash-stage]");
      const v = stage?.getAttribute("data-splash");
      if (stage && v !== "done" && v !== "skip") return;
      const t = e.target instanceof HTMLElement ? e.target : null;
      if (t?.closest("input, textarea, select, [contenteditable='true']")) return;
      if (e.key === "ArrowRight") { e.preventDefault(); next(); }
      else if (e.key === "ArrowLeft") { e.preventDefault(); prev(); }
      else if (e.key === "Escape") { e.preventDefault(); onLeave("skip"); }
      else if (e.key === "Enter" && !t?.closest("button, a")) { e.preventDefault(); if (target.current === LAST) onLeave("start"); else next(); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [next, prev, onLeave]);

  // A swipe on the stage steps to the next or the last scene.
  const down = (e: ReactPointerEvent) => { swipe.current = { x: e.clientX, y: e.clientY }; };
  const up = (e: ReactPointerEvent) => {
    const a = swipe.current;
    swipe.current = null;
    if (!a) return;
    const dx = e.clientX - a.x;
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(e.clientY - a.y) * 1.5) { if (dx < 0) next(); else prev(); }
  };

  const paused = hover || keyFocus || hidden;
  const sc = W.scenes[scene]!;
  return (
    <section
      ref={root}
      className={s.walk}
      aria-label={W.label}
      onPointerEnter={(e) => { if (e.pointerType === "mouse") setHover(true); }}
      onPointerLeave={() => setHover(false)}
      onFocus={(e) => setKeyFocus(e.target.matches(":focus-visible") && !!e.target.closest("button, a"))}
      onBlur={() => setKeyFocus(false)}
    >
      <div className={s.left}>
        <div className={s.progress}>
          <StoryProgress
            total={SCENES}
            current={on ? scene : -1}
            duration={on && !reduced ? SCENE_MS[scene] : undefined}
            paused={paused}
            onDone={() => { if (scene < LAST) goTo(scene + 1); }}
            onPick={goTo}
            label={W.progress}
            itemLabel={W.step}
          />
        </div>

        <div className={s.words}>
          <h1 tabIndex={-1} data-splash-focus="" className={cx("t-display-m", s.headline)}>
            <span key={scene} className={s.swap}>{sc.headline}</span>
          </h1>
          <p key={scene} className={cx("t-body", s.line, s.swap)}>{sc.line}</p>
          <div className={s.login} data-on={last || undefined}>
            <Link href="/m/start/?mode=login" className={cx("t-body", s.quietLink)} tabIndex={last ? undefined : -1}>{W.logIn}</Link>
          </div>
        </div>

        <div className={s.controls}>
          <Button variant="ghost" size="m" icon="back" className={cx(scene === 0 && s.off)} data-walk-back="" onClick={prev}>{W.back}</Button>
          <Button variant={last ? "go" : "secondary"} size="m" data-walk-next="" onClick={last ? () => onLeave("start") : next}>{last ? W.list : W.next}</Button>
        </div>
      </div>

      <div className={s.stageWrap} data-fading={fading || undefined} onPointerDown={down} onPointerUp={up} onPointerCancel={() => { swipe.current = null; }}>
        <WalkStage scene={on ? scene : null} still={reduced} />
      </div>

      <p className={s.srOnly} role="status" aria-live="polite">{on ? W.scene(scene + 1, SCENES, sc.headline, sc.line) : ""}</p>
    </section>
  );
}
