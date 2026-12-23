"use client";
// "On this page": the sections of a long page as links, with the one being read marked by a 2 px bar and Chalk. The bar is
// the mark (a shape, so colour is not the only sign); Chalk follows it. Shown from a laptop up, and only when there are
// enough sections for an index to help.
import { site } from "@arena/copy";
import { useActiveId } from "../help/useActiveId";
import l from "./legal.module.css";

/** `current` holds one link lit whatever the scroll, for the design-system kit. */
export function SectionIndex({ items, current }: { items: readonly { id: string; label: string }[]; current?: string }) {
  const read = useActiveId(items.map((i) => i.id));
  const active = current ?? read;
  return (
    <nav aria-label={site.legal.contents} className={l.index}>
      <ul role="list">
        {items.map((item) => (
          <li key={item.id}>
            <a href={`#${item.id}`} className={l.indexLink} data-active={active === item.id || undefined} aria-current={active === item.id ? "location" : undefined}>
              {item.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
