"use client";
// Pieces W10 Reviews and W11 Live Feed share (batch 5b · community): a text area in the kit's field shape, and the report
// drawer (pick a reason, add a note, send to ARENA). Built here because the kit has no multi-line field yet; worth
// promoting to packages/ui-web after the batch.
import { useEffect, useId, useRef, useState, type TextareaHTMLAttributes } from "react";
import { en } from "@arena/copy";
import { Button, Icon, SideDrawer, cx } from "@arena/ui-web";
import sh from "../shared.module.css";
import s from "./communityReport.module.css";

const R = en.merchantWeb.reportDesk;

/** Label above, a field that grows with its text, a note and an optional count on one line below. */
export function TextArea({ label, note, count, className, id, autoFocusEnd, hideLabel, ...rest }: { label: string; note?: string; count?: string; autoFocusEnd?: boolean; hideLabel?: boolean } & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const auto = useId();
  const fid = id ?? auto;
  const ref = useRef<HTMLTextAreaElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || !autoFocusEnd) return;
    el.focus();
    el.setSelectionRange(el.value.length, el.value.length);
  }, [autoFocusEnd]);
  return (
    <div className={cx(s.field, className)}>
      <label htmlFor={fid} className={cx("t-label", sh.secondary, hideLabel && s.srOnly)}>{label}</label>
      <textarea ref={ref} id={fid} className={cx("t-body", s.area)} aria-describedby={note ? `${fid}-note` : undefined} {...rest} />
      {(note || count) && (
        <p id={`${fid}-note`} className={cx("t-caption", s.note)}>
          <span>{note}</span>
          {count && <span className="tnum">{count}</span>}
        </p>
      )}
    </div>
  );
}

/** Radio rows: a quiet step up in tone when chosen and a check in the circle. No outlines. */
export function ReasonList<K extends string>({ label, reasons, value, onChange }: { label: string; reasons: Record<K, string>; value: K | null; onChange: (k: K) => void }) {
  const keys = Object.keys(reasons) as K[];
  const move = (i: number) => onChange(keys[i]!);
  return (
    <div className={s.reasons} role="radiogroup" aria-label={label}>
      {keys.map((k, i) => {
        const on = value === k;
        return (
          <button
            key={k}
            type="button"
            role="radio"
            aria-checked={on}
            tabIndex={on || (value === null && i === 0) ? 0 : -1}
            className={cx(s.reason, on && s.reasonOn)}
            onClick={() => onChange(k)}
            onKeyDown={(e) => {
              const step = e.key === "ArrowDown" || e.key === "ArrowRight" ? 1 : e.key === "ArrowUp" || e.key === "ArrowLeft" ? -1 : 0;
              if (!step) return;
              e.preventDefault();
              const next = (i + step + keys.length) % keys.length;
              move(next);
              (e.currentTarget.parentElement?.children[next] as HTMLElement | undefined)?.focus();
            }}
          >
            <span className="t-body">{reasons[k]}</span>
            <span className={cx(s.radio, on && s.radioOn)} aria-hidden="true">{on && <Icon name="check" size={16} />}</span>
          </button>
        );
      })}
    </div>
  );
}

/** The report drawer: what's wrong (one reason), an optional note, and what happens next. */
export function ReportDrawer<K extends string>({ open, title, reasons, lines, pending, onClose, onSend }: {
  open: boolean;
  title: string;
  reasons: Record<K, string>;
  /** What happens after sending, one short line each. */
  lines: string[];
  pending: boolean;
  onClose: () => void;
  onSend: (reason: K, note: string) => void;
}) {
  return (
    <SideDrawer open={open} onClose={onClose} title={title} closeLabel={en.merchantWeb.common.close}>
      {open && <ReportForm reasons={reasons} lines={lines} pending={pending} onSend={onSend} />}
    </SideDrawer>
  );
}

function ReportForm<K extends string>({ reasons, lines, pending, onSend }: { reasons: Record<K, string>; lines: string[]; pending: boolean; onSend: (reason: K, note: string) => void }) {
  const [reason, setReason] = useState<K | null>(null);
  const [note, setNote] = useState("");
  return (
    <form className={s.form} onSubmit={(e) => { e.preventDefault(); if (reason) onSend(reason, note.trim()); }}>
      <fieldset className={s.group}>
        <legend className={cx("t-label", sh.secondary, s.legend)}>{R.why}</legend>
        <ReasonList label={R.why} reasons={reasons} value={reason} onChange={setReason} />
      </fieldset>
      <TextArea label={`${R.note} (${en.merchantWeb.common.optional})`} placeholder={R.notePlaceholder} rows={3} maxLength={400} value={note} onChange={(e) => setNote(e.target.value)} />
      <ul className={s.lines}>
        {lines.map((l) => <li key={l} className={cx("t-caption", sh.secondary, s.line)}><Icon name="info" size={16} />{l}</li>)}
      </ul>
      <div className={s.actions}>
        <Button variant="go" size="m" type="submit" id="send-report" loading={pending} disabled={!reason} reason={reason ? undefined : R.pickReason}>{R.send}</Button>
      </div>
    </form>
  );
}
