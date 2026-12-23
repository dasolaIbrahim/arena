"use client";
// Which of these elements is being read: the last one whose top has passed a line a little above the middle of the window.
// One passive scroll listener, one frame at a time; React hears about it only when the answer changes. It marks a reading
// position (the lit step number, the lit contents link), so it is information and stays on with reduced motion.
import { useEffect, useState } from "react";

export function useActiveId(ids: readonly string[], line = 0.4): string | null {
  const [active, setActive] = useState<string | null>(null);
  const key = ids.join("|");
  useEffect(() => {
    let frame = 0;
    const list = key ? key.split("|") : [];
    const find = () => {
      frame = 0;
      const edge = window.innerHeight * line;
      let found: string | null = null;
      for (const id of list) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= edge) found = id;
      }
      setActive((now) => (now === found ? now : found));
    };
    const queue = () => {
      if (!frame) frame = requestAnimationFrame(find);
    };
    find();
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    return () => {
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", queue);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [key, line]);
  return active;
}
