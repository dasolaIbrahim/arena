"use client";
// A 2 px Chalk line along the top of a guide: as far across as the page has been read. Linear, never eased; it is
// information, not decoration, so it stays with reduced motion.
import { useEffect, useRef } from "react";
import c from "./help.module.css";

export function ProgressHairline() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let frame = 0;
    const paint = () => {
      frame = 0;
      const room = document.documentElement.scrollHeight - window.innerHeight;
      const read = room > 0 ? Math.min(1, Math.max(0, window.scrollY / room)) : 0;
      el.style.transform = `scaleX(${read})`;
    };
    const queue = () => {
      if (!frame) frame = requestAnimationFrame(paint);
    };
    paint();
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    return () => {
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", queue);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);
  return <div ref={ref} className={c.progress} aria-hidden="true" />;
}
