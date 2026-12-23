// The closing ticker's tiles: a sport pin on the dark raised surface, the Chalk pin and its dot, every tile in the same
// tone (owner, 23 Dec 2026, 10:39: "this section, all the icons should all be in dark mode"). No hooks, so the server
// home can render it.
import type { CSSProperties } from "react";
import { PinMark, type Sport } from "@arena/brand";
import { cx } from "@arena/ui-web";
import h from "./home.module.css";

/** The eight sports, in the order the ticker shows them (twice, so the row is long enough to loop). */
export const SPORTS: readonly Sport[] = ["football5", "basketball", "tennis", "padel", "football11", "volleyball", "track", "swimming"];
export const TICKER: readonly Sport[] = [...SPORTS, ...SPORTS];

export function SportTile({ sport, className, style }: { sport: Sport; className?: string; style?: CSSProperties }) {
  return (
    <span className={cx(h.tile, className)} style={style}>
      <PinMark sport={sport} dot="mono" size={40} color="var(--palette-chalk)" className={h.tilePin} />
    </span>
  );
}
