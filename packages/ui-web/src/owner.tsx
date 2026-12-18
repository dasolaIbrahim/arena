"use client";
import { useMemo, useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from "react";
import type { BookingSource } from "@arena/api";
import { en } from "@arena/copy";
import { hour, lagosHHMM } from "@arena/format";
import { cx } from "./cx";
import { Icon } from "./Icon";
import { SegmentedControl } from "./controls";
import s from "./owner.module.css";

export interface LaneBooking { id: string; arenaId: string; start: string; end: string; source: BookingSource; label: string; live?: boolean }

const mins = (iso: string) => {
  const [h = 0, m = 0] = lagosHHMM(iso).split(":").map(Number);
  return h * 60 + m;
};

/**
 * The owner's arenas as columns, hours as rows, a block per booking (its source in words), a Signal "now" line.
 * Headers stick; more than three arenas scroll sideways. Used in M04, Calendar, W01 and W07.
 */
export function ArenaLanes({ arenas, from = 6, till = 23, bookings, now }: { arenas: ReadonlyArray<{ id: string; name: string }>; from?: number; till?: number; bookings: ReadonlyArray<LaneBooking>; now?: string }) {
  const hours = Array.from({ length: till - from }, (_, i) => from + i);
  const top = (m: number) => `calc(${(m - from * 60) / 60} * var(--hour))`;
  const nowM = now ? mins(now) : null;
  return (
    <div className={s.lanes} style={{ "--cols": arenas.length } as CSSProperties}>
      <div className={s.lanesGrid}>
        <div className={s.corner} />
        {arenas.map((a) => <div key={a.id} className={cx("t-label", s.laneHead)}>{a.name}</div>)}
        <div className={s.hours}>
          {hours.map((h) => <span key={h} className={cx("t-caption", s.hourLabel)} style={{ top: top(h * 60) }}>{hour(`${h}:00`)}</span>)}
        </div>
        {arenas.map((a) => (
          <div key={a.id} className={s.lane} style={{ height: `calc(${hours.length} * var(--hour))` }}>
            {hours.map((h) => <span key={h} className={s.hourLine} style={{ top: top(h * 60) }} />)}
            {bookings.filter((b) => b.arenaId === a.id).map((b) => (
              <div key={b.id} className={cx(s.block, s[`src_${b.source}`], b.live && s.blockLive)} style={{ top: top(mins(b.start)), height: `calc(${(mins(b.end) - mins(b.start)) / 60} * var(--hour) - var(--space-1))` }}>
                <span className={cx("t-label", s.blockTitle)}>{b.live && <i className={s.liveDot} aria-hidden="true" />}{b.label}</span>
                <span className={cx("t-caption", s.blockMeta)}>{hour(lagosHHMM(b.start))} · {en.source[b.source]}</span>
              </div>
            ))}
            {nowM !== null && nowM >= from * 60 && nowM <= till * 60 && <span className={s.now} style={{ top: top(nowM) }} aria-label={en.book.now} />}
          </div>
        ))}
      </div>
    </div>
  );
}

/** "Merchant · Legends Court" with a chevron: opens the arena switcher. Sits on the Dugout chrome. */
export function ModePill({ arena, onPress }: { arena: string; onPress?: () => void }) {
  return (
    <button type="button" className={cx("t-label", s.modePill)} onClick={onPress} aria-haspopup="dialog" aria-label={`${en.mode.pill(arena)}. ${en.mode.switchArena}`}>
      {en.mode.pill(arena)}
      <Icon name="down" size={16} />
    </button>
  );
}

/** Player ⇄ Merchant. */
export function ModeSwitch({ mode, onChange }: { mode: "player" | "merchant"; onChange: (m: "player" | "merchant") => void }) {
  return (
    <SegmentedControl label={en.mode.label} value={mode} onChange={onChange} options={[{ value: "player", label: en.mode.player }, { value: "merchant", label: en.mode.merchant }]} />
  );
}

/** Label, value in scoreboard numerals, the change, a sparkline. Web dashboards only. */
export function KpiTile({ label, value, delta, trend = "flat", series }: { label: string; value: string; delta?: string; trend?: "up" | "down" | "flat"; series?: ReadonlyArray<number> }) {
  const path = useMemo(() => {
    if (!series || series.length < 2) return null;
    const lo = Math.min(...series), hi = Math.max(...series), span = hi - lo || 1;
    const pts = series.map((v, i) => [(i / (series.length - 1)) * 100, 28 - ((v - lo) / span) * 24] as const);
    return { d: pts.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join(""), end: pts[pts.length - 1]! };
  }, [series]);
  return (
    <div className={s.kpi}>
      <span className={cx("t-label", s.secondary)}>{label}</span>
      <span className="t-score-l">{value}</span>
      <div className={s.kpiFoot}>
        {delta && <span className={cx("t-caption", s[`trend_${trend}`])}>{delta}</span>}
        {path && (
          <svg className={s.spark} viewBox="0 0 100 32" preserveAspectRatio="none" aria-hidden="true">
            <path d={path.d} vectorEffect="non-scaling-stroke" />
            <circle cx={path.end[0]} cy={path.end[1]} r="2.5" vectorEffect="non-scaling-stroke" />
          </svg>
        )}
      </div>
    </div>
  );
}

export interface Column<T> { key: string; label: string; align?: "start" | "end"; sort?: (a: T, b: T) => number; render: (row: T) => ReactNode; width?: string }

/**
 * Sortable columns, a sticky header, bulk select, row actions, and a focus row that moves with the arrow keys.
 * Dense for admin, comfortable for merchant.
 */
export function DataTable<T>({ columns, rows, getId, getName, density = "comfortable", selectable, actions, label }: {
  columns: ReadonlyArray<Column<T>>; rows: ReadonlyArray<T>; getId: (r: T) => string; getName: (r: T) => string;
  density?: "dense" | "comfortable"; selectable?: boolean; actions?: (r: T) => ReactNode; label: string;
}) {
  const [sort, setSort] = useState<{ key: string; dir: 1 | -1 } | null>(null);
  const [picked, setPicked] = useState<ReadonlySet<string>>(new Set());
  const [focus, setFocus] = useState(0);
  const body = useRef<HTMLTableSectionElement>(null);
  const sorted = useMemo(() => {
    const col = sort && columns.find((c) => c.key === sort.key);
    return col?.sort ? [...rows].sort((a, b) => col.sort!(a, b) * sort!.dir) : rows;
  }, [rows, columns, sort]);
  const all = sorted.length > 0 && sorted.every((r) => picked.has(getId(r)));
  const toggle = (id: string) => setPicked((p) => { const n = new Set(p); if (n.has(id)) n.delete(id); else n.add(id); return n; });
  const move = (e: KeyboardEvent<HTMLTableSectionElement>) => {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    e.preventDefault();
    const next = Math.max(0, Math.min(sorted.length - 1, focus + (e.key === "ArrowDown" ? 1 : -1)));
    setFocus(next);
    (body.current?.rows[next] as HTMLElement | undefined)?.focus();
  };
  return (
    <div className={cx(s.tableWrap, s[density])}>
      {selectable && picked.size > 0 && <div className={cx("t-label", s.bulk)} role="status">{en.table.selected(picked.size)}</div>}
      <table className={s.table} aria-label={label}>
        <thead>
          <tr>
            {selectable && (
              <th className={s.checkCell}>
                <input type="checkbox" className={s.check} checked={all} aria-label={en.table.selectAll} onChange={() => setPicked(all ? new Set() : new Set(sorted.map(getId)))} />
              </th>
            )}
            {columns.map((c) => {
              const dir = sort?.key === c.key ? sort.dir : 0;
              return (
                <th key={c.key} className={cx("t-label", c.align === "end" && s.end)} style={{ width: c.width }} aria-sort={dir === 1 ? "ascending" : dir === -1 ? "descending" : undefined}>
                  {c.sort ? (
                    <button type="button" className={s.sortButton} aria-label={en.table.sortBy(c.label)} onClick={() => setSort(dir === 1 ? { key: c.key, dir: -1 } : dir === -1 ? null : { key: c.key, dir: 1 })}>
                      {c.label}
                      <Icon name="down" size={16} className={cx(s.sortIcon, dir === 1 && s.sortUp, dir !== 0 && s.sortOn)} />
                    </button>
                  ) : c.label}
                </th>
              );
            })}
            {actions && <th aria-hidden="true" />}
          </tr>
        </thead>
        <tbody ref={body} onKeyDown={move}>
          {sorted.map((r, i) => {
            const id = getId(r);
            return (
              <tr key={id} tabIndex={i === focus ? 0 : -1} onFocus={() => setFocus(i)} className={cx(picked.has(id) && s.rowPicked)}>
                {selectable && (
                  <td className={s.checkCell}>
                    <input type="checkbox" className={s.check} checked={picked.has(id)} aria-label={en.table.selectRow(getName(r))} onChange={() => toggle(id)} />
                  </td>
                )}
                {columns.map((c) => <td key={c.key} className={cx("t-body", c.align === "end" && s.end)}>{c.render(r)}</td>)}
                {actions && <td className={s.actions}>{actions(r)}</td>}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
