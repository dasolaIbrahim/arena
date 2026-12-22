"use client";
import { useRef, useState, type CSSProperties, type PointerEvent } from "react";
import { hour } from "@arena/format";
import { cx } from "./cx";
import { Icon } from "./Icon";
import s from "./scheduler.module.css";

export type GridKind = "open" | "blocked";
/** A repeating block of hours on one weekday (0 Sunday … 6 Saturday); start and end in minutes from midnight. */
export interface GridBlock { id: string; day: number; start: number; end: number; kind: GridKind; label?: string; overlaps?: boolean }

const hhmm = (m: number) => `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;

/**
 * The owner's week as a grid: days across, hours down (W05). Drag on empty time to draw new hours (the finger and the
 * block move together, snapped to the hour); click a block to edit it; every empty hour is also a button for the
 * keyboard. Open hours are the raised tone, blocked time inside them is hatched. Transform and opacity only.
 */
export function WeekGrid({ days, from = 6, till = 23, blocks, onCreate, onSelect, selectedId, label, cellLabel, kindLabel }: {
  days: ReadonlyArray<{ day: number; label: string }>;
  from?: number;
  till?: number;
  blocks: ReadonlyArray<GridBlock>;
  onCreate?: (day: number, start: number, end: number) => void;
  onSelect?: (block: GridBlock) => void;
  selectedId?: string | null;
  label: string;
  /** "Mon 6 pm": the name of an empty hour for screen readers. */
  cellLabel: (day: string, time: string) => string;
  kindLabel: Record<GridKind, string>;
}) {
  const hours = Array.from({ length: till - from }, (_, i) => from + i);
  const top = (m: number) => `calc(${(m - from * 60) / 60} * var(--hour))`;
  const height = (a: number, b: number) => `calc(${(b - a) / 60} * var(--hour) - var(--space-1))`;
  const [preview, setPreview] = useState<{ day: number; start: number; end: number } | null>(null);
  const drag = useRef<{ day: number; anchor: number; start: number; end: number } | null>(null);

  const hourAt = (e: PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const per = rect.height / hours.length;
    return from + Math.max(0, Math.min(hours.length - 1, Math.floor((e.clientY - rect.top) / per)));
  };
  const down = (day: number) => (e: PointerEvent<HTMLDivElement>) => {
    if (!onCreate || e.button !== 0 || (e.target instanceof Element && e.target.closest("button"))) return;
    const h = hourAt(e);
    drag.current = { day, anchor: h, start: h, end: h + 1 };
    setPreview({ day, start: h * 60, end: (h + 1) * 60 });
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const move = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d) return;
    const h = hourAt(e);
    d.start = Math.min(d.anchor, h);
    d.end = Math.max(d.anchor, h) + 1;
    setPreview({ day: d.day, start: d.start * 60, end: d.end * 60 });
  };
  const up = () => {
    const d = drag.current;
    drag.current = null;
    setPreview(null);
    if (d) onCreate?.(d.day, d.start * 60, d.end * 60);
  };

  return (
    <div className={s.grid} style={{ "--cols": days.length } as CSSProperties} role="group" aria-label={label}>
      <div className={s.head}>
        <div />
        {days.map((d) => <div key={d.day} className={cx("t-label", s.dayHead)}>{d.label}</div>)}
      </div>
      <div className={s.body}>
        <div className={s.hours} style={{ height: `calc(${hours.length} * var(--hour))` }}>
          {hours.map((h) => <span key={h} className={cx("t-caption", s.hourLabel)} style={{ top: top(h * 60) }}>{hour(`${h}:00`)}</span>)}
        </div>
        {days.map((d) => (
          <div key={d.day} className={s.col} style={{ height: `calc(${hours.length} * var(--hour))` }} onPointerDown={down(d.day)} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
            {hours.map((h) => (
              <button key={h} type="button" className={s.cell} style={{ top: top(h * 60) }} aria-label={cellLabel(d.label, hour(`${h}:00`))} onClick={() => onCreate?.(d.day, h * 60, (h + 1) * 60)} />
            ))}
            {[...blocks].filter((b) => b.day === d.day).sort((a, b) => (a.kind === b.kind ? a.start - b.start : a.kind === "open" ? -1 : 1)).map((b) => {
              const inner = (
                <>
                  <span className={cx("t-label", s.blockTitle)}>
                    {b.overlaps && <Icon name="alert" size={16} className={s.warn} />}
                    {b.label ?? kindLabel[b.kind]}
                  </span>
                  <span className={cx("t-caption", s.blockMeta)}>{hour(hhmm(b.start))} to {hour(hhmm(b.end))}</span>
                </>
              );
              const cls = cx(s.block, s[`kind_${b.kind}`], selectedId === b.id && s.blockOn);
              const style = { top: top(b.start), height: height(b.start, b.end) };
              return onSelect ? (
                <button key={b.id} type="button" className={cls} style={style} aria-pressed={selectedId === b.id} onClick={() => onSelect(b)}>{inner}</button>
              ) : (
                <div key={b.id} className={cls} style={style}>{inner}</div>
              );
            })}
            {preview && preview.day === d.day && <span className={s.preview} style={{ top: top(preview.start), height: height(preview.start, preview.end) }} aria-hidden="true" />}
          </div>
        ))}
      </div>
    </div>
  );
}
