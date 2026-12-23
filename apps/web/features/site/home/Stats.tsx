"use client";
// "Booking rules, in numbers": the rules every booking runs on, as four figures, under a title that says what the
// numbers are and with labels that explain themselves (owner, 23 Dec 2026, 10:39: "the title for this stat doesnt
// explain anything"). okayish's numbers, measured 23 Dec 2026: the heading comes in word by word, then big cards on their
// own grounds, the label at the top and the figure at the foot; each figure pops up from 28 px low at 0.7 and a −10°
// tilt while its digits roll, and a small figure in the corner moves once. In sherbet's place for its proof row, straight
// after the hero. Every figure is a product rule (sources in site.ts); only numbers roll, the word "Daily" only pops. The
// corner glyphs are ARENA's own: the clock turns over like an hourglass (the hold), the pin drops (check-in at the
// arena), the arrow comes back (the refund), the calendar drops (the daily payout). Reduced motion: all in place.
import type { CSSProperties, ReactNode } from "react";
import { Icon } from "@arena/ui-web";
import { useReveal } from "../motion";
import { Rolling } from "./Rolling";
import { tie } from "./tie";
import { Words, type WordMark } from "./Words";
import h from "./home.module.css";

const TONES = ["night", "chalk", "raised", "mint"] as const;
/** Each card's corner glyph and the one move it makes as the card comes in. */
const GLYPHS: readonly { icon: ReactNode; move: "turn" | "drop" | "back" }[] = [
  { icon: <Icon name="clock" size={32} />, move: "turn" },
  { icon: <Icon name="location" size={32} />, move: "drop" },
  { icon: <Icon name="back" size={32} />, move: "back" },
  { icon: <Icon name="calendar" size={32} />, move: "drop" },
];

export function Stats({ headline, marks, line, cards }: { headline: string; marks?: readonly WordMark[]; line: string; cards: readonly { title: string; line: string }[] }) {
  return (
    <section className={h.stats} aria-labelledby="stats-title">
      <div className={h.wrap}>
        <div className={h.centreHead}>
          <Words id="stats-title" text={headline} marks={marks} className={h.h2} />
          <p className={h.lede}>{tie(line)}</p>
        </div>
        <ul className={h.statsGrid}>
          {cards.map((c, i) => <StatCard key={c.title} figure={c.title} label={c.line} tone={TONES[i % TONES.length]!} glyph={GLYPHS[i]?.icon} move={GLYPHS[i]?.move} index={i} />)}
        </ul>
      </div>
    </section>
  );
}

/** One figure: a number rolls (its unit set small beside it); a word only pops. */
export function StatCard({ figure, label, tone, glyph, move = "drop", index = 0 }: {
  figure: string; label: string; tone: (typeof TONES)[number]; glyph?: ReactNode; move?: "turn" | "drop" | "back"; index?: number;
}) {
  const [ref, state] = useReveal<HTMLLIElement>();
  const parts = /^(\d+)\s*(.*)$/.exec(figure);
  return (
    <li ref={ref} className={h.stat} data-tone={tone} data-reveal={state} style={{ "--i": index } as CSSProperties}>
      <span className={h.statFigure}>
        {parts ? (
          <>
            <Rolling value={parts[1]!} />
            {parts[2] ? <span className={h.statUnit}>{parts[2].startsWith("%") ? parts[2] : ` ${parts[2]}`}</span> : null}
          </>
        ) : figure}
      </span>
      <span className={h.statLabel}>{tie(label)}</span>
      {glyph ? <span className={h.statGlyph} data-glyph={move} aria-hidden="true">{glyph}</span> : null}
    </li>
  );
}
