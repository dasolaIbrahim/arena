// A line split into letters, each its own box, for the letter-by-letter rise (milastone's menu, arvion's hero: each letter
// climbs out of the line's mask a few milliseconds after the one before). Words never break inside, and the whole text is
// hidden from assistive tech: put the plain words beside it (a visually hidden span or an aria-label).
// Each letter carries --c, its index in the line, for the stagger; the host's own CSS animates `.char`.
import { Fragment, type CSSProperties } from "react";
import { cx } from "@arena/ui-web";
import m from "./motion.module.css";

export function Chars({ text, className, charClassName, start = 0 }: { text: string; className?: string; charClassName?: string; start?: number }) {
  let c = start;
  const words = text.split(" ");
  return (
    <span className={cx(m.chars, className)} aria-hidden="true">
      {words.map((word, w) => (
        <Fragment key={w}>
          <span className={m.word}>
            {Array.from(word).map((ch, i) => (
              <span key={i} className={cx(m.char, charClassName)} style={{ "--c": c++ } as CSSProperties}>{ch}</span>
            ))}
          </span>
          {w < words.length - 1 ? " " : null}
        </Fragment>
      ))}
    </span>
  );
}
