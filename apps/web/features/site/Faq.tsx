"use client";
// Questions and answers: one button per question, the answer opens under it. The answer fades and rises in (opacity and
// transform only); the row's height changes at once so nothing is animated through layout. The plus turns to a cross.
// `look="cards"`: each question on its own raised card with round corners that steps up a tone under the pointer
// (sherbet's questions, measured 23 Dec 2026; the home's "Good to know").
import { useId, useState } from "react";
import { Icon, cx } from "@arena/ui-web";
import c from "./faq.module.css";

export function Faq({ items, look = "rows", className }: { items: ReadonlyArray<{ q: string; a: string }>; look?: "rows" | "cards"; className?: string }) {
  const id = useId();
  const [open, setOpen] = useState<number | null>(null);
  return (
    <ul className={cx(c.faq, look === "cards" && c.faqCards, className)}>
      {items.map((it, i) => {
        const on = open === i;
        return (
          <li key={it.q} className={c.faqItem} data-open={on || undefined}>
            <h3 className={c.faqHead}>
              <button type="button" id={`${id}-q${i}`} className={c.faqButton} aria-expanded={on} aria-controls={`${id}-a${i}`} onClick={() => setOpen(on ? null : i)}>
                <span className="t-body-strong">{it.q}</span>
                <Icon name="plus" size={20} className={c.faqIcon} />
              </button>
            </h3>
            <div id={`${id}-a${i}`} role="region" aria-labelledby={`${id}-q${i}`} className={c.faqPanel}>
              <div className={c.faqInner}>
                <p className="t-body">{it.a}</p>
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
