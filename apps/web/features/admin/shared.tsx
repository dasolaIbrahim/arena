"use client";
// Pieces every console screen shares: the page head, the four states over a query, a quiet panel, kbd hints, a status
// mark (symbol + word), the activity line ("Removed by Ada · 7:42 pm"), figures, a select, a textarea, the reason
// dialog every decision goes through, time-ago words, and the client-side CSV download.
import { useCallback, useEffect, useId, useState, type KeyboardEvent, type ReactNode, type TextareaHTMLAttributes } from "react";
import { ApiError } from "@arena/api";
import type { UseQueryResult } from "@tanstack/react-query";
import { en } from "@arena/copy";
import type { IconName } from "@arena/icons";
import { clock, day } from "@arena/format";
import { showcase, type Decision } from "@arena/mocks";
import { Banner, Button, Dialog, EmptyState, Icon, Skeleton, cx, type ButtonVariant } from "@arena/ui-web";
import { PINNED_NOW, errorCode, type ActivityWhat } from "./data";
import { useAdminUi } from "./ui";
import s from "./shared.module.css";

const A = en.admin;

/** The clock every console screen shares: the showcase evening, the same on the server and the client. */
export const useAdminNow = () => PINNED_NOW;

/** The toast for a write that failed: the network's words when it has them, the console's otherwise. */
export function useFail() {
  const ui = useAdminUi();
  return useCallback((e: unknown) => ui.showToast(e instanceof ApiError ? en.errors[e.code] : A.states.failed, { tone: "error" }), [ui]);
}

/** One row of a fact list: the label, then the value. */
export function Fact({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className={s.fact}>
      <dt className={cx("t-caption", s.secondary)}>{label}</dt>
      <dd className="t-body">{children}</dd>
    </div>
  );
}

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
export function Panel({ children, className, pad = true, label }: { children: ReactNode; className?: string; pad?: boolean; label?: string }) {
  return <section className={cx(s.panel, pad && s.panelPad, className)} aria-label={label}>{children}</section>;
}

/** A section heading inside the page: 20/600 and an optional right-hand control. */
export function SectionHead({ title, children, as: Tag = "h2", id }: { title: string; children?: ReactNode; as?: "h2" | "h3"; id?: string }) {
  return (
    <div className={s.sectionHead}>
      <Tag id={id} className={cx("t-title-m", s.title)}>{title}</Tag>
      {children}
    </div>
  );
}

/**
 * Loading, empty, error and offline for one query. While loading: the screen's own skeleton. With no data: the offline or
 * error state with Try again. With data but a failed refetch: the data stays and a banner says so.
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
          title={offline ? A.states.offlineTitle : A.states.errorTitle}
          body={offline ? A.states.offlineBody : en.errors[errorCode(q.error)]}
          action={A.states.retry}
          onAction={() => void q.refetch()}
          art={offline ? "map" : "pitch"}
        />
      </Panel>
    );
  }
  const stale = q.isError && errorCode(q.error) === "offline";
  const failed = q.isError && !stale;
  return (
    <>
      {stale && <Banner tone="offline">{A.states.offlineStale}</Banner>}
      {failed && <Banner tone="warning" action={A.states.retry} onAction={() => void q.refetch()}>{A.states.errorTitle}</Banner>}
      {isEmpty?.(q.data) && empty ? empty : children(q.data)}
    </>
  );
}

/** Content-shaped loading blocks for a page: a head line and a few panels. */
export function PageSkeleton({ rows = 3, tiles = 0 }: { rows?: number; tiles?: number }) {
  return (
    <div className={s.skeleton}>
      <Skeleton width={240} height={30} radius="var(--radius-xs)" />
      <Skeleton width={360} height={20} />
      {tiles > 0 && <div className={s.skeletonTiles} style={{ gridTemplateColumns: `repeat(${tiles}, minmax(0, 1fr))` }}>{Array.from({ length: tiles }, (_, i) => <Skeleton key={i} height={132} radius="var(--radius-lg)" />)}</div>}
      {Array.from({ length: rows }, (_, i) => <Skeleton key={i} height={i === 0 ? 120 : 220} radius="var(--radius-lg)" />)}
    </div>
  );
}

/** A key cap: quiet, 14, on the selected tone. */
export function Kbd({ children, className }: { children: ReactNode; className?: string }) {
  return <kbd className={cx("t-caption", s.kbd, className)}>{children}</kbd>;
}

export type MarkTone = "ok" | "warn" | "bad" | "quiet" | "plain";
/** A status: its symbol and its word, never a colour alone. */
export function Mark({ icon, tone = "plain", children, className, strong }: { icon: IconName; tone?: MarkTone; children: ReactNode; className?: string; strong?: boolean }) {
  return (
    <span className={cx(strong ? "t-label" : "t-body", s.mark, s[`mark_${tone}`], className)}>
      <Icon name={icon} size={16} className={s.markIcon} />
      <span className={s.markWord}>{children}</span>
    </span>
  );
}

const ACT_ICON: Record<ActivityWhat, IconName> = { approved: "check", deleted: "trash", banned: "close", upheld: "minus", removed: "check", escalated: "chevron", refunded: "card", matched: "check", written_off: "document", suspended: "close", restored: "check" };
/** "Removed by Ada · 7:42 pm": every decision says who and when. */
export function ActivityLine({ what, decision, className, subject }: { what: ActivityWhat; decision: Decision; className?: string; subject?: string }) {
  return (
    <span className={cx("t-caption", s.activity, className)}>
      <Icon name={ACT_ICON[what]} size={16} className={s.activityIcon} />
      <span>{subject ? `${subject} · ` : ""}{A.decision.line(A.decision[what], decision.by, clock(decision.at))}</span>
    </span>
  );
}

/** Numbers over their labels, left aligned, in a row (the brain's figures: real numbers, not cards). */
export function Figures({ items, className }: { items: ReadonlyArray<{ value: string; label: string }>; className?: string }) {
  return (
    <dl className={cx(s.figures, className)}>
      {items.map((f) => (
        <div key={f.label} className={s.figure}>
          <dt className={cx("t-caption", s.secondary)}>{f.label}</dt>
          <dd className="t-score-m">{f.value}</dd>
        </div>
      ))}
    </dl>
  );
}

/** A labelled native select in the kit's field shape. */
export function Select({ label, value, onChange, options, className, hideLabel }: { label: string; value: string; onChange: (v: string) => void; options: ReadonlyArray<{ value: string; label: string }>; className?: string; hideLabel?: boolean }) {
  const id = useId();
  return (
    <div className={cx(s.field, className)}>
      <label htmlFor={id} className={cx("t-label", s.secondary, hideLabel && s.srOnly)}>{label}</label>
      <div className={s.selectBox}>
        <select id={id} className={cx("t-body", s.select)} value={value} onChange={(e) => onChange(e.target.value)}>
          {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
        <Icon name="down" size={16} className={s.selectChev} />
      </div>
    </div>
  );
}

/** A labelled textarea in the kit's field shape. */
export function TextArea({ label, note, className, id, ...rest }: { label: string; note?: string } & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const auto = useId();
  const fid = id ?? auto;
  return (
    <div className={cx(s.field, className)}>
      <label htmlFor={fid} className={cx("t-label", s.secondary)}>{label}</label>
      <textarea id={fid} className={cx("t-body", s.textarea)} aria-describedby={note ? `${fid}-note` : undefined} {...rest} />
      {note && <p id={`${fid}-note`} className={cx("t-caption", s.secondary, s.note)}>{note}</p>}
    </div>
  );
}

/**
 * Every decision goes through this: a question, the preset reasons as a radio list (1 to 9 pick one), a note (required
 * for "Something else" or when the action asks for it), one button in the action's tone. ⌘↵ confirms.
 */
export function ReasonDialog({ open, title, line, reasons, confirm, tone = "danger", pending, noteRequired, onClose, onConfirm }: {
  open: boolean;
  title: string;
  line?: string;
  reasons?: Readonly<Record<string, string>>;
  confirm: string;
  tone?: ButtonVariant;
  pending?: boolean;
  noteRequired?: boolean;
  onClose: () => void;
  onConfirm: (reason: string | undefined, note: string) => void;
}) {
  const [reason, setReason] = useState<string | null>(null);
  const [note, setNote] = useState("");
  const name = useId();
  useEffect(() => {
    if (open) { setReason(null); setNote(""); }
  }, [open]);
  const entries = Object.entries(reasons ?? {});
  const needsNote = noteRequired || reason === "other";
  const ready = (entries.length === 0 || reason !== null) && (!needsNote || note.trim().length > 0);
  const submit = () => { if (ready && !pending) onConfirm(reason ? reasons?.[reason] : undefined, note); };
  const keys = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) { e.preventDefault(); submit(); return; }
    if ((e.target as HTMLElement).tagName === "TEXTAREA") return;
    const n = Number(e.key);
    if (n >= 1 && n <= entries.length) { e.preventDefault(); setReason(entries[n - 1]![0]); }
  };
  return (
    <Dialog open={open} title={title} tone={tone === "danger" ? "alert" : "dialog"} onClose={onClose}
      actions={(
        <>
          <Button variant="ghost" size="m" onClick={onClose}>{A.common.cancel}</Button>
          <Button variant={tone} size="m" loading={pending} disabled={!ready} onClick={submit}>
            {confirm}
            <Kbd className={s.confirmKey}>⌘↵</Kbd>
          </Button>
        </>
      )}>
      <div className={s.reasonBody} onKeyDown={keys}>
        {line && <p className={cx("t-body", s.secondary, s.line)}>{line}</p>}
        {entries.length > 0 && (
          <div role="radiogroup" aria-label={A.common.reason} className={s.reasons}>
            {entries.map(([k, label], i) => (
              <label key={k} className={cx(s.reasonRow, reason === k && s.reasonOn)}>
                <input type="radio" name={name} value={k} className={s.radio} checked={reason === k} onChange={() => setReason(k)} data-autofocus={i === 0 || undefined} />
                <span className={s.radioMark} aria-hidden="true" />
                <span className={cx("t-body", s.reasonLabel)}>{label}</span>
                <Kbd>{i + 1}</Kbd>
              </label>
            ))}
          </div>
        )}
        <TextArea
          label={needsNote ? A.common.note : A.common.noteOptional}
          placeholder={A.common.notePlaceholder}
          rows={2}
          maxLength={240}
          value={note}
          onChange={(e) => setNote(e.target.value)}
          data-autofocus={entries.length === 0 || undefined}
        />
        {!ready && <p className={cx("t-caption", s.secondary, s.line)}>{entries.length > 0 && reason === null ? A.common.pickReason : null}</p>}
      </div>
    </Dialog>
  );
}

// ── Words for time
const lagosDate = (ms: number) => new Date(ms + 36e5).toISOString().slice(0, 10);
/** "Just now" · "12 min ago" · "2 h ago" · "Yesterday" · "3 days ago". */
export function ago(iso: string, now: number): string {
  const diff = Math.max(0, now - Date.parse(iso));
  const mins = Math.round(diff / 60_000);
  if (mins < 1) return A.common.justNow;
  if (mins < 60) return A.common.minsAgo(mins);
  const hours = Math.round(mins / 60);
  if (hours < 24 && lagosDate(now) === lagosDate(Date.parse(iso))) return A.common.hoursAgo(hours);
  const days = Math.round(diff / 864e5);
  if (days <= 1) return A.common.yesterday;
  return A.common.daysAgo(days);
}
/** "Today, 3:48 pm" · "Yesterday, 9:15 pm" · "Thu 18 Dec, 7 pm". */
export function whenAt(iso: string, now: number): string {
  const d = lagosDate(Date.parse(iso));
  const label = d === lagosDate(now) ? A.common.today : d === lagosDate(now - 864e5) ? A.common.yesterday : day(iso);
  return `${label}, ${clock(iso)}`;
}
export const isToday = (iso: string) => lagosDate(Date.parse(iso)) === showcase.TODAY;
/** "0.82": a model score, two places. */
export const score = (n: number) => n.toFixed(2);

/** A CSV built here from the rows on screen, downloaded as `name.csv`. */
export function downloadCsv(name: string, header: ReadonlyArray<string>, rows: ReadonlyArray<ReadonlyArray<string | number>>): void {
  const cell = (v: string | number) => {
    const t = String(v);
    return /[",\n]/.test(t) ? `"${t.replace(/"/g, '""')}"` : t;
  };
  const csv = [header, ...rows].map((r) => r.map(cell).join(",")).join("\n");
  const blob = new Blob([`\uFEFF${csv}`], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${name}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}
