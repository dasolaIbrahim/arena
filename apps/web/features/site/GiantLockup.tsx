"use client";
// The ARENA lockup at the width of the page, from the brand's own drawing: the Live Pin and the Sora ExtraBold wordmark
// outlines (never typed text), at the book's lockup geometry (the mark 1.75 C tall, the caps centred on it, 0.36 C from
// the dot to the A). It assembles as it scrolls into view: the pin and then each letter rise out of their own window,
// a short step apart, and the Signal dot lights last. Reduced motion, or already on screen: whole and lit.
import { useId, type CSSProperties } from "react";
import { CENTRE_BAR, DOT, HEAD_PATH, LOCKUP, MARK_BOX, PITCH_CUT, WORDMARK } from "@arena/brand";
import { useReveal } from "./motion";
import g from "./giant-lockup.module.css";

/** One letter of the wordmark: its subpaths and its ink box, in font units (the cap line is y 0, the baseline y = C). */
type Letter = { d: string; x0: number; x1: number; y0: number; y1: number };

/**
 * The wordmark path cut into letters. Every subpath starts with an absolute M and uses absolute commands only
 * (M, L, H, V, Q, Z), so each one's ink box can be read off its numbers; subpaths whose boxes overlap belong to one
 * letter (the A and its bar, the R's stem, bowl and leg).
 */
function letters(d: string): Letter[] {
  const parts = d.split(/(?=M)/).filter(Boolean).map((sub) => {
    const xs: number[] = [];
    const ys: number[] = [];
    let cmd = "M";
    let k = 0;
    for (const tok of sub.match(/[MLHVQZ]|-?\d*\.?\d+/g) ?? []) {
      if (/[MLHVQZ]/.test(tok)) {
        cmd = tok;
        k = 0;
        continue;
      }
      const n = Number(tok);
      if (cmd === "H") xs.push(n);
      else if (cmd === "V") ys.push(n);
      else (k++ % 2 === 0 ? xs : ys).push(n);
    }
    return { d: sub, x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys) };
  });
  parts.sort((a, b) => a.x0 - b.x0);
  const out: Letter[] = [];
  for (const part of parts) {
    const last = out[out.length - 1];
    if (last && part.x0 < last.x1) {
      last.d += part.d;
      last.x1 = Math.max(last.x1, part.x1);
      last.y0 = Math.min(last.y0, part.y0);
      last.y1 = Math.max(last.y1, part.y1);
    } else out.push({ ...part });
  }
  return out;
}

const C = WORDMARK.cap;
const LETTERS = letters(WORDMARK.d);
/** The mark, 1.75 C tall; the grid's units to font units. */
const MARK_H = LOCKUP.markC * C;
const S = MARK_H / MARK_BOX.h;
const MARK_W = MARK_BOX.w * S;
/** Where the wordmark starts and where its cap line sits. */
const WORD_X = MARK_W + LOCKUP.gapC * C;
const WORD_Y = (MARK_H - C) / 2;
const W = WORD_X + WORDMARK.width;
/** Grid units to the lockup's units. */
const gx = (x: number) => (x - MARK_BOX.x) * S;
const gy = (y: number) => (y - MARK_BOX.y) * S;
/** A little room round each window, so nothing is shaved at rest. */
const PAD = 0.02 * C;

export function GiantLockup({ className }: { className?: string }) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  const [ref, state] = useReveal<SVGSVGElement>();
  return (
    <svg ref={ref} className={className ? `${g.lockup} ${className}` : g.lockup} viewBox={`0 0 ${W} ${MARK_H}`} data-reveal={state} role="img" aria-label="ARENA">
      <defs>
        <mask id={`${id}-cut`} maskUnits="userSpaceOnUse" x={0} y={-2} width={48} height={50}>
          <path d={HEAD_PATH} fill="#fff" />
          <rect x={PITCH_CUT.x} y={PITCH_CUT.y} width={PITCH_CUT.w} height={PITCH_CUT.h} rx={PITCH_CUT.r} fill="#000" />
          <circle cx={DOT.cx} cy={DOT.cy} r={DOT.ring} fill="#000" />
        </mask>
        <clipPath id={`${id}-pin`}>
          <rect x={gx(6) - PAD} y={gy(4) - PAD} width={gx(42) - gx(6) + 2 * PAD} height={gy(46.5) - gy(4) + 2 * PAD} />
        </clipPath>
        {/* In the wordmark's own units: each window is used inside the group that moves the word into place. */}
        {LETTERS.map((l, i) => (
          <clipPath key={i} id={`${id}-l${i}`}>
            <rect x={l.x0 - PAD} y={l.y0 - PAD} width={l.x1 - l.x0 + 2 * PAD} height={l.y1 - l.y0 + 2 * PAD} />
          </clipPath>
        ))}
      </defs>

      <g clipPath={`url(#${id}-pin)`}>
        <g className={g.part} style={{ "--i": 0 } as CSSProperties}>
          <g transform={`scale(${S}) translate(${-MARK_BOX.x} ${-MARK_BOX.y})`} fill="currentColor">
            <path d={HEAD_PATH} mask={`url(#${id}-cut)`} />
            <rect x={CENTRE_BAR.x} y={CENTRE_BAR.y} width={CENTRE_BAR.w} height={CENTRE_BAR.h} rx={CENTRE_BAR.r} />
          </g>
        </g>
      </g>

      <g transform={`translate(${WORD_X} ${WORD_Y})`} fill="currentColor">
        {LETTERS.map((l, i) => (
          <g key={i} clipPath={`url(#${id}-l${i})`}>
            <path className={g.part} style={{ "--i": i + 1 } as CSSProperties} d={l.d} />
          </g>
        ))}
      </g>

      <circle className={g.dot} style={{ "--i": LETTERS.length + 1 } as CSSProperties} cx={gx(DOT.cx)} cy={gy(DOT.cy)} r={DOT.r * S} />
    </svg>
  );
}
