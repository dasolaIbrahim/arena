"use client";
// The help centre's search. It filters the guides' titles and summaries as you type, says how many matched, and keeps the
// words honest when nothing does. With no query the page shows what it was given (`children`: the groups, "Start here",
// the contact); with a query the results take its place; with no match the message shows above the same page, so there is
// always somewhere to go.
import { useId, useMemo, useRef, useState, type ReactNode } from "react";
import { site } from "@arena/copy";
import { GuideRow, GuideRows } from "./GuideRow";
import { SearchField } from "./SearchField";
import { searchGuides } from "./search";
import type { GuideMeta } from "./data";
import c from "./help.module.css";

export function HelpSearch({ guides, head, children }: { guides: readonly GuideMeta[]; head: ReactNode; children: ReactNode }) {
  const t = site.help.search;
  const ids = useId();
  const input = useRef<HTMLInputElement>(null);
  const [q, setQ] = useState("");
  const query = q.trim();
  const found = useMemo(() => searchGuides(guides, query), [guides, query]);
  const status = !query ? "" : found.length ? t.results(found.length) : t.empty(query);
  return (
    <>
      <header className={c.head}>
        {head}
        <div role="search" className={c.search}>
          <SearchField id={`${ids}-q`} value={q} onChange={setQ} inputRef={input} describedBy={`${ids}-status`} />
          <p id={`${ids}-status`} role="status" aria-live="polite" className={c.status}>{status}</p>
        </div>
      </header>
      {found.length > 0 ? (
        <GuideRows className={c.results}>
          {found.map((g, i) => (
            <GuideRow key={g.href} href={g.href} title={g.title} summary={g.summary} meta={g.groupTitle} icon={g.icon} index={i} />
          ))}
        </GuideRows>
      ) : (
        children
      )}
    </>
  );
}
