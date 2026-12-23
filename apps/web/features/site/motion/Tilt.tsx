"use client";
// A surface that lifts a little and leans toward the pointer while it is over it, then settles back. Mouse and pen only
// (touch has no hover), never with reduced motion. Transform only, smoothed by the change duration on the brand easing.
// `lean` is the most it turns at the edges, in degrees.
import { useRef, type CSSProperties, type PointerEvent, type ReactNode } from "react";
import { useReduceMotion } from "./useReduceMotion";
import m from "./motion.module.css";

export function Tilt({ children, lean = 3, className }: { children: ReactNode; lean?: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReduceMotion();
  const move = (e: PointerEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el || reduce || e.pointerType === "touch") return;
    const r = el.getBoundingClientRect();
    el.style.setProperty("--tilt-x", ((e.clientX - r.left) / r.width - 0.5).toFixed(3));
    el.style.setProperty("--tilt-y", ((e.clientY - r.top) / r.height - 0.5).toFixed(3));
    el.dataset.tilt = "on";
  };
  const rest = () => {
    const el = ref.current;
    if (!el) return;
    el.style.removeProperty("--tilt-x");
    el.style.removeProperty("--tilt-y");
    delete el.dataset.tilt;
  };
  return (
    <div ref={ref} className={className ? `${m.tilt} ${className}` : m.tilt} style={{ "--tilt-lean": `${lean}deg` } as CSSProperties} onPointerMove={move} onPointerLeave={rest} onPointerCancel={rest}>
      {children}
    </div>
  );
}
