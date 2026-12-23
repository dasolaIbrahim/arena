"use client";
// A control that leans a little toward the pointer while it is over it, and settles back when it leaves. Mouse and pen
// only (touch has no hover), never with reduced motion. Transform only, smoothed by the feedback duration on the
// brand easing. `pull` is the share of the pointer's distance from the centre that the control follows.
import { useRef, type ReactNode, type PointerEvent } from "react";
import { useReduceMotion } from "./useReduceMotion";
import m from "./motion.module.css";

export function Magnetic({ children, pull = 0.2, block, className }: { children: ReactNode; pull?: number; block?: boolean; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const reduce = useReduceMotion();
  const lean = (e: PointerEvent<HTMLSpanElement>) => {
    const el = ref.current;
    if (!el || reduce || e.pointerType === "touch") return;
    const r = el.getBoundingClientRect();
    const dx = (e.clientX - (r.left + r.width / 2)) * pull;
    const dy = (e.clientY - (r.top + r.height / 2)) * pull;
    el.style.transform = `translate3d(${dx}px, ${dy}px, 0)`;
  };
  const rest = () => {
    if (ref.current) ref.current.style.transform = "";
  };
  const cls = [m.magnetic, block && m.magneticBlock, className].filter(Boolean).join(" ");
  return (
    <span ref={ref} className={cls} onPointerMove={lean} onPointerLeave={rest} onPointerCancel={rest}>
      {children}
    </span>
  );
}
