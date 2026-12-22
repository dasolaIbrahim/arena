"use client";
// A09 Reports: yesterday's daily report (the figures, the busiest arenas, bookings by area), a custom report (metric by
// dimension over a date range) with its table and a CSV built here, Print to PDF through the browser with a print
// stylesheet, and the scheduled reports with pause and resume.
import { useState } from "react";
import { en } from "@arena/copy";
import { day, naira } from "@arena/format";
import { REPORT_DIMENSIONS, REPORT_METRICS, REPORT_RANGES, isMoneyMetric, type ReportDimension, type ReportMetric, type ReportRange, type ReportRow } from "@arena/mocks";
import { Button, Skeleton, Switch, cx } from "@arena/ui-web";
import { setSchedulePaused, useAdminAction, useCustomReport, useDailyReport, useSchedules } from "../data";
import { PageHead, PageSkeleton, Panel, QueryState, SectionHead, Select, downloadCsv, useFail } from "../shared";
import { useAdminUi } from "../ui";
import sh from "../shared.module.css";
import s from "./reports.module.css";

const A = en.admin.reports;
const C = en.admin.common;
const pct = (x: number) => `${Math.round(x * 100)}%`;
const signed = (n: number) => (n > 0 ? `+${n}` : String(n));
const num = (v: ReportRow["value"]) => (typeof v === "number" ? v : v.amount);

export function Reports() {
  const ui = useAdminUi();
  const fail = useFail();
  const daily = useDailyReport();
  const sched = useSchedules();
  const [metric, setMetric] = useState<ReportMetric>("bookings");
  const [dim, setDim] = useState<ReportDimension>("venue");
  const [range, setRange] = useState<ReportRange>("7d");
  const [ran, setRan] = useState<{ m: ReportMetric; d: ReportDimension; r: ReportRange } | null>(null);
  const report = useCustomReport(ran?.m ?? metric, ran?.d ?? dim, ran?.r ?? range, ran !== null);
  const pause = useAdminAction(setSchedulePaused, (r) => ui.showToast(r.paused ? A.pausedToast(r.name) : A.resumedToast(r.name), { tone: "info" }), fail);

  const print = () => {
    ui.showToast(A.printing, { tone: "info" });
    setTimeout(() => window.print(), 80);
  };
  const exportReport = () => {
    if (!ran || !report.data) return;
    const money = isMoneyMetric(ran.m);
    downloadCsv(`arena-${ran.m}-by-${ran.d}-${ran.r}`, [A.dimensions[ran.d], A.metrics[ran.m], A.cols.share], report.data.map((r) => [r.key, money ? num(r.value) / 100 : num(r.value), pct(r.share)]));
    ui.showToast(C.exported, { tone: "info" });
  };

  return (
    <div className={s.page}>
      <PageHead title={A.title} line={A.line}>
        <Button variant="secondary" size="m" icon="document" className={s.noPrint} onClick={print}>{C.print}</Button>
      </PageHead>

      <QueryState q={daily} skeleton={<PageSkeleton rows={1} tiles={5} />}>
        {(d) => {
          const areaTotal = d.byArea.reduce((a, r) => a + r.bookings, 0);
          return (
            <Panel className={s.daily} label={A.daily}>
              <SectionHead title={A.daily}><span className={cx("t-caption", sh.secondary)}>{A.dailyFor(day(d.date))}</span></SectionHead>
              <dl className={s.figures}>
                <Fig value={String(d.figures.bookings)} label={A.figures.bookings} note={A.onDayBefore(signed(d.figures.bookingsDelta))} />
                <Fig value={naira(d.figures.gmv.amount)} label={A.figures.gmv} note={A.onDayBefore(`${signed(d.figures.gmvDeltaPct)}%`)} />
                <Fig value={naira(d.figures.commission.amount)} label={A.figures.commission} />
                <Fig value={String(d.figures.newPlayers)} label={A.figures.newPlayers} />
                <Fig value={String(d.figures.newArenas)} label={A.figures.newArenas} />
                <Fig value={pct(d.figures.noShowRate)} label={A.figures.noShowRate} />
                <Fig value={naira(d.figures.refunds.amount)} label={A.figures.refunds} />
                <Fig value={String(d.figures.disputesOpened)} label={A.figures.disputes} note={A.disputesLine(d.figures.disputesOpened, d.figures.disputesClosed)} />
                <Fig value={String(d.figures.moderationCleared)} label={A.figures.moderation} />
                <Fig value={String(d.figures.failedWebhooks)} label={A.figures.webhooks} />
              </dl>
              <div className={s.twoTables}>
                <section className={s.block}>
                  <h3 className={s.h3}>{A.topVenues}</h3>
                  <table className={s.table}>
                    <thead><tr><th>{A.cols.venue}</th><th>{A.cols.area}</th><th className={s.end}>{A.cols.bookings}</th><th className={s.end}>{A.cols.gmv}</th></tr></thead>
                    <tbody>
                      {d.topVenues.map((v) => (
                        <tr key={v.name}><td>{v.name}</td><td className={sh.secondary}>{v.area}</td><td className={cx("tnum", s.end)}>{v.bookings}</td><td className={cx("tnum", s.end)}>{naira(v.gmv.amount)}</td></tr>
                      ))}
                    </tbody>
                  </table>
                </section>
                <section className={s.block}>
                  <h3 className={s.h3}>{A.byArea}</h3>
                  <table className={s.table}>
                    <thead><tr><th>{A.cols.area}</th><th className={s.barCol} aria-hidden="true" /><th className={s.end}>{A.cols.bookings}</th><th className={s.end}>{A.cols.share}</th></tr></thead>
                    <tbody>
                      {d.byArea.map((a) => (
                        <tr key={a.area}>
                          <td>{a.area}</td>
                          <td className={s.barCol}><span className={s.bar} aria-hidden="true"><span className={s.barFill} style={{ width: pct(a.bookings / Math.max(1, d.byArea[0]?.bookings ?? 1)) }} /></span></td>
                          <td className={cx("tnum", s.end)}>{a.bookings}</td>
                          <td className={cx("tnum", s.end, sh.secondary)}>{pct(a.bookings / areaTotal)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </section>
              </div>
            </Panel>
          );
        }}
      </QueryState>

      <Panel className={s.builder} label={A.builder}>
        <SectionHead title={A.builder} />
        <form className={cx(s.controls, s.noPrint)} onSubmit={(e) => { e.preventDefault(); setRan({ m: metric, d: dim, r: range }); }}>
          <Select label={A.metric} value={metric} onChange={(v) => setMetric(v as ReportMetric)} options={REPORT_METRICS.map((m) => ({ value: m, label: A.metrics[m] }))} />
          <Select label={A.dimension} value={dim} onChange={(v) => setDim(v as ReportDimension)} options={REPORT_DIMENSIONS.map((d) => ({ value: d, label: A.dimensions[d] }))} />
          <Select label={A.range} value={range} onChange={(v) => setRange(v as ReportRange)} options={REPORT_RANGES.map((r) => ({ value: r, label: A.ranges[r] }))} />
          <Button type="submit" variant="go" size="m" className={s.run} loading={report.isFetching}>{A.run}</Button>
        </form>
        {ran && (
          <QueryState q={report} skeleton={<Skeleton height={240} radius="var(--radius-md)" />}>
            {(rows) => {
              const money = isMoneyMetric(ran.m);
              const fmt = (v: number) => (money ? naira(v) : String(v));
              const total = rows.reduce((a, r) => a + num(r.value), 0);
              return (
                <div className={s.result}>
                  <div className={s.resultHead}>
                    <h3 className={cx("t-title-m", sh.title)}>{A.resultTitle(A.metrics[ran.m], A.dimensions[ran.d], A.ranges[ran.r])}</h3>
                    <Button variant="secondary" size="s" className={cx(sh.tap, s.noPrint)} icon="document" onClick={exportReport}>{C.exportCsv}</Button>
                  </div>
                  <table className={s.table}>
                    <thead><tr><th>{A.dimensions[ran.d]}</th><th className={s.end}>{A.cols.value}</th><th className={s.end}>{A.cols.share}</th></tr></thead>
                    <tbody>
                      {rows.map((r) => <tr key={r.key}><td>{r.key}</td><td className={cx("tnum", s.end)}>{fmt(num(r.value))}</td><td className={cx("tnum", s.end, sh.secondary)}>{pct(r.share)}</td></tr>)}
                    </tbody>
                    <tfoot><tr><td className="t-body-strong">{A.total}</td><td className={cx("t-body-strong tnum", s.end)}>{fmt(total)}</td><td className={cx("tnum", s.end, sh.secondary)}>100%</td></tr></tfoot>
                  </table>
                </div>
              );
            }}
          </QueryState>
        )}
      </Panel>

      <QueryState q={sched} skeleton={<Skeleton height={220} radius="var(--radius-lg)" />}>
        {(list) => (
          <Panel pad={false} className={cx(s.sched, s.noPrint)} label={A.scheduled}>
            <div className={s.panelHead}><SectionHead title={A.scheduled} /></div>
            <ul className={s.schedList}>
              {list.map((r) => (
                <li key={r.id} className={s.schedRow}>
                  <span className={s.schedText}>
                    <span className="t-body-strong">{r.name}</span>
                    <span className={cx("t-caption", sh.secondary)}>{A.cadence[r.cadence]} · {A.format[r.format]} · {A.to(r.recipients.length)}</span>
                  </span>
                  <span className={cx("t-caption tnum", sh.secondary)}>{r.paused ? A.paused : A.next(day(r.nextAt))}</span>
                  <Switch checked={!r.paused} onChange={(on) => pause.mutate([r.id, !on])} label={r.paused ? A.resume : A.pause} />
                </li>
              ))}
            </ul>
          </Panel>
        )}
      </QueryState>
    </div>
  );
}

/** A number over its label, with an optional line under it ("+14 on the day before"). */
function Fig({ value, label, note }: { value: string; label: string; note?: string }) {
  return (
    <div className={s.fig}>
      <dt className={cx("t-caption", sh.secondary)}>{label}</dt>
      <dd className={s.figValue}>
        <span className="t-score-m">{value}</span>
        {note && <span className={cx("t-caption", sh.secondary)}>{note}</span>}
      </dd>
    </div>
  );
}
