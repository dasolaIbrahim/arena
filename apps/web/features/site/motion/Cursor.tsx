"use client";
// The one custom cursor (extended-moment's squad track, cursr's project rows): a Chalk disc with a Black word that takes
// the pointer's place only inside regions that ask for it, `data-cursor="view"` (a photo that opens a page) or
// `data-cursor="drag"`, with `data-cursor-label` for other words. It scales in from a dot on the change duration and
// follows on a critically damped spring per axis (no overshoot), the way a dragged thing would. Everywhere else the
// system cursor stays. Mouse and pen only; off for touch, reduced motion and while the keyboard is in use. Mount once.
import { useEffect, useRef, useState } from "react";
import { useReduceMotion } from "./useReduceMotion";
import m from "./motion.module.css";

const OMEGA = 22;
const WORDS: Record<string, string> = { view: "View", drag: "Drag" };

export function Cursor() {
  const reduce = useReduceMotion();
  const disc = useRef<HTMLDivElement>(null);
  const [label, setLabel] = useState("");
  const [on, setOn] = useState(false);

  useEffect(() => {
    if (reduce || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const root = document.documentElement;
    root.setAttribute("data-cursor-ready", "");
    let x = -100, y = -100, vx = 0, vy = 0, tx = -100, ty = -100;
    let raf = 0, last = 0, active = false, region: Element | null = null;
    const step = (now: number) => {
      const dt = Math.min(1 / 30, last ? (now - last) / 1000 : 1 / 60);
      last = now;
      vx += (OMEGA * OMEGA * (tx - x) - 2 * OMEGA * vx) * dt;
      vy += (OMEGA * OMEGA * (ty - y) - 2 * OMEGA * vy) * dt;
      x += vx * dt;
      y += vy * dt;
      if (disc.current) disc.current.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
      if (active || Math.abs(tx - x) + Math.abs(ty - y) > 0.5) raf = requestAnimationFrame(step);
      else { raf = 0; last = 0; }
    };
    const kick = () => { if (!raf) raf = requestAnimationFrame(step); };
    const move = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      tx = e.clientX;
      ty = e.clientY;
      const hit = (e.target as Element | null)?.closest?.("[data-cursor]") ?? null;
      if (hit !== region) {
        region = hit;
        if (hit) {
          if (!active) { x = tx; y = ty; vx = vy = 0; }
          setLabel(hit.getAttribute("data-cursor-label") ?? WORDS[hit.getAttribute("data-cursor") ?? ""] ?? "");
        }
        active = !!hit;
        setOn(!!hit);
      }
      kick();
    };
    const away = () => { region = null; active = false; setOn(false); };
    const keys = (e: KeyboardEvent) => { if (e.key === "Tab") away(); };
    window.addEventListener("pointermove", move, { passive: true });
    document.addEventListener("pointerleave", away);
    window.addEventListener("keydown", keys);
    window.addEventListener("blur", away);
    return () => {
      cancelAnimationFrame(raf);
      root.removeAttribute("data-cursor-ready");
      window.removeEventListener("pointermove", move);
      document.removeEventListener("pointerleave", away);
      window.removeEventListener("keydown", keys);
      window.removeEventListener("blur", away);
    };
  }, [reduce]);

  if (reduce) return null;
  return (
    <div ref={disc} className={m.cursor} aria-hidden="true">
      <span className={m.cursorDisc} data-on={on || undefined}>{label}</span>
    </div>
  );
}
