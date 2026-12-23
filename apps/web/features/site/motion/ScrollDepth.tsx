"use client";
// Photo depth (nightfold's layers named by depth: 0.10 far, 0.25 mid, 0.45 near). The child moves against the scroll by
// its depth times its distance from the middle of the window, capped at `max` px (16 until the owner confirms 32), and
// settles from 1.06 to 1 as it comes in. Scroll-linked, so it never moves on its own; rAF only while on screen. Transform
// only. Reduced motion and touch-first phones with Save-Data: still.
import { useEffect, useRef, type ReactNode } from "react";
import { useReduceMotion } from "./useReduceMotion";
import m from "./motion.module.css";

export function ScrollDepth({ depth, max = 16, settle = true, className, children }: { depth: 0.1 | 0.25 | 0.45; max?: number; settle?: boolean; className?: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReduceMotion();
  useEffect(() => {
    const el = ref.current;
    if (!el || reduce) return;
    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    if (saveData) return;
    let raf = 0;
    let on = false;
    const frame = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight;
      // -1 when the frame's middle is a window below the middle, +1 a window above.
      const off = Math.max(-1, Math.min(1, (vh / 2 - (r.top + r.height / 2)) / vh));
      const y = Math.round(off * depth * max * 4 * 10) / 10;
      const shift = Math.max(-max, Math.min(max, y));
      const k = settle ? 1 + 0.06 * Math.max(0, Math.min(1, (r.top - vh * 0.2) / vh)) : 1;
      el.style.transform = `translate3d(0, ${shift}px, 0) scale(${k.toFixed(4)})`;
    };
    const kick = () => {
      if (on && !raf) raf = requestAnimationFrame(frame);
    };
    const io = new IntersectionObserver(([e]) => {
      on = !!e?.isIntersecting;
      kick();
    }, { rootMargin: "20% 0px" });
    io.observe(el);
    window.addEventListener("scroll", kick, { passive: true });
    window.addEventListener("resize", kick);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", kick);
      window.removeEventListener("resize", kick);
      el.style.transform = "";
    };
  }, [reduce, depth, max, settle]);
  return (
    <div ref={ref} className={className ? `${m.depth} ${className}` : m.depth}>
      {children}
    </div>
  );
}
