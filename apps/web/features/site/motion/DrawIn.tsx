"use client";
// Court lines that draw themselves on as they scroll into view: an <svg> whose shapes carry pathLength={1}. Each shape
// starts one stagger step after the one before it. Stroke-dashoffset only. Reduced motion: drawn already.
import type { ReactNode } from "react";
import { useReveal } from "./useReveal";
import m from "./motion.module.css";

export function DrawIn({ viewBox, preserveAspectRatio, className, children }: { viewBox: string; preserveAspectRatio?: string; className?: string; children: ReactNode }) {
  const [ref, state] = useReveal<SVGSVGElement>();
  return (
    <svg ref={ref} className={className ? `${m.draw} ${className}` : m.draw} viewBox={viewBox} preserveAspectRatio={preserveAspectRatio} data-reveal={state} aria-hidden="true" focusable="false">
      {children}
    </svg>
  );
}
