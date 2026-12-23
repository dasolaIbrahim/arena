"use client";
// "From phone to pitch": four steps, each a card (owner, 23 Dec 2026, 09:27: "the how it works section on the website
// each step should be a card"), each card under its phone (sherbet's row of phones, measured 23 Dec 2026: the outer
// phones lean 4° and sit lower, the phones rise 90 px one after another, then each step's words rise 30 px). The step
// in play is lit as the section passes through the window: its card steps up a tone, its icon turns Chalk on a Chalk
// disc's reverse, its number lights and its phone lifts. A pointer on a step, or focus inside it, lights that step while
// it stays. Each phone plays its step's real flow (LiveScreen). Reduced motion: no rises or lifts; the lit step still
// follows the page, by tone alone.
import { useEffect, useRef, useState } from "react";
import type { IconName } from "@arena/icons";
import { Icon } from "@arena/ui-web";
import { LiveScreen } from "../LiveScreen";
import { Reveal } from "../motion";
import type { Shot } from "./shots";
import { tie } from "./tie";
import h from "./home.module.css";

const ICONS: readonly IconName[] = ["map", "calendar", "live", "share"];
const clamp = (v: number) => Math.min(1, Math.max(0, v));

export function StepCards({ steps, screens }: {
  steps: readonly { title: string; line: string }[];
  screens: readonly Shot[];
}) {
  const list = useRef<HTMLOListElement>(null);
  const [lit, setLit] = useState(0);
  const [held, setHeld] = useState<number | null>(null);

  useEffect(() => {
    const el = list.current;
    if (!el) return;
    let raf = 0;
    const read = () => {
      raf = 0;
      const items = Array.from(el.children) as HTMLElement[];
      if (!items.length) return;
      const vh = window.innerHeight;
      const rects = items.map((n) => n.getBoundingClientRect());
      const row = rects.every((r) => Math.abs(r.top - rects[0]!.top) < 64);
      let at = 0;
      if (row) {
        // In one row: from the list's top at three quarters of the window to its foot at the middle, step by step.
        const r = el.getBoundingClientRect();
        const start = vh * 0.75, end = vh * 0.5 - r.height;
        at = Math.min(items.length - 1, Math.floor(clamp((start - r.top) / (start - end)) * items.length));
      } else {
        // Stacked: the step whose middle is nearest the middle of the window.
        let best = Infinity;
        rects.forEach((r, k) => { const d = Math.abs(r.top + r.height / 2 - vh / 2); if (d < best) { best = d; at = k; } });
      }
      setLit(at);
    };
    const kick = () => { if (!raf) raf = requestAnimationFrame(read); };
    read();
    window.addEventListener("scroll", kick, { passive: true });
    window.addEventListener("resize", kick);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("scroll", kick); window.removeEventListener("resize", kick); };
  }, []);

  const on = held ?? lit;
  return (
    <ol ref={list} className={h.steps} onPointerLeave={() => setHeld(null)}>
      {steps.map((s, i) => {
        const shot = screens[i];
        return (
          <li
            key={s.title}
            className={h.step}
            data-lit={i === on || undefined}
            data-edge={i === 0 ? "start" : i === steps.length - 1 ? "end" : undefined}
            aria-current={i === on ? "step" : undefined}
            onPointerEnter={(e) => { if (e.pointerType === "mouse") setHeld(i); }}
            onFocus={() => setHeld(i)}
            onBlur={() => setHeld(null)}
          >
            <Reveal index={i * 2} className={h.stepPhoneIn}>
              <div className={h.stepPhone}>
                <div className={h.phone}>
                  {shot && <LiveScreen {...shot} sizes="(min-width: 64rem) 232px, 60vw" className={h.phoneScreen} />}
                </div>
              </div>
            </Reveal>
            <Reveal index={i} className={h.stepCardIn}>
              <div className={h.stepCard}>
                <div className={h.stepTop}>
                  <span className={h.stepIcon}><Icon name={ICONS[i] ?? "map"} size={24} /></span>
                  <span className={h.stepNo} aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
                </div>
                <h3 className={h.stepTitle}>{tie(s.title)}</h3>
                <p className={h.stepLine}>{tie(s.line)}</p>
              </div>
            </Reveal>
          </li>
        );
      })}
    </ol>
  );
}
