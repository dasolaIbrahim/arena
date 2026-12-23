"use client";
// The hero: one order, top to bottom (owner, 23 Dec 2026, 10:37: "there is no heirachy in the hero section, please fix").
// The headline is the focal point: three short rows of words and marks, the owner's chosen format (10:38: "the hero text
// should be in the format of this section"), drawn in the Players hero's type so the site reads as one (10:42: "blend
// some of the elements here to the landing page hero section"): light Sora words, one heavy word, the words rising out
// of their masks one by one and the marks growing in from half size. Row one holds the Players hero's switch (about
// 11:16: "add a switch to the landing page hero also"): it flips on once as the headline lands, Live shows while it is
// on (Closed when it is off), and the ring turns while it is on, so it is also the ring's pause. A drawn note points at
// Live. Then one supporting line, then Get the app (the one Signal button) with a quiet "See how it works". Then the
// phone, peeking under the buttons, playing the real Find flow (LiveScreen). Round the phone, okayish's ring: the eight
// sports on the design system's glass (11:15: "the rotating icon should still remain in better quality, properly
// executed, no card showing under a transparent one... use glass for the icon containers"), one dark tone, Chalk pins,
// passing behind the phone and in front of it (the phone shows blurred through the glass, never sharp). The ring's
// radii are worked out from the tile sizes so no two tiles ever overlap at any angle. No dome, no masts. Sherbet's
// scroll stays: the stage is pinned for one window while the words lift away and the phone climbs into the middle,
// the ring with it. Transform only; the loop runs only while something moves and the stage is on screen. Reduced
// motion: no pinning, the ring still, everything in place, the switch on.
import { useEffect, useRef, useState, type ReactNode } from "react";
import { PinMark, STATUS_LABEL } from "@arena/brand";
import type { HeroRow } from "@arena/copy";
import { motion as tokens } from "@arena/tokens";
import { Glass } from "@arena/ui-web";
import { LiveScreen } from "../LiveScreen";
import { useReduceMotion } from "../motion";
import { BigSwitch, Note, Row, Slot, Word } from "../pages/Heroes";
import { Mark, type MarkLook } from "./Mark";
import type { Shot } from "./shots";
import { SPORTS } from "./Tile";
import h from "./home.module.css";

/** How closely the stage follows the scroll (s): a light settle, never a lag you can see. */
const FOLLOW_S = 0.08;
/** One lap of the ring (s): okayish's turn, quick enough to read as turning (owner, 23 Dec 2026, 12:55: "the icons are
 *  supposed to be rotating"; 40 s read as still). */
const LAP_S = 24;
/** How fast a flung ring settles back to its turn, or to rest when the switch is turned off (s): critically damped. */
const SETTLE_S = 0.6;
/** Depth: a tile at the back is this much of its front size. */
const BACK = 0.62;
/** The least room between two tiles (px), at any angle. */
const ROOM = 16;
const clamp = (v: number) => Math.min(1, Math.max(0, v));
const smooth = (t: number) => t * t * (3 - 2 * t);
/** The brand curve, cubic-bezier(0.22, 1, 0.36, 1), for the ring's entrance (JS, since the tiles move every frame). */
function ease(t: number) {
  if (t <= 0) return 0;
  if (t >= 1) return 1;
  let lo = 0, hi = 1, u = t;
  for (let i = 0; i < 20; i++) {
    u = (lo + hi) / 2;
    const x = 3 * (1 - u) * (1 - u) * u * 0.22 + 3 * (1 - u) * u * u * 0.36 + u * u * u;
    if (x < t) lo = u; else hi = u;
  }
  return 3 * (1 - u) * (1 - u) * u * 1 + 3 * (1 - u) * u * u * 1 + u * u * u;
}

/** The smallest gap (px) between any two of `n` tiles (front size `w`) on an ellipse rx × ry, over a full turn. */
function leastRoom(n: number, w: number, rx: number, ry: number) {
  let least = Infinity;
  for (let a = 0; a < Math.PI * 2; a += Math.PI / 180) {
    for (let i = 0; i < n; i++) {
      const ti = a + (i * Math.PI * 2) / n;
      const wi = w * (BACK + ((1 - BACK) * (1 + Math.cos(ti))) / 2);
      for (let j = i + 1; j < n; j++) {
        const tj = a + (j * Math.PI * 2) / n;
        const wj = w * (BACK + ((1 - BACK) * (1 + Math.cos(tj))) / 2);
        const gx = Math.abs(rx * (Math.sin(ti) - Math.sin(tj))) - (wi + wj) / 2;
        const gy = Math.abs(ry * (Math.cos(ti) - Math.cos(tj))) - (wi + wj) / 2;
        least = Math.min(least, Math.max(gx, gy));
      }
    }
  }
  return least;
}

/** Live while the switch is on, Closed when it is off; nothing until the switch first flips on (so Closed never
 *  flashes in as the headline lands). Both faces are stacked, so the line never moves. */
function LiveFaces({ live, state }: { live: MarkLook; state: "idle" | "on" | "off" }) {
  return (
    <span className={h.faces}>
      <span className={h.face} data-on={state === "on" || undefined}><Mark mark={live} tone="status" /></span>
      <span className={h.face} data-on={state === "off" || undefined}>
        <Mark mark={{ look: "status", status: "closed", label: STATUS_LABEL.closed }} tone="status" />
      </span>
    </span>
  );
}

/** The drawn headline: rows of words and marks (site.home.hero.rows). The words and pills are for the eye (the h1 says
 *  the line); the switch is a real control. `onIn` fires once the switch has grown in. */
export function HeroWords({ rows, note, on, seen, onFlip, onIn }: {
  rows: readonly HeroRow[]; note?: string; on: boolean; seen: boolean; onFlip: (v: boolean) => void; onIn?: () => void;
}) {
  let k = 0;
  return (
    <div className={h.heroWords}>
      {rows.map((row, i) => {
        let first = true;
        return (
          <Row key={i}>
            {row.map((part, j) => {
              if (typeof part === "string") {
                const bold = i === 1 && first;
                first = false;
                return <Word key={j} k={k++} bold={bold}>{part}</Word>;
              }
              if (part.look === "switch") {
                return <Slot key={j} k={k++} onIn={onIn}><BigSwitch checked={on} onChange={onFlip} label={part.label} /></Slot>;
              }
              const live = part.look === "status" && part.status === "live";
              return (
                <Slot key={j} k={k++} hidden note={live && note ? <Note>{note}</Note> : undefined}>
                  {live ? <LiveFaces live={part} state={on ? "on" : seen ? "off" : "idle"} /> : <Mark mark={part} tone="status" />}
                </Slot>
              );
            })}
          </Row>
        );
      })}
    </div>
  );
}

export function HeroStage({ said, rows, note, line, actions, screen }: {
  said: string; rows: readonly HeroRow[]; note?: string; line: ReactNode; actions: ReactNode; screen: Shot;
}) {
  const reduce = useReduceMotion();
  // The switch: off until it has grown in, then it flips on once; on from the start with reduced motion.
  const [on, setOn] = useState(false);
  const [seen, setSeen] = useState(false);
  const flipTimer = useRef(0);
  useEffect(() => { if (reduce) { setOn(true); setSeen(true); } }, [reduce]);
  useEffect(() => () => window.clearTimeout(flipTimer.current), []);
  const flipOnce = () => {
    if (seen) return;
    flipTimer.current = window.setTimeout(() => { setOn(true); setSeen(true); }, tokens.duration.feedback);
  };
  const flip = (v: boolean) => { window.clearTimeout(flipTimer.current); setSeen(true); setOn(v); };

  const section = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const copy = useRef<HTMLDivElement>(null);
  const phone = useRef<HTMLDivElement>(null);
  const turning = useRef(false);
  const wake = useRef<() => void>(() => {});
  const introAt = useRef(0);
  // The ring turns from the first frame; only a visitor turning the switch off stops it (the pause control, WCAG 2.2.2).
  useEffect(() => { turning.current = !reduce && (on || !seen); wake.current(); }, [on, seen, reduce]);

  useEffect(() => {
    const sec = section.current, st = stage.current, ph = phone.current, cp = copy.current;
    if (!sec || !st || !ph || !cp) return;
    const tiles = Array.from(st.querySelectorAll<HTMLElement>("[data-tile]"));
    const n = tiles.length;

    // Sizes, read on start and on resize only.
    let vh = 0, rise = 0, w = 0, rx = 0, ry = 0, cx = 0, cyFrom = 0, cyTo = 0;
    const measure = () => {
      vh = st.clientHeight;
      const vw = st.clientWidth;
      w = tiles[0]?.offsetWidth ?? 0;
      const phW = ph.offsetWidth, phH = ph.offsetHeight;
      let top: number;
      if (reduce) {
        top = ph.offsetTop;
      } else {
        // The phone starts under the buttons (or half way down) and climbs to the middle of the room under the bar.
        const bar = parseFloat(getComputedStyle(st).getPropertyValue("--bar-h")) || 72;
        top = Math.max(vh * 0.5, cp.offsetTop + cp.offsetHeight + 24);
        ph.style.top = `${top.toFixed(0)}px`;
        const end = Math.max(bar + 16, bar + (vh - bar - ph.offsetHeight) / 2);
        rise = Math.max(0, top - end);
      }
      // The ring: as wide as the window allows, clear of the phone at its sides; then as shallow as it can be with
      // ROOM between any two tiles at every angle.
      cx = vw / 2;
      rx = Math.min(vw / 2 - w / 2 - 8, Math.max(phW / 2 + w / 2 + 24, vw * 0.27), 420);
      ry = w;
      while (ry < rx && leastRoom(n, w, rx, ry) < ROOM) ry += 2;
      // Its top edge starts level with the phone's top, so it never meets the words; as the phone climbs, the ring
      // settles round the phone's lower half.
      if (reduce) {
        cyFrom = cyTo = top + phH / 2;
      } else {
        cyFrom = top + ry + (w * BACK) / 2;
        cyTo = top - rise + phH * 0.6;
      }
    };

    let angle = 0, spin = (Math.PI * 2) / LAP_S, follow = 0;
    const place = (scrolled: number, now: number) => {
      const pc = clamp(scrolled / (vh * 0.4));
      const pr = reduce ? 0 : smooth(clamp(scrolled / (vh * 0.667)));
      if (!reduce) {
        cp.style.transform = `translate3d(0, ${(-90 * pc).toFixed(1)}px, 0)`;
        cp.style.opacity = (1 - pc).toFixed(3);
        cp.style.visibility = pc >= 1 ? "hidden" : "";
        ph.style.transform = `translate3d(-50%, ${(-rise * pr).toFixed(1)}px, 0)`;
      }
      const cy = cyFrom + (cyTo - cyFrom) * pr;
      for (let i = 0; i < n; i++) {
        const t = angle + (i * Math.PI * 2) / n;
        const d = Math.cos(t);
        const grow = reduce ? 1 : introAt.current ? ease((now - introAt.current - i * tokens.duration.feedback / 5) / tokens.duration.enter) : 0;
        const s = (BACK + ((1 - BACK) * (1 + d)) / 2) * grow;
        const el = tiles[i]!;
        el.style.transform = `translate3d(${(cx + rx * Math.sin(t) - w / 2).toFixed(1)}px, ${(cy + ry * d - w / 2).toFixed(1)}px, 0) scale(${s.toFixed(4)})`;
        // In front of the phone or behind it, by depth; at the sides the tile is clear of the phone when it swaps.
        const z = d > 0 ? "3" : "1";
        if (el.style.zIndex !== z) el.style.zIndex = z;
      }
    };
    const scrolledNow = () => (reduce ? 0 : Math.max(0, -sec.getBoundingClientRect().top));

    // Drag to spin (okayish's wheel follows the hand): the ring turns with the pointer and carries the release speed,
    // then settles back to its slow turn (or to rest, when the switch is off).
    let drag: { id: number; x: number; t: number; v: number } | null = null;
    const down = (e: PointerEvent) => {
      if (reduce) return;
      drag = { id: e.pointerId, x: e.clientX, t: performance.now(), v: 0 };
      (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
      start();
    };
    const move = (e: PointerEvent) => {
      if (!drag || e.pointerId !== drag.id) return;
      const now = performance.now();
      const da = (e.clientX - drag.x) / Math.max(rx, 1);
      angle += da;
      drag.v = da / Math.max((now - drag.t) / 1000, 1 / 120);
      drag.x = e.clientX;
      drag.t = now;
      start();
    };
    const up = (e: PointerEvent) => {
      if (!drag || e.pointerId !== drag.id) return;
      if (performance.now() - drag.t < 80) spin = Math.max(-6, Math.min(6, drag.v));
      drag = null;
      start();
    };

    let raf = 0, last = 0, visible = false;
    const frame = (now: number) => {
      raf = 0;
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
      last = now;
      const target = scrolledNow();
      follow += (target - follow) * (1 - Math.exp(-dt / FOLLOW_S));
      if (Math.abs(target - follow) < 0.5) follow = target;
      const base = turning.current ? (Math.PI * 2) / LAP_S : 0;
      if (!drag) {
        spin += (base - spin) * (1 - Math.exp(-dt / SETTLE_S));
        // Within a pixel a second of its turn (or of rest), it is there.
        if (Math.abs(spin - base) < 0.003) spin = base;
        angle += spin * dt;
      }
      place(follow, now);
      const intro = introAt.current > 0 && now - introAt.current < tokens.duration.enter * 2;
      // Only while something moves or is about to (a ring just switched on still has spin 0 on its first frame):
      // a still page costs nothing.
      if (visible && !document.hidden && (follow !== target || spin !== 0 || base !== 0 || drag || intro)) raf = requestAnimationFrame(frame);
    };
    const start = () => { if (!raf && visible && !document.hidden && !reduce) { last = 0; raf = requestAnimationFrame(frame); } };
    wake.current = start;

    measure();
    follow = scrolledNow();
    place(follow, performance.now());
    // The ring comes in once the phone has (its entrance waits for the splash and the bank like every other).
    const phoneIn = (e: AnimationEvent) => { if (e.target === ph.firstElementChild && !introAt.current) { introAt.current = performance.now(); start(); } };
    ph.addEventListener("animationend", phoneIn);
    const io = new IntersectionObserver(([e]) => { visible = !!e?.isIntersecting; if (visible) start(); }, { rootMargin: "10% 0px" });
    io.observe(st);
    const onVis = () => start();
    const onScroll = () => start();
    const onResize = () => { measure(); place(follow, performance.now()); };
    tiles.forEach((t) => { t.addEventListener("pointerdown", down); t.addEventListener("pointermove", move); t.addEventListener("pointerup", up); t.addEventListener("pointercancel", up); });
    document.addEventListener("visibilitychange", onVis);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
      wake.current = () => {};
      ph.removeEventListener("animationend", phoneIn);
      tiles.forEach((t) => { t.removeEventListener("pointerdown", down); t.removeEventListener("pointermove", move); t.removeEventListener("pointerup", up); t.removeEventListener("pointercancel", up); t.style.cssText = ""; });
      document.removeEventListener("visibilitychange", onVis);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      cp.style.cssText = "";
      ph.style.cssText = "";
    };
  }, [reduce]);

  return (
    <section ref={section} className={h.hero} aria-labelledby="home-title" data-still={reduce || undefined}>
      <div ref={stage} className={h.heroStage}>
        <div ref={copy} className={h.heroCopy}>
          <h1 id="home-title" className="sr-only">{said}</h1>
          <HeroWords rows={rows} note={note} on={on} seen={seen} onFlip={flip} onIn={flipOnce} />
          <p className={h.heroLine}>{line}</p>
          <div className={h.heroActions}>{actions}</div>
        </div>
        <div ref={phone} className={h.heroPhone}>
          <div className={h.phone}>
            <LiveScreen {...screen} priority sizes="(min-width: 64rem) 290px, 52vw" className={h.phoneScreen} />
          </div>
        </div>
        {SPORTS.map((sport) => (
          <Glass key={sport} as="span" variant="card" className={h.ringTile} data-tile="" aria-hidden="true">
            <PinMark sport={sport} dot="mono" size={40} color="var(--palette-chalk)" className={h.ringPin} />
          </Glass>
        ))}
      </div>
    </section>
  );
}
