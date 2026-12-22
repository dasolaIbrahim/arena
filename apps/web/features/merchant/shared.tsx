"use client";
// Pieces every dashboard screen shares: the page head, the four states (loading · empty · error · offline) over a
// query, a quiet panel, a popover menu, and the "Coming in the next batch" panel for the batch 5b screens.
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import type { UseQueryResult } from "@tanstack/react-query";
import { en } from "@arena/copy";
import type { IconName } from "@arena/icons";
import { Banner, Button, EmptyState, Glass, Icon, Skeleton, cx } from "@arena/ui-web";
import { useExit } from "@arena/ui-web/src/exit";
import { errorCode } from "./data";
import s from "./shared.module.css";

const W = en.merchantWeb;

/** Title at 24, one quiet line under it, the screen's actions on the right (one primary at most). */
export function PageHead({ title, line, children }: { title: string; line?: ReactNode; children?: ReactNode }) {
  return (
    <header className={s.head}>
      <div className={s.headText}>
        <h1 className={cx("t-title-l", s.title)}>{title}</h1>
        {line && <p className={cx("t-body", s.secondary)}>{line}</p>}
      </div>
      {children && <div className={s.headActions}>{children}</div>}
    </header>
  );
}

/** A quiet container one tone up from the canvas, radius 24, padding 24. */
export function Panel({ children, className, pad = true }: { children: ReactNode; className?: string; pad?: boolean }) {
  return <section className={cx(s.panel, pad && s.panelPad, className)}>{children}</section>;
}

/** A section heading inside the page: 20/600 and an optional right-hand control. */
export function SectionHead({ title, children, as: Tag = "h2" }: { title: string; children?: ReactNode; as?: "h2" | "h3" }) {
  return (
    <div className={s.sectionHead}>
      <Tag className={cx("t-title-m", s.title)}>{title}</Tag>
      {children}
    </div>
  );
}

/**
 * Loading, empty, error and offline for one query. While loading: the screen's own skeleton. With no data: the
 * offline or error state with Try again. With data but a failed refetch: the data stays and a banner says so.
 */
export function QueryState<T>({ q, skeleton, isEmpty, empty, children }: {
  q: UseQueryResult<T>;
  skeleton: ReactNode;
  isEmpty?: (data: T) => boolean;
  empty?: ReactNode;
  children: (data: T) => ReactNode;
}) {
  if (q.isPending) return <div aria-busy="true" aria-live="polite">{skeleton}</div>;
  if (q.data === undefined) {
    const offline = errorCode(q.error) === "offline";
    return (
      <Panel>
        <EmptyState
          title={offline ? W.states.offlineTitle : W.states.errorTitle}
          body={offline ? W.states.offlineBody : en.errors[errorCode(q.error)]}
          action={W.states.retry}
          onAction={() => void q.refetch()}
        />
      </Panel>
    );
  }
  const stale = q.isError && errorCode(q.error) === "offline";
  const failed = q.isError && !stale;
  // The data arrives on the house entrance (fade and an 8 px rise) instead of replacing the skeleton in one frame.
  return (
    <div className={s.enter}>
      {stale && <Banner tone="offline">{W.states.offlineStale}</Banner>}
      {failed && <Banner tone="warning" action={W.states.retry} onAction={() => void q.refetch()}>{W.states.errorTitle}</Banner>}
      {isEmpty?.(q.data) && empty ? empty : children(q.data)}
    </div>
  );
}

/** Content-shaped loading blocks for a page: a head line and a few panels. */
export function PageSkeleton({ rows = 3 }: { rows?: number }) {
  return (
    <div className={s.skeleton}>
      <Skeleton width={240} height={30} radius="var(--radius-xs)" />
      <Skeleton width={360} height={20} />
      {Array.from({ length: rows }, (_, i) => <Skeleton key={i} height={i === 0 ? 120 : 220} radius="var(--radius-lg)" />)}
    </div>
  );
}

/** A quiet panel for the screens of the next batch: the screen's name and one line on what it will hold. */
export function ComingSoon({ page }: { page: keyof Omit<typeof W.later, "title"> }) {
  const p = W.later[page];
  return (
    <div className={s.page}>
      <Panel className={s.coming}>
        <span className={cx("t-label", s.secondary)}>{W.later.title}</span>
        <h1 className={cx("t-title-l", s.title)}>{p.name}</h1>
        <p className={cx("t-body", s.secondary, s.comingLine)}>{p.line}</p>
      </Panel>
    </div>
  );
}

export interface MenuItem { id: string; label: ReactNode; icon?: IconName; on?: boolean; href?: string; run?: () => void; keepOpen?: boolean }

/** A popover list under its button (glass, as docs/04 §9 allows for menus). Click outside or Escape closes it. */
export function Menu({ button, items, label, align = "start", className, named }: { button: (open: boolean) => ReactNode; items: MenuItem[]; label: string; align?: "start" | "end"; className?: string; /** The button shows words: they name it (WCAG 2.5.3 Label in Name), and `label` rides along as its title. Icon-only buttons leave this off and are named by `label`. */ named?: boolean }) {
  const [open, setOpen] = useState(false);
  const { mounted, closing } = useExit(open);
  const root = useRef<HTMLDivElement>(null);
  const id = useId();
  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => { if (!root.current?.contains(e.target as Node)) setOpen(false); };
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("pointerdown", away);
    window.addEventListener("keydown", key);
    return () => { document.removeEventListener("pointerdown", away); window.removeEventListener("keydown", key); };
  }, [open]);
  return (
    <div ref={root} className={cx(s.menuRoot, className)}>
      <button type="button" className={s.menuButton} aria-haspopup="menu" aria-expanded={open} aria-controls={id} aria-label={named ? undefined : label} title={named ? label : undefined} onClick={() => setOpen((o) => !o)}>
        {button(open)}
      </button>
      {mounted && (
        <Glass variant="card" className={cx(s.menu, align === "end" && s.menuEnd, closing && s.closing)} role="menu" id={id} aria-label={label}>
          {items.map((it) =>
            it.href ? (
              <a key={it.id} role="menuitem" className={s.menuItem} href={it.href} target={it.href.startsWith("http") ? "_blank" : undefined} rel={it.href.startsWith("http") ? "noreferrer" : undefined} onClick={() => setOpen(false)}>
                {it.icon && <Icon name={it.icon} size={20} />}
                <span className="t-body">{it.label}</span>
              </a>
            ) : (
              <button key={it.id} type="button" role={it.on === undefined ? "menuitem" : "menuitemradio"} aria-checked={it.on} className={cx(s.menuItem, it.on && s.menuItemOn)} onClick={() => { it.run?.(); if (!it.keepOpen) setOpen(false); }}>
                {it.icon && <Icon name={it.icon} size={20} />}
                <span className="t-body">{it.label}</span>
                {it.on && <Icon name="check" size={20} className={s.menuCheck} />}
              </button>
            ),
          )}
        </Glass>
      )}
    </div>
  );
}

/** An inline "Try again" for a failed action, under the thing it belongs to. */
export function RetryLine({ onRetry }: { onRetry: () => void }) {
  return <Button variant="ghost" size="s" onClick={onRetry}>{W.states.retry}</Button>;
}

export const pct = (n: number) => `${Math.round(n * 100)}%`;
export const signed = (n: number, unit = "") => `${n > 0 ? "+" : n < 0 ? "−" : ""}${Math.abs(n)}${unit}`;

/** A labelled native select in the kit's field shape, for days, hours and arenas. */
export function Select({ label, value, onChange, options, className }: { label: string; value: string; onChange: (v: string) => void; options: ReadonlyArray<{ value: string; label: string }>; className?: string }) {
  const id = useId();
  return (
    <div className={cx(s.field, className)}>
      <label htmlFor={id} className={cx("t-label", s.secondary)}>{label}</label>
      <div className={s.selectBox}>
        <select id={id} className={cx("t-body", s.select)} value={value} onChange={(e) => onChange(e.target.value)}>
          {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
        <Icon name="down" size={16} className={s.selectChev} />
      </div>
    </div>
  );
}

/** A drawer form: fields step up one tone from the drawer's ground, two across where they pair, dark pickers. */
export function Form({ children, onSubmit, className }: { children: ReactNode; onSubmit?: () => void; className?: string }) {
  return (
    <form className={cx(s.form, s.lift, className)} onSubmit={(e) => { e.preventDefault(); onSubmit?.(); }}>
      {children}
    </form>
  );
}
export const liftClass = s.lift;
export const pairClass = s.pair;
