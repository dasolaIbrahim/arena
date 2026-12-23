"use client";
// Three cards that stack as the page moves (sherbet's moments, measured 23 Dec 2026: each card is pinned 120 px from the
// top, and the next slides up over it until it covers it; rounded 44 px corners; the picture inside rises as its card
// comes in). Ours: players with the hoop at night in the brand's Arch, arena owners with the owner's screen laying
// itself flat, tournaments with the bracket drawing itself. The words sit beside the picture, never on it. Phones get
// a plain column, no pinning. Reduced motion: no pinning, no rises.
import type { CSSProperties, ReactNode } from "react";
import { Icon, cx } from "@arena/ui-web";
import { LabelRoll } from "../motion";
import { Words, type WordMark } from "./Words";
import { tie } from "./tie";
import h from "./home.module.css";

export type StackItem = { id: string; headline: string; marks?: readonly WordMark[]; line: string; button?: { label: string; to: string }; tone: "raised" | "night"; visual: ReactNode };

export function Stack({ items }: { items: readonly StackItem[] }) {
  return (
    <section className={h.stack}>
      <ol className={cx(h.wrap, h.stackList)}>
        {items.map((it, i) => <StackCard key={it.id} item={it} index={i} />)}
      </ol>
    </section>
  );
}

export function StackCard({ item, index = 0 }: { item: StackItem; index?: number }) {
  return (
    <li className={h.stackCard} data-tone={item.tone} style={{ "--k": index } as CSSProperties} aria-labelledby={`${item.id}-title`}>
      <div className={h.stackText}>
        <Words id={`${item.id}-title`} text={item.headline} marks={item.marks} className={h.h2} />
        <p className={h.stackLine}>{tie(item.line)}</p>
        {item.button && (
          <a className={cx(h.pill, item.tone === "night" && h.pillLight)} href={item.button.to}>
            <LabelRoll>{item.button.label}</LabelRoll>
            <Icon name="chevron" size={16} className={h.pillIcon} />
          </a>
        )}
      </div>
      <div className={h.stackVisual}>{item.visual}</div>
    </li>
  );
}
