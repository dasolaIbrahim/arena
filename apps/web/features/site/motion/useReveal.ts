"use client";
// Scroll reveal state for one element. The server renders everything visible (no JavaScript, no hidden content). On the
// client, anything below the fold is hidden before it first paints and shown as it scrolls into view, once. Anything
// already in view stays as it is. Reduced motion: nothing is ever hidden. The element reads `data-reveal`.
import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from "react";
import { useReduceMotion } from "./useReduceMotion";

export type RevealState = "hidden" | "shown" | undefined;

const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

/** How much of the element must be in view, and how far above the fold the trigger sits (a fraction of the viewport). */
const THRESHOLD = 0.12;
const FOLD = 0.92;

export function useReveal<T extends HTMLElement | SVGElement>(): [RefObject<T | null>, RevealState] {
  const ref = useRef<T | null>(null);
  const reduce = useReduceMotion();
  const [state, setState] = useState<RevealState>(undefined);

  useIsoLayoutEffect(() => {
    const el = ref.current;
    if (!el || reduce) return;
    if (el.getBoundingClientRect().top < window.innerHeight * FOLD) return; // already on screen: leave it
    setState("hidden");
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        setState("shown");
        io.disconnect();
      },
      { threshold: THRESHOLD, rootMargin: `0px 0px -${Math.round((1 - FOLD) * 100)}% 0px` },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [reduce]);

  return [ref, reduce ? undefined : state];
}
