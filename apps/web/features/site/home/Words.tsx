"use client";
// A heading that comes in word by word (okayish's headings, measured 23 Dec 2026: each word from nothing and 44 px low,
// a step after the one before). On our tokens: 40 px, the enter duration, 75 ms apart. `on="load"` plays at first
// paint, `on="view"` the first time it scrolls in. The words wrap by themselves, so a heading keeps to its lines at any
// width. `marks` are the hero's grammar on every display headline (owner, 23 Dec 2026, 11:19: "the rest of the display
// texts accross the rest of the landing page of arena website should also have some interesting elements"): each one
// sits after its word, held to it so it never starts a line alone, and rises in with its line as one more word.
// Reduced motion: shown, still.
import { Fragment, type CSSProperties, type ElementType, type ReactNode } from "react";
import { cx } from "@arena/ui-web";
import { useReveal } from "../motion";
import { tie } from "./tie";
import h from "./home.module.css";

export type WordMark = { after: string; node: ReactNode };

/** The word a mark follows: the headline's word as written, or the last of a tied pair ("to\u00a0pitch"). */
const follows = (word: string, after: string) => word === after || word.split("\u00a0").pop() === after;

export function Words({ text, as, id, on = "view", from = 0, marks = [], className }: {
  text: string; as?: ElementType; id?: string; on?: "load" | "view"; from?: number; marks?: readonly WordMark[]; className?: string;
}) {
  const Tag = (as ?? "h2") as ElementType;
  const [ref, state] = useReveal<HTMLElement>();
  // Split on plain spaces only: a short word stays tied to the next one (tie), so it never ends a line.
  const words = tie(text).split(" ");
  const left = [...marks];
  let k = 0;
  return (
    <Tag
      ref={on === "view" ? ref : undefined}
      id={id}
      className={cx(h.words, on === "load" ? h.wordsLoad : h.wordsView, className)}
      data-reveal={on === "view" ? state : undefined}
      style={{ "--w-from": from } as CSSProperties}
    >
      {words.map((w, i) => {
        const at = left.findIndex((m) => follows(w, m.after));
        const mark = at >= 0 ? left.splice(at, 1)[0] : undefined;
        const word = <span className={h.word} style={{ "--w": k++ } as CSSProperties}>{w}</span>;
        return (
          <Fragment key={i}>
            {mark ? (
              <span className={h.held}>
                {word}{"\u00a0"}
                <span className={cx(h.word, h.markIn)} style={{ "--w": k++ } as CSSProperties} aria-hidden="true">{mark.node}</span>
              </span>
            ) : word}
            {i < words.length - 1 ? " " : null}
          </Fragment>
        );
      })}
    </Tag>
  );
}
