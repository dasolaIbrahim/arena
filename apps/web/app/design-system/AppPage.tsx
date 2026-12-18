"use client";
// One page of the design-system web app (owner, 19 Dec 2026: "each of them should have a scondary menu (top nav bar
// sticks at the top) and users can switch between sub categories within that menu" · "the design system should be
// built like a web app lightweight"). A fixed app bar holds the page title and its sub-categories; only the content
// pane below it scrolls. The chosen sub-category is in the URL hash, so /design-system/web/#booking opens on Booking.
import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { IconButton } from "@arena/ui-web";
import { OPEN_MENU } from "./Nav";
import s from "./ds.module.css";

export type SubItem = { id: string; label: string };

/** The active sub-category, kept in the URL hash. */
export function useSubPage(items: readonly SubItem[]) {
  const [active, setActive] = useState(items[0]?.id ?? "");
  // True once the URL hash has been read in the browser (the first render matches the server, which has no hash).
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const read = () => {
      const h = decodeURIComponent(window.location.hash.slice(1));
      if (items.some((i) => i.id === h)) setActive(h);
      setReady(true);
    };
    read();
    window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
  }, [items]);
  const choose = useCallback((id: string) => {
    setActive(id);
    history.replaceState(null, "", `#${id}`);
  }, []);
  return [active, choose, ready] as const;
}

/** The fixed bar: menu button (phones), title, and the row of sub-category tabs. */
export function AppBar({ title, items, active, onChoose }: { title: string; items: readonly SubItem[]; active: string; onChoose: (id: string) => void }) {
  const list = useRef<HTMLDivElement>(null);
  useEffect(() => {
    list.current?.querySelector<HTMLElement>(`[data-id="${CSS.escape(active)}"]`)?.scrollIntoView({ block: "nearest", inline: "nearest" });
  }, [active]);

  // Arrow keys move between tabs, as in any tab bar.
  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const i = items.findIndex((x) => x.id === active);
    const next = e.key === "ArrowRight" ? i + 1 : e.key === "ArrowLeft" ? i - 1 : e.key === "Home" ? 0 : e.key === "End" ? items.length - 1 : -2;
    if (next === -2) return;
    e.preventDefault();
    const id = items[(next + items.length) % items.length]?.id;
    if (!id) return;
    onChoose(id);
    list.current?.querySelector<HTMLElement>(`[data-id="${CSS.escape(id)}"]`)?.focus();
  };

  return (
    <header className={s.appBar}>
      <div className={s.appTitleRow}>
        <IconButton icon="menu" label="Open the menu" tone="plain" className={s.menuBtn} aria-controls="ds-menu" onClick={() => window.dispatchEvent(new Event(OPEN_MENU))} />
        <h1 className={`t-title-m ${s.appTitle}`}>{title}</h1>
      </div>
      {items.length > 1 && (
        <div ref={list} role="tablist" aria-label={`${title} sections`} className={s.tabs} onKeyDown={onKey}>
          {items.map((i) => {
            const on = i.id === active;
            return (
              <button
                key={i.id}
                type="button"
                role="tab"
                id={`tab-${i.id}`}
                data-id={i.id}
                aria-selected={on}
                aria-controls="ds-pane"
                tabIndex={on ? 0 : -1}
                className={`t-label ${s.tab} ${on ? s.tabOn : ""}`}
                onClick={() => onChoose(i.id)}
              >
                {i.label}
              </button>
            );
          })}
        </div>
      )}
    </header>
  );
}

/** The scrolling content pane; it goes back to the top when the sub-category changes. */
export function Pane({ active, children, wide }: { active: string; children: ReactNode; wide?: boolean }) {
  const pane = useRef<HTMLElement>(null);
  useEffect(() => {
    pane.current?.scrollTo({ top: 0 });
  }, [active]);
  return (
    <main ref={pane} id="ds-pane" role="tabpanel" aria-labelledby={`tab-${active}`} className={s.pane} tabIndex={-1}>
      <div key={active} className={`${s.panel} ${wide ? s.panelWide : ""}`}>
        {children}
      </div>
    </main>
  );
}

/** A page of sub-categories: the app bar, then the chosen one in the pane. */
export function AppPage({ title, items, wide }: { title: string; items: ReadonlyArray<SubItem & { content: ReactNode }>; wide?: boolean }) {
  const [active, choose] = useSubPage(items);
  const current = items.find((i) => i.id === active) ?? items[0];
  if (!current) return null;
  return (
    <>
      <AppBar title={title} items={items} active={current.id} onChoose={choose} />
      <Pane active={current.id} wide={wide}>
        {current.content}
      </Pane>
    </>
  );
}
