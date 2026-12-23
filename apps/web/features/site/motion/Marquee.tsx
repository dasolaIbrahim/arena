"use client";
// A slow, endless row: the list twice over, moved left by half its length at one steady speed (the linear easing token:
// a marquee's only job is to keep moving). It stops under the pointer, while anything in it has focus, and from its
// own pause button, so it can always be stilled (WCAG 2.2.2). Reduced motion: one still list that wraps, no button.
// Pass the list items as children; the second copy is hidden from assistive tech.
import { useState, type CSSProperties, type ReactNode } from "react";
import { useReduceMotion } from "./useReduceMotion";
import m from "./motion.module.css";

export function Marquee({ label, pause, play, children, className, style }: {
  label: string; pause: string; play: string; children: ReactNode; className?: string; style?: CSSProperties;
}) {
  const reduce = useReduceMotion();
  const [paused, setPaused] = useState(false);
  return (
    <div className={className ? `${m.marquee} ${className}` : m.marquee} style={style} data-paused={paused || undefined}>
      <div className={m.marqueeWindow}>
        <div className={m.marqueeTrack}>
          <ul className={m.marqueeGroup} aria-label={label}>{children}</ul>
          {!reduce && <ul className={m.marqueeGroup} aria-hidden="true">{children}</ul>}
        </div>
      </div>
      {!reduce && (
        <button type="button" className={m.marqueeToggle} aria-label={paused ? play : pause} onClick={() => setPaused((v) => !v)}>
          <svg width={24} height={24} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
            {paused ? <path d="M8 5.5v13l10.5-6.5z" /> : <path d="M9 6v12M15 6v12" />}
          </svg>
        </button>
      )}
    </div>
  );
}
