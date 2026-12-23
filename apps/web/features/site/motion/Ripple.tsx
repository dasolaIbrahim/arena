"use client";
// A Signal ring that grows from where a control was pressed, and fades as it goes: scale and opacity, the enter
// duration, the brand easing. Wraps one control; a keyboard press rings from its centre. The ring is decoration
// (hidden from assistive tech, never takes the pointer). Reduced motion: no ring at all.
import { useRef, useState, type MouseEvent, type PointerEvent, type ReactNode } from "react";
import { useReduceMotion } from "./useReduceMotion";
import m from "./motion.module.css";

type Ring = { id: number; x: number; y: number };

export function Ripple({ children, block, className }: { children: ReactNode; block?: boolean; className?: string }) {
  const reduce = useReduceMotion();
  const [rings, setRings] = useState<Ring[]>([]);
  const next = useRef(0);
  const ring = (x: number, y: number) => {
    const id = next.current++;
    setRings((all) => [...all, { id, x, y }]);
  };
  const press = (e: PointerEvent<HTMLSpanElement>) => {
    if (reduce || e.button !== 0) return;
    const r = e.currentTarget.getBoundingClientRect();
    ring(e.clientX - r.left, e.clientY - r.top);
  };
  // A click with no pointer behind it (Enter or Space) rings from the middle of the control.
  const key = (e: MouseEvent<HTMLSpanElement>) => {
    if (reduce || e.detail !== 0) return;
    const r = e.currentTarget.getBoundingClientRect();
    ring(r.width / 2, r.height / 2);
  };
  const cls = [m.ripple, block && m.rippleBlock, className].filter(Boolean).join(" ");
  return (
    <span className={cls} onPointerDown={press} onClickCapture={key}>
      {children}
      {rings.map((r) => (
        <span key={r.id} className={m.ring} style={{ left: r.x, top: r.y }} aria-hidden="true" onAnimationEnd={() => setRings((all) => all.filter((x) => x.id !== r.id))} />
      ))}
    </span>
  );
}
