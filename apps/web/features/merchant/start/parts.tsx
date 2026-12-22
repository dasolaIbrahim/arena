"use client";
// The owner start's own parts, shown in Floodlight (Web components · Owner start): the step marker, the step rail, the
// ID photo drop zone, the NIN check line, the status hero and the setup list. Presentational: state comes in as props.
import Link from "next/link";
import { useRef, useState, type DragEvent, type ReactNode } from "react";
import { PinMark, type Status } from "@arena/brand";
import { en } from "@arena/copy";
import { Button, Icon, cx } from "@arena/ui-web";
import type { SetupRow, SetupState } from "../data-start";
import s from "./start.module.css";

const D = en.merchantWeb.ownerStartDesk;

// ── Step marker: a number to do (chalk for the one open now or next), a check when done, an alert to fix.
export type MarkerState = "todo" | "current" | "done" | "error" | SetupState;
const MARKER_WORD: Record<MarkerState, string> = { todo: D.status.todo, next: D.status.todo, current: D.status.current, done: D.status.done, error: D.status.error };
export function StepMarker({ state, n }: { state: MarkerState; n: number }) {
  return (
    <span className={cx("t-label", "tnum", s.marker, s[`marker_${state}`])}>
      {state === "done" ? <Icon name="check" size={16} /> : state === "error" ? <Icon name="alert" size={16} /> : n}
      <span className={s.srOnly}>{MARKER_WORD[state]}</span>
    </span>
  );
}

// ── Step rail: sticky beside the step on a laptop; a finished step goes back to it, a step not reached is quiet.
export interface RailStep { key: string; title: string; line: string; state: "todo" | "current" | "done" | "error"; open: boolean }
export function StepRail({ steps, label, onPick, foot }: { steps: RailStep[]; label: string; onPick?: (i: number) => void; foot?: ReactNode }) {
  return (
    <nav className={s.railNav} aria-label={label}>
      <ol className={s.rail}>
        {steps.map((st, i) => (
          <li key={st.key} className={cx(s.railItem, i < steps.length - 1 && s.railJoin)}>
            <button
              type="button"
              className={cx(s.railStep, st.state === "current" && s.railCurrent)}
              aria-current={st.state === "current" ? "step" : undefined}
              disabled={!st.open}
              onClick={() => onPick?.(i)}
            >
              <StepMarker state={st.state} n={i + 1} />
              <span className={s.railText}>
                <span className={cx("t-label", s.railName)}>{st.title}</span>
                <span className={cx("t-caption", s.railLine)}>{st.line}</span>
              </span>
            </button>
          </li>
        ))}
      </ol>
      {foot && <div className={s.railFoot}>{foot}</div>}
    </nav>
  );
}

/** Under 900 px the rail folds into one line and a thin bar. */
/** The rail's compact form under 900 px. `always` shows it at any width (Floodlight). */
export function StepBar({ n, total, title, aside, always = false }: { n: number; total: number; title: string; aside?: ReactNode; always?: boolean }) {
  return (
    <div className={cx(s.bar, always && s.barAlways)}>
      <div className={s.barRow}>
        <span className="t-label">{D.stepOf(n, total)} · {title}</span>
        {aside}
      </div>
      <span className={s.barTrack} aria-hidden="true"><span className={s.barOn} style={{ transform: `scaleX(${n / total})` }} /></span>
    </div>
  );
}

// ── ID photo drop zone
/** The quality check comes back with the upload (instant): uploading, then ok or too blurry; or the upload failed. */
export type DropState = "idle" | "uploading" | "blurry" | "failed" | "ok";
export function DropZone({ state, progress = 0, preview, error, onFiles, onRetry, inputId, forceOver = false }: {
  state: DropState;
  progress?: number;
  preview?: string | null;
  /** A refused file (wrong type, too big): said under the zone, which stays ready for the next one. */
  error?: string | null;
  onFiles: (files: FileList) => void;
  onRetry?: () => void;
  inputId?: string;
  /** Floodlight: show the drag-over look without a drag. */
  forceOver?: boolean;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [over, setOver] = useState(false);
  const depth = useRef(0);
  const busy = state === "uploading";
  const drop = {
    onDragEnter: (e: DragEvent) => { e.preventDefault(); depth.current += 1; if (!busy) setOver(true); },
    onDragOver: (e: DragEvent) => { e.preventDefault(); e.dataTransfer.dropEffect = busy ? "none" : "copy"; },
    onDragLeave: () => { depth.current = Math.max(0, depth.current - 1); if (depth.current === 0) setOver(false); },
    onDrop: (e: DragEvent) => { e.preventDefault(); depth.current = 0; setOver(false); if (!busy && e.dataTransfer.files.length) onFiles(e.dataTransfer.files); },
  };
  const browse = () => input.current?.click();
  const picker = <input ref={input} id={inputId} type="file" accept="image/jpeg,image/png" hidden onChange={(e) => { if (e.target.files?.length) onFiles(e.target.files); e.target.value = ""; }} />;
  const isOver = over || forceOver;

  if (state === "idle" || !preview) {
    return (
      <div className={s.dropField}>
        <div className={cx(s.drop, isOver && s.dropOver)} {...drop}>
          <Icon name="gallery" size={32} className={s.dropIcon} />
          <div className={s.dropText}>
            <span className="t-body-strong">{isOver ? D.photo.dropNow : D.photo.drop}</span>
            <span className={cx("t-caption", s.secondary)}>{D.photo.accepts}</span>
          </div>
          <Button variant="secondary" size="m" onClick={browse} aria-describedby={error ? `${inputId}-error` : undefined}>{D.photo.browse}</Button>
          {picker}
        </div>
        {error && <p id={`${inputId}-error`} className={cx("t-caption", s.fieldError)} role="alert"><Icon name="alert" size={16} />{error}</p>}
      </div>
    );
  }

  return (
    <div className={s.dropField} {...drop}>
      <div className={cx(s.previewFrame, isOver && s.dropOver)}>
        {/* eslint-disable-next-line @next/next/no-img-element -- an object or data URL of the owner's own file */}
        <img className={cx(s.previewImg, (state === "blurry" || state === "failed") && s.previewDim)} src={preview} alt={D.photo.label} />
        {busy && (
          <span className={s.previewBar} aria-hidden="true">
            <span className={s.previewBarOn} style={{ transform: `scaleX(${progress / 100})` }} />
          </span>
        )}
      </div>
      <div className={s.dropStatus} aria-live="polite">
        {state === "uploading" && <span className={cx("t-caption", s.secondary, "tnum")}>{D.photo.uploading(progress)}</span>}
        {state === "ok" && <span className={cx("t-label", s.withIcon)}><Icon name="check" size={16} />{en.merchant.signup.photo.sharp}</span>}
        {state === "blurry" && <span className={cx("t-label", s.fieldErrorText, s.withIcon)} role="alert"><Icon name="alert" size={16} />{en.merchant.signup.photo.blurry}</span>}
        {state === "failed" && <span className={cx("t-label", s.fieldErrorText, s.withIcon)} role="alert"><Icon name="alert" size={16} />{D.photo.failed}</span>}
        <span className={s.dropActions}>
          {state === "failed" && onRetry && <Button variant="secondary" size="s" onClick={onRetry}>{en.merchantWeb.states.retry}</Button>}
          {(state === "ok" || state === "blurry" || state === "failed") && <Button variant={state === "blurry" ? "secondary" : "ghost"} size="s" onClick={browse}>{D.photo.another}</Button>}
        </span>
        {picker}
      </div>
      {error && <p className={cx("t-caption", s.fieldError)} role="alert"><Icon name="alert" size={16} />{error}</p>}
    </div>
  );
}

export function Spinner() {
  return <span className={s.spinner} aria-hidden="true" />;
}

// ── NIN check: checking · matched · no match (with what to do) · couldn't reach NIMC
export type NinCheck = "idle" | "checking" | "match" | "nomatch" | "failed";
export function NinResult({ state, name, onRetry }: { state: NinCheck; name?: string | null; onRetry?: () => void }) {
  const N = en.merchant.signup.nin;
  return (
    <div className={s.ninResult} aria-live="polite">
      {state === "checking" && <p className={cx("t-body", s.secondary, s.withIcon, s.rise)}><Spinner />{N.checking}</p>}
      {state === "match" && (
        <p className={cx("t-body-strong", s.matched, s.rise)}><Icon name="check" size={20} />{N.match(name ?? "")}</p>
      )}
      {state === "nomatch" && (
        <div className={cx(s.todo, s.rise)}>
          <span className="t-label">{D.nin.whatToDo}</span>
          <span className={cx("t-body", s.secondary)}>{N.whatToDo}</span>
        </div>
      )}
      {state === "failed" && (
        <div className={cx(s.failedRow, s.rise)} role="alert">
          <span className={cx("t-body", s.withIcon)}><Icon name="alert" size={20} className={s.fieldErrorText} />{D.nin.failed}</span>
          {onRetry && <Button variant="secondary" size="s" onClick={onRetry}>{en.merchantWeb.states.retry}</Button>}
        </div>
      )}
    </div>
  );
}

// ── Status hero: the Live Pin with the status in its shoulder, one headline in capitals, one line.
export function StatusHero({ status, title, line, children }: { status: Status; title: string; line: string; children?: ReactNode }) {
  return (
    <header className={s.hero}>
      <PinMark size={96} status={status} title={title} className={s.heroPin} />
      <div className={s.heroText}>
        <h1 className={cx("t-display-m", s.heroTitle)}>{title}</h1>
        <p className={cx("t-body", s.secondary)}>{line}</p>
      </div>
      {children}
    </header>
  );
}

// ── Setup list: three rows, each a marker (the symbol) and a line that leads with the state (the label).
export function SetupList({ rows }: { rows: SetupRow[] }) {
  return (
    <ol className={s.setupList}>
      {rows.map((r, i) => {
        const inner = (
          <>
            <StepMarker state={r.state} n={i + 1} />
            <span className={s.setupText}>
              <span className="t-body-strong">{r.title}</span>
              <span className={cx("t-caption", s.secondary)}>{r.line}</span>
            </span>
            {r.href ? <Icon name="chevron" size={20} className={s.secondary} /> : <span />}
          </>
        );
        return (
          <li key={r.key} className={s.setupItem}>
            {r.href ? <Link href={r.href} className={cx(s.setupRow, s.setupLink)}>{inner}</Link> : <div className={s.setupRow}>{inner}</div>}
          </li>
        );
      })}
    </ol>
  );
}
