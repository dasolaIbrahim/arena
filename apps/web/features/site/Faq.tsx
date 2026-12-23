"use client";
// Questions and answers: one button per question, the answer opens under it. The answer fades and rises in (opacity and
// transform only); the row's height changes at once so nothing is animated through layout. The plus turns to a cross.
import { useId, useState } from "react";
import { Icon } from "@arena/ui-web";
import c from "./coming-soon.module.css";

export function Faq({ items }: { items: ReadonlyArray<{ q: string; a: string }> }) {
  const id = useId();
  const [open, setOpen] = useState<number | null>(null);
  return (
    <ul className={c.faq}>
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
