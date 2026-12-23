"use client";
// The owners' screen comes up out of the panel and lays itself flat as it scrolls in: tilted back 14° and 48 px low at
// the window's foot, flat and in place by the time its top reaches a third of the way down (the product reveals of the
// app templates loop-launch and getpixl). Scroll-linked, transform only, rAF only while on screen. Reduced motion: flat.
import { useEffect, useRef, type ReactNode } from "react";
import { cx } from "@arena/ui-web";
import { useReduceMotion } from "../motion";
import h from "./home.module.css";

export function ScreenRise({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReduceMotion();
  useEffect(() => {
    const el = ref.current;
    if (!el || reduce) return;
    let raf = 0;
    let on = false;
    const frame = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight;
      const p = Math.min(1, Math.max(0, (vh - r.top) / (vh * 0.66)));
      const e = 1 - (1 - p) ** 3;
      el.style.transform = `perspective(1600px) translate3d(0, ${((1 - e) * 48).toFixed(1)}px, 0) rotateX(${((1 - e) * 14).toFixed(2)}deg)`;
    };
    const kick = () => { if (on && !raf) raf = requestAnimationFrame(frame); };
    const io = new IntersectionObserver(([e]) => { on = !!e?.isIntersecting; kick(); }, { rootMargin: "10% 0px" });
    io.observe(el);
    window.addEventListener("scroll", kick, { passive: true });
    window.addEventListener("resize", kick);
    return () => { io.disconnect(); cancelAnimationFrame(raf); window.removeEventListener("scroll", kick); window.removeEventListener("resize", kick); el.style.transform = ""; };
  }, [reduce]);
  return <div ref={ref} className={cx(h.rise, className)}>{children}</div>;
}
