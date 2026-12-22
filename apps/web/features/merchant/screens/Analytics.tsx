"use client";
// W14 Analytics, after the dataviz skill: one filter row (the period) above everything it scopes; the fill-rate heatmap
// leads (arena × weekday × hour, one green hue from the palette tokens, binned with a legend, exact values on hover and
// on keyboard focus, a table twin); then revenue by day, no-shows, where bookings come from, top players. No KPI row.
// The arena switcher in the top bar narrows every figure on the page to one pitch.
import { useRouter } from "next/navigation";
import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import type { BookingSource } from "@arena/api";
import { en } from "@arena/copy";
import { dayMonth, hour, naira } from "@arena/format";
import { Avatar, Button, EmptyState, SegmentedControl, Skeleton, cx } from "@arena/ui-web";
import { useOwner, useOwnerAction } from "../data";
import { HOURS, RANGES, analyticsCsv, useAnalytics, type AnalyticsView, type FillRow, type Range } from "../data-account";
import { PageHead, Panel, QueryState, SectionHead, pct } from "../shared";
import { useMerchantUi } from "../ui";
import sh from "../shared.module.css";
import s from "./analytics.module.css";

const A = en.merchantWeb.analyticsDesk;
const W = en.merchantWeb;
const hourLabel = (h: number) => hour(`${h}:00`);
/** Axis money: ₦150k, ₦1.2m. Everything a reader must act on goes through format.naira. */
const nairaAxis = (kobo: number) => {
  const n = kobo / 100;
  if (n >= 1e6) return `₦${(n / 1e6).toFixed(n % 1e6 ? 1 : 0)}m`;
  if (n >= 1e3) return `₦${Math.round(n / 1e3)}k`;
  return naira(kobo);
};
/** Four classes, 25 points each, darkest = emptiest (sequential, one hue; the ramp passes the dataviz ordinal checks). */
const bin = (v: number) => Math.min(3, Math.floor(v * 4));
const BIN_LABELS = ["0–24%", "25–49%", "50–74%", "75–100%"];
const change = (now: number, before: number) => {
  const d = Math.round(((now - before) / before) * 100);
  return { text: `${d > 0 ? "+" : d < 0 ? "−" : ""}${Math.abs(d)}%`, good: d >= 0 };
};

export function Analytics() {
  const ui = useMerchantUi();
  const router = useRouter();
  const owner = useOwner();
  const [range, setRange] = useState<Range>(30);
  const q = useAnalytics(range, ui.arenaId);
  const arena = owner.data?.arenas.find((a) => a.id === ui.arenaId);
  const scope = arena ? arena.name : owner.data?.venue ?? "";
  const exportCsv = useOwnerAction(analyticsCsv, (csv) => {
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `arena-analytics-${range}-days.csv`;
    a.click();
    URL.revokeObjectURL(url);
    ui.showToast(A.exported);
  }, () => ui.showToast(W.states.errorTitle, { tone: "error" }));

  const head = (
    <PageHead title={A.title} line={scope ? A.line(scope, A.ranges[range]) : undefined}>
      <Button variant="secondary" size="m" icon="document" loading={exportCsv.isPending} disabled={!q.data || q.data.fill.length === 0} onClick={() => exportCsv.mutate([range, ui.arenaId])}>{A.export}</Button>
    </PageHead>
  );
  const filters = (
    <div className={s.filters}>
      <SegmentedControl label={A.period} value={String(range)} onChange={(v) => setRange(Number(v) as Range)} options={RANGES.map((r) => ({ value: String(r), label: A.ranges[r] }))} />
    </div>
  );

  return (
    <QueryState
      q={q}
      skeleton={<AnalyticsSkeleton />}
      isEmpty={(d) => d.fill.length === 0}
      empty={<div className={s.page}>{head}<Panel><EmptyState title={A.emptyTitle} body={A.emptyBody} action={A.emptyAction} onAction={() => router.push("/m/arenas/new")} /></Panel></div>}
    >
      {(d) => (
        <div className={s.page}>
          {head}
          {filters}
          <div className={cx(s.body, q.isPlaceholderData && s.stale)} aria-busy={q.isPlaceholderData || undefined}>
            <FillPanel fill={d.fill} />
            <div className={s.row2}>
              <RevenuePanel d={d} />
              <NoShowPanel d={d} />
            </div>
            <div className={s.row3}>
              <SourcesPanel sources={d.sources} />
              <PlayersPanel players={d.players} />
            </div>
          </div>
        </div>
      )}
    </QueryState>
  );
}

/** Chart or table: every chart here has a table twin (dataviz §6). */
function ViewToggle({ value, onChange }: { value: "chart" | "table"; onChange: (v: "chart" | "table") => void }) {
  return <SegmentedControl label={A.view.label} value={value} onChange={onChange} options={[{ value: "chart", label: A.view.chart }, { value: "table", label: A.view.table }]} />;
}

// ── The fill-rate heatmap
type Group = AnalyticsView["fill"][number];
interface Pos { row: number; col: number }

function FillPanel({ fill }: { fill: Group[] }) {
  const [view, setView] = useState<"chart" | "table">("chart");
  const busiest = useMemo(() => {
    let best: { g: Group; r: FillRow; col: number; v: number } | null = null;
    for (const g of fill) for (const r of g.rows) r.cells.forEach((v, col) => { if (v !== null && (!best || v > best.v)) best = { g, r, col, v }; });
    return best as { g: Group; r: FillRow; col: number; v: number } | null;
  }, [fill]);
  return (
    <Panel pad={false} className={s.panel}>
      <div className={s.panelHead}>
        <SectionHead title={A.fill.title}>
          <div className={s.headRight}>
            {busiest && <span className={cx("t-caption", sh.secondary, s.callout)}>{A.fill.busiest(`${fill.length > 1 ? `${busiest.g.name} · ` : ""}${A.days[busiest.r.weekday]} ${hourLabel(HOURS[busiest.col]!)}`, pct(busiest.v))}</span>}
            <ViewToggle value={view} onChange={setView} />
          </div>
        </SectionHead>
        <p className={cx("t-caption", sh.secondary, s.note)}>{A.fill.note}</p>
      </div>
      {view === "chart" ? <Heatmap groups={fill} /> : <FillTable groups={fill} />}
      <Legend />
    </Panel>
  );
}

function Heatmap({ groups }: { groups: Group[] }) {
  const rows = useMemo(() => groups.flatMap((g) => g.rows.map((r) => ({ g, r }))), [groups]);
  const [focus, setFocus] = useState<Pos>({ row: 0, col: 0 });
  const [active, setActive] = useState<Pos | null>(null);
  const [tip, setTip] = useState<{ x: number; y: number; below: boolean } | null>(null);
  const wrap = useRef<HTMLDivElement>(null);
  const hint = useId();
  const cellAt = (p: Pos) => wrap.current?.querySelector<HTMLElement>(`[data-cell="${p.row}-${p.col}"]`) ?? null;
  const show = (p: Pos) => {
    setActive(p);
    const el = cellAt(p);
    const box = wrap.current?.getBoundingClientRect();
    if (!el || !box) return;
    const r = el.getBoundingClientRect();
    const below = r.top - box.top < 72;
    setTip({ x: Math.min(Math.max(r.left - box.left + r.width / 2, 96), box.width - 96), y: below ? r.bottom - box.top + 8 : r.top - box.top - 8, below });
  };
  const move = (e: KeyboardEvent<HTMLDivElement>) => {
    const last = { row: rows.length - 1, col: HOURS.length - 1 };
    const next = { ...focus };
    if (e.key === "ArrowRight") next.col = Math.min(last.col, focus.col + 1);
    else if (e.key === "ArrowLeft") next.col = Math.max(0, focus.col - 1);
    else if (e.key === "ArrowDown") next.row = Math.min(last.row, focus.row + 1);
    else if (e.key === "ArrowUp") next.row = Math.max(0, focus.row - 1);
    else if (e.key === "Home") next.col = 0;
    else if (e.key === "End") next.col = last.col;
    else if (e.key === "Escape") { setActive(null); return; }
    else return;
    e.preventDefault();
    setFocus(next);
    cellAt(next)?.focus();
  };
  const a = active && rows[active.row];
  const v = a ? a.r.cells[active.col] : undefined;
  const starts = groups.map((_, gi) => groups.slice(0, gi).reduce((n, x) => n + x.rows.length, 0));
  return (
    <div className={s.heatScroll}>
      <div ref={wrap} className={s.heatWrap} onPointerLeave={() => setActive(null)}>
        <div role="grid" aria-label={A.fill.grid} aria-describedby={hint} className={s.grid} onKeyDown={move}>
          <div role="row" className={s.gridRow}>
            <span role="columnheader" className={s.corner}><span className={s.srOnly}>{A.fill.legend}</span></span>
            {HOURS.map((h, i) => (
              <span key={h} role="columnheader" className={cx("t-caption", s.hourHead)}>
                <span className={i % 2 === 0 ? undefined : s.srOnly}>{hourLabel(h)}</span>
              </span>
            ))}
          </div>
          {groups.map((g, gi) => (
            <div key={g.arenaId} role="rowgroup" className={s.group}>
              {groups.length > 1 && <div className={cx("t-label", s.groupName)} aria-hidden="true">{g.name}</div>}
              {g.rows.map((r, li) => {
                const ri = starts[gi]! + li;
                return (
                  <div key={r.weekday} role="row" className={s.gridRow}>
                    <span role="rowheader" className={cx("t-caption", s.dayHead)}>
                      <span className={s.srOnly}>{g.name} </span>{A.days[r.weekday]}
                    </span>
                    {r.cells.map((val, col) => {
                      const p = { row: ri, col };
                      const on = active?.row === ri && active.col === col;
                      const words = val === null ? A.fill.closed : A.fill.booked(pct(val));
                      return (
                        <span
                          key={col}
                          role="gridcell"
                          data-cell={`${ri}-${col}`}
                          tabIndex={focus.row === ri && focus.col === col ? 0 : -1}
                          aria-label={A.fill.cell(g.name, A.daysLong[r.weekday]!, hourLabel(HOURS[col]!), words)}
                          className={cx(s.cell, val === null ? s.closed : s[`bin${bin(val)}`], on && s.cellOn)}
                          onPointerEnter={() => show(p)}
                          onFocus={() => { setFocus(p); show(p); }}
                          onBlur={() => setActive(null)}
                        />
                      );
                    })}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
        <span id={hint} className={s.srOnly}>{A.fill.keys}</span>
        {a && tip && v !== undefined && (
          <div className={cx(s.tip, tip.below && s.tipBelow)} style={{ left: tip.x, top: tip.y }} aria-hidden="true">
            <span className="t-body-strong">{v === null ? A.fill.closed : A.fill.booked(pct(v))}</span>
            <span className={cx("t-caption", sh.secondary)}>{a.g.name} · {A.days[a.r.weekday]} {hourLabel(HOURS[active!.col]!)}</span>
          </div>
        )}
      </div>
    </div>
  );
}

function FillTable({ groups }: { groups: Group[] }) {
  return (
    <div className={s.tableScroll}>
      <table className={s.table}>
        <caption className={s.srOnly}>{A.fill.grid}</caption>
        <thead>
          <tr>
            <th scope="col" className="t-label">{W.shell.arena}</th>
            <th scope="col" className="t-label">{A.revenue.day}</th>
            {HOURS.map((h) => <th key={h} scope="col" className={cx("t-label", s.num)}>{hourLabel(h)}</th>)}
          </tr>
        </thead>
        <tbody>
          {groups.flatMap((g) => g.rows.map((r) => (
            <tr key={`${g.arenaId}_${r.weekday}`}>
              <th scope="row" className="t-body-strong">{g.name}</th>
              <td className="t-body">{A.days[r.weekday]}</td>
              {r.cells.map((v, i) => <td key={i} className={cx("t-body tnum", s.num, v === null && sh.secondary)}>{v === null ? "–" : pct(v)}</td>)}
            </tr>
          )))}
        </tbody>
      </table>
    </div>
  );
}

function Legend() {
  return (
    <div className={s.legend}>
      <span className={cx("t-caption", sh.secondary)}>{A.fill.legend}</span>
      <span className={s.ramp} role="list" aria-label={A.fill.legend}>
        {BIN_LABELS.map((l, i) => (
          <span key={l} role="listitem" className={s.rampStep}>
            <span className={cx(s.swatch, s[`bin${i}`])} aria-hidden="true" />
            <span className={cx("t-caption tnum", sh.secondary)}>{l}</span>
          </span>
        ))}
        <span role="listitem" className={s.rampStep}>
          <span className={cx(s.swatch, s.closed)} aria-hidden="true" />
          <span className={cx("t-caption", sh.secondary)}>{A.fill.closed}</span>
        </span>
      </span>
    </div>
  );
}

// ── A line over time: a crosshair that snaps to the nearest day or week, a tooltip, the same on ← → for keyboards.
interface Point { key: string; value: number; tip: string; sub: string; tick?: string }

function useWidth<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [w, setW] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setW(Math.round(e!.contentRect.width)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, w] as const;
}
function niceMax(v: number, steps = 4) {
  if (v <= 0) return 1;
  const raw = v / steps;
  const mag = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * mag).find((x) => x >= raw) ?? raw;
  return step * steps;
}

function LineChart({ points, height, axis, label, yFormat }: { points: Point[]; height: number; axis: boolean; label: string; yFormat?: (v: number) => string }) {
  const [ref, w] = useWidth<HTMLDivElement>();
  const [at, setAt] = useState<number | null>(null);
  const live = useId();
  const n = points.length;
  const padL = axis ? 56 : 6, padR = axis ? 12 : 6, padT = 10, padB = axis ? 30 : 8;
  const plotW = Math.max(1, w - padL - padR), plotH = height - padT - padB;
  const max = niceMax(Math.max(...points.map((p) => p.value), 0));
  const x = (i: number) => padL + (n <= 1 ? plotW / 2 : (i * plotW) / (n - 1));
  const y = (v: number) => padT + plotH - (v / max) * plotH;
  const line = points.map((p, i) => `${i ? "L" : "M"}${x(i).toFixed(1)} ${y(p.value).toFixed(1)}`).join("");
  const area = n ? `${line}L${x(n - 1).toFixed(1)} ${padT + plotH}L${x(0).toFixed(1)} ${padT + plotH}Z` : "";
  const ticks = axis ? [0, 1, 2, 3, 4].map((k) => (max * k) / 4) : [];
  // Date labels thin out on narrow charts so they never touch (counted from the latest day, which always keeps its label).
  const marked = points.map((p, i) => ({ p, i })).filter(({ p }) => p.tick);
  const gap = marked.length > 1 ? Math.abs(x(marked[1]!.i) - x(marked[0]!.i)) : Infinity;
  const keep = Math.max(1, Math.ceil(80 / gap));
  const xTicks = marked.filter((_, j) => (marked.length - 1 - j) % keep === 0);
  const pick = (clientX: number, left: number) => setAt(Math.max(0, Math.min(n - 1, Math.round(((clientX - left - padL) / plotW) * (n - 1)))));
  const key = (e: KeyboardEvent<HTMLDivElement>) => {
    const cur = at ?? n - 1;
    const next = e.key === "ArrowLeft" ? cur - 1 : e.key === "ArrowRight" ? cur + 1 : e.key === "Home" ? 0 : e.key === "End" ? n - 1 : null;
    if (next === null) { if (e.key === "Escape") setAt(null); return; }
    e.preventDefault();
    setAt(Math.max(0, Math.min(n - 1, next)));
  };
  const p = at !== null ? points[at] : null;
  return (
    <div
      ref={ref}
      className={s.chart}
      style={{ height }}
      tabIndex={0}
      aria-label={label}
      aria-describedby={live}
      onKeyDown={key}
      onFocus={() => setAt((v) => v ?? n - 1)}
      onBlur={() => setAt(null)}
      onPointerMove={(e) => pick(e.clientX, e.currentTarget.getBoundingClientRect().left)}
      onPointerLeave={() => setAt(null)}
    >
      {w > 0 && (
        <svg width={w} height={height} className={s.svg} aria-hidden="true">
          {ticks.map((t) => (
            <g key={t}>
              <line x1={padL} x2={w - padR} y1={y(t)} y2={y(t)} className={s.gridLine} />
              <text x={padL - 10} y={y(t)} className={s.tickY} dominantBaseline="middle" textAnchor="end">{yFormat?.(t) ?? t}</text>
            </g>
          ))}
          {!axis && <line x1={padL} x2={w - padR} y1={padT + plotH} y2={padT + plotH} className={s.gridLine} />}
          <path d={area} className={s.area} />
          <path d={line} className={axis ? s.line : s.lineQuiet} />
          {axis && xTicks.map(({ p: tp, i }) => <text key={tp.key} x={x(i)} y={height - 8} className={s.tickX} textAnchor={i === 0 ? "start" : i === n - 1 ? "end" : "middle"}>{tp.tick}</text>)}
          {p && at !== null && <line x1={x(at)} x2={x(at)} y1={padT} y2={padT + plotH} className={s.cross} />}
          {n > 0 && <circle cx={x(p ? at! : n - 1)} cy={y((p ?? points[n - 1]!).value)} r={4} className={s.dot} />}
        </svg>
      )}
      {p && at !== null && w > 0 && (
        <div className={s.tip} style={{ left: Math.min(Math.max(x(at), 80), w - 80), top: y(p.value) - 12 }} aria-hidden="true">
          <span className="t-body-strong tnum">{p.tip}</span>
          <span className={cx("t-caption", sh.secondary)}>{p.sub}</span>
        </div>
      )}
      <span id={live} className={s.srOnly} aria-live="polite">{p ? `${p.sub}: ${p.tip}` : ""}</span>
    </div>
  );
}

function Figure({ value, children }: { value: string; children?: ReactNode }) {
  return (
    <div className={s.figure}>
      <span className="t-score-m">{value}</span>
      {children}
    </div>
  );
}

function RevenuePanel({ d }: { d: AnalyticsView }) {
  const [view, setView] = useState<"chart" | "table">("chart");
  const n = d.revenue.days.length;
  const every = n <= 7 ? 1 : n <= 30 ? 7 : 21;
  const points: Point[] = d.revenue.days.map((x, i) => {
    const dt = new Date(`${x.date}T12:00:00+01:00`).toISOString();
    return { key: x.date, value: x.amount.amount, tip: naira(x.amount.amount), sub: `${A.days[new Date(dt).getUTCDay()]} ${dayMonth(dt)}`, tick: (n - 1 - i) % every === 0 ? (n <= 7 ? A.days[new Date(dt).getUTCDay()] : dayMonth(dt)) : undefined };
  });
  const c = d.revenue.previous ? change(d.revenue.total.amount, d.revenue.previous.amount) : null;
  return (
    <Panel className={s.panelPad}>
      <SectionHead title={A.revenue.title}><ViewToggle value={view} onChange={setView} /></SectionHead>
      <Figure value={naira(d.revenue.total.amount)}>
        <span className={cx("t-caption", c ? (c.good ? s.up : sh.secondary) : sh.secondary)}>{c ? A.revenue.vs(c.text, A.ranges[d.range]) : A.revenue.noPrevious}</span>
      </Figure>
      {view === "chart" ? (
        <LineChart points={points} height={240} axis label={A.revenue.chart} yFormat={nairaAxis} />
      ) : (
        <div className={cx(s.tableScroll, s.tableTall)}>
          <table className={s.table}>
            <caption className={s.srOnly}>{A.revenue.chart}</caption>
            <thead><tr><th scope="col" className="t-label">{A.revenue.day}</th><th scope="col" className={cx("t-label", s.num)}>{A.revenue.amount}</th></tr></thead>
            <tbody>{[...points].reverse().map((p) => <tr key={p.key}><th scope="row" className="t-body">{p.sub}</th><td className={cx("t-body tnum", s.num)}>{p.tip}</td></tr>)}</tbody>
          </table>
        </div>
      )}
    </Panel>
  );
}

function NoShowPanel({ d }: { d: AnalyticsView }) {
  const router = useRouter();
  const ns = d.noShow;
  const pts = ns.previousRate !== null ? Math.round((ns.rate - ns.previousRate) * 100) : null;
  const points: Point[] = ns.weekly.map((v, i) => ({ key: String(i), value: v, tip: `${v}%`, sub: A.noShow.week(i + 1) }));
  return (
    <Panel className={cx(s.panelPad, s.noShow)}>
      <SectionHead title={A.noShow.title} />
      <Figure value={pct(ns.rate)}>
        <span className={cx("t-caption", sh.secondary)}>{A.noShow.count(ns.count)}</span>
        {pts !== null && <span className={cx("t-caption", pts < 0 ? s.up : sh.secondary)}>{pts === 0 ? A.noShow.same : A.noShow.vs(`${pts > 0 ? "+" : "−"}${Math.abs(pts)} pts`)}</span>}
      </Figure>
      <div className={s.spark}>
        <span className={cx("t-caption", s.tertiary)}>{A.noShow.trend}</span>
        <LineChart points={points} height={112} axis={false} label={`${A.noShow.title} · ${A.noShow.trend}`} />
      </div>
      <p className={cx("t-caption", sh.secondary, s.tipLine)}>
        {A.noShow.tip} · <button type="button" className={cx("t-label", s.inlineLink)} onClick={() => router.push("/m/policies")}>{A.noShow.policies}</button>
      </p>
    </Panel>
  );
}

function SourcesPanel({ sources }: { sources: AnalyticsView["sources"] }) {
  const total = sources.reduce((t, x) => t + x.count, 0);
  const top = Math.max(1, ...sources.map((x) => x.count));
  const [on, setOn] = useState<BookingSource | null>(null);
  return (
    <Panel className={s.panelPad}>
      <SectionHead title={A.sources.title}><span className={cx("t-caption", sh.secondary)}>{A.sources.total(total)}</span></SectionHead>
      <ul className={s.bars}>
        {sources.map((x) => {
          const share = total ? x.count / total : 0;
          return (
            <li key={x.source} className={s.barRow} tabIndex={0} aria-label={`${en.source[x.source]}: ${A.sources.tip(x.count, pct(share))}`} onPointerEnter={() => setOn(x.source)} onPointerLeave={() => setOn(null)} onFocus={() => setOn(x.source)} onBlur={() => setOn(null)}>
              <span className={cx("t-body", s.barName)}>{en.source[x.source]}</span>
              <span className={s.barTrack}>
                <span className={s.bar} style={{ width: `${(x.count / top) * 100}%` }} />
                <span className={cx("t-label tnum", s.barValue)}>{pct(share)}</span>
                {on === x.source && <span className={cx("t-caption", s.barTip)} aria-hidden="true">{A.sources.tip(x.count, pct(share))}</span>}
              </span>
            </li>
          );
        })}
      </ul>
    </Panel>
  );
}

function PlayersPanel({ players }: { players: AnalyticsView["players"] }) {
  return (
    <Panel className={s.panelPad}>
      <SectionHead title={A.players.title} />
      <ol className={s.players}>
        {players.map((p, i) => (
          <li key={p.name} className={s.player}>
            <span className={cx("t-label tnum", s.rank)} aria-label={A.players.rank(i + 1)}>{i + 1}</span>
            <Avatar name={p.name} size={32} />
            <span className={s.playerText}>
              <span className="t-body-strong">{p.name}</span>
              <span className={cx("t-caption", sh.secondary)}>{A.players.games(p.games)}</span>
            </span>
            <span className="t-body tnum">{naira(p.spent.amount)}</span>
          </li>
        ))}
      </ol>
    </Panel>
  );
}

function AnalyticsSkeleton() {
  return (
    <div className={s.page}>
      <div className={sh.skeleton}><Skeleton width={160} height={30} /><Skeleton width={280} height={20} /></div>
      <Skeleton width={300} height={44} radius="var(--radius-pill)" />
      <Skeleton height={560} radius="var(--radius-lg)" />
      <div className={s.row2}><Skeleton height={360} radius="var(--radius-lg)" /><Skeleton height={360} radius="var(--radius-lg)" /></div>
    </div>
  );
}
