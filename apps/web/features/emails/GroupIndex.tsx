"use client";
// The short index at the top of /emails/: one link per group with its count. The group in view is lit as you scroll.
import { useEffect, useState } from "react";
import s from "./emails.module.css";

export function GroupIndex({ label, groups }: { label: string; groups: readonly { id: string; title: string; count: number }[] }) {
  const [here, setHere] = useState(groups[0]?.id);

  useEffect(() => {
    const seen = new Map<string, boolean>();
    const io = new IntersectionObserver(
      (list) => {
        for (const e of list) seen.set(e.target.id, e.isIntersecting);
        const first = groups.find((g) => seen.get(g.id));
        if (first) setHere(first.id);
      },
      { rootMargin: "-20% 0px -60% 0px" },
    );
    for (const g of groups) {
      const el = document.getElementById(g.id);
      if (el) io.observe(el);
    }
    return () => io.disconnect();
  }, [groups]);

  return (
    <nav aria-label={label}>
      <ul className={s.index}>
        {groups.map((g) => (
          <li key={g.id}>
            <a href={`#${g.id}`} className={s.indexLink} aria-current={here === g.id ? "true" : undefined}>
              <span>{g.title}</span>
              <span className={s.indexCount}>{g.count}</span>
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
