// The lockup for the footer, in the wordmark's own units (one cap height C = 730), from the brand's shipped geometry:
// the pin 1.75 C tall, 0.36 C from the pin to the A, the wordmark 5.4 C wide (packages/brand LOCKUP and WORDMARK).
// The wordmark's outline path is split at its subpaths into its five letters, each keeping its counters (direction §6).
import { LOCKUP, MARK_BOX, WORDMARK } from "@arena/brand";

const C = 730;
/** Where each letter starts, in font units: A R E N A. */
const STARTS = [0, 896, 1676, 2308, 3168] as const;
const END = 3942;

export const PIN_H = LOCKUP.markC * C;
/** Pin units to lockup units. */
export const PIN_K = PIN_H / MARK_BOX.h;
export const PIN_W = MARK_BOX.w * PIN_K;
/** The wordmark's top-left corner inside the lockup: one gap after the pin, centred on it. */
export const WORD_X = PIN_W + LOCKUP.gapC * C;
export const WORD_Y = (PIN_H - C) / 2;
export const CAP = C;
export const LOCKUP_W = WORD_X + END;
export const LOCKUP_H = PIN_H;

/** Each letter's span along the wordmark, in font units. */
export const LETTER_SPANS: readonly (readonly [number, number])[] = STARTS.map((x, i) => [x, STARTS[i + 1] ?? END] as const);

/** The five letters' paths. */
export const LETTERS: readonly string[] = (() => {
  const out = ["", "", "", "", ""];
  for (const sub of WORDMARK.d.split(/(?=M)/)) {
    if (!sub.trim()) continue;
    const x = parseFloat(sub.slice(1));
    const i = STARTS.filter((s) => x >= s - 0.5).length - 1;
    out[Math.max(0, i)] += sub;
  }
  return out;
})();
