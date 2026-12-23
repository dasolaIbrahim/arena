"use client";
// A07 Payments: every Paystack charge against what ARENA has, the mismatches on their own tab, the daily payout reports, filters
// by date, arena and state, and a CSV built here from the rows on screen. A row opens the charge in a drawer with the two
// sides (Paystack says · ARENA has) and the ways to resolve it; each resolution is stamped with who and when.
import { useEffect, useMemo, useState } from "react";
import { en } from "@arena/copy";
import type { IconName } from "@arena/icons";
import { day, naira } from "@arena/format";
import { ADMIN_VENUE_LIST, type PaystackTx, type PayoutReport, type Resolution, type TxState, type WebhookStatus } from "@arena/mocks";
import { Button, DataTable, EmptyState, SegmentedControl, SideDrawer, cx, type Column } from "@arena/ui-web";
import { replayWebhook, resolveTransaction, useAdminAction, useEscrowHeld, usePayoutReports, useTransactions } from "../data";
import { TableKeys } from "../keys";
import { ActivityLine, Fact, Mark, PageHead, PageSkeleton, Panel, QueryState, ReasonDialog, Select, downloadCsv, isToday, useAdminNow, useFail, whenAt, type MarkTone } from "../shared";
import { useAdminUi, usePendingCase } from "../ui";
import sh from "../shared.module.css";
import s from "./payments.module.css";

const A = en.admin.payments;
const C = en.admin.common;
type Tab = "all" | "mismatches" | "payouts";
type Range = "today" | "d7" | "d30";
const DAYS: Record<Range, number> = { today: 1, d7: 7, d30: 30 };
const TX_STATES: TxState[] = ["matched", "mismatch", "refunded", "pending", "failed"];
const STATE: Record<TxState, { icon: IconName; tone: MarkTone }> = { matched: { icon: "check", tone: "ok" }, mismatch: { icon: "alert", tone: "warn" }, refunded: { icon: "card", tone: "quiet" }, pending: { icon: "clock", tone: "quiet" }, failed: { icon: "close", tone: "bad" } };
const HOOK: Record<WebhookStatus, { icon: IconName; tone: MarkTone }> = { ok: { icon: "check", tone: "ok" }, failed: { icon: "alert", tone: "bad" }, late: { icon: "clock", tone: "warn" } };
const PAYOUT: Record<PayoutReport["status"], { icon: IconName; tone: MarkTone }> = { paid: { icon: "check", tone: "ok" }, scheduled: { icon: "calendar", tone: "quiet" } };
type Dialog = { how: Resolution; tx: PaystackTx; amount: number } | null;
const expectedOf = (t: PaystackTx) => t.mismatch?.expected?.amount ?? t.matched?.expected.amount;
const hookLabel = (t: PaystackTx) => (t.webhook.status === "failed" ? A.webhook.failed(t.webhook.attempts) : A.webhook[t.webhook.status]);

export function Payments() {
  const ui = useAdminUi();
  const now = useAdminNow();
  const fail = useFail();
  const tx = useTransactions();
  const payouts = usePayoutReports();
  const escrow = useEscrowHeld();
  const [tab, setTab] = useState<Tab>("all");
  const [range, setRange] = useState<Range>("d7");
  const [venue, setVenue] = useState("all");
  const [state, setState] = useState("all");
  const [openId, setOpenId] = useState<string | null>(null);
  const [dialog, setDialog] = useState<Dialog>(null);
  const [pendingId, clearPending] = usePendingCase("transaction");
  useEffect(() => {
    if (!pendingId) return;
    setTab("all"); setRange("d30"); setVenue("all"); setState("all"); setOpenId(pendingId);
    clearPending();
  }, [pendingId, clearPending]);

  const all = useMemo(() => tx.data ?? [], [tx.data]);
  const mismatches = useMemo(() => all.filter((t) => t.state === "mismatch" && !t.resolution), [all]);
  const rows = useMemo(() => all.filter((t) =>
    (range === "today" ? isToday(t.at) : Date.parse(t.at) >= now - DAYS[range] * 864e5)
    && (venue === "all" || t.venue.id === venue)
    && (tab === "mismatches" ? t.state === "mismatch" && !t.resolution : state === "all" || t.state === state)), [all, range, venue, state, tab, now]);
  const open = all.find((t) => t.id === openId) ?? null;

  const resolve = useAdminAction(resolveTransaction, (r, _id, how) => { ui.showToast(how === "refunded" ? A.refunded(r.reference) : how === "matched" ? A.matched(r.reference) : A.writtenOff(r.reference)); setDialog(null); }, fail);
  const replay = useAdminAction(replayWebhook, (r) => ui.showToast(A.replayed(r.reference)), fail);

  const txCols = useMemo<Column<PaystackTx>[]>(() => {
    const middle: Column<PaystackTx>[] = tab === "mismatches" ? [
      { key: "expected", label: A.cols.expected, align: "end", render: (t) => { const e = expectedOf(t); return e === undefined ? "" : naira(e); } },
      { key: "kind", label: A.cols.kind, render: (t) => (t.mismatch ? A.mismatch[t.mismatch.kind] : "") },
    ] : [
      { key: "matched", label: A.cols.matched, render: (t) => (t.matched ? t.matched.label : <span className={sh.secondary}>{A.unmatched}</span>) },
      { key: "state", label: A.cols.state, sort: (a, b) => a.state.localeCompare(b.state), render: (t) => <Mark icon={STATE[t.state].icon} tone={STATE[t.state].tone}>{A.state[t.state]}</Mark> },
    ];
    return [
      { key: "time", label: A.cols.time, sort: (a, b) => a.at.localeCompare(b.at), render: (t) => <span className={cx("tnum", s.nowrap)}>{whenAt(t.at, now)}</span> },
      { key: "ref", label: A.cols.reference, render: (t) => <span className={cx("tnum", s.nowrap)}>{t.reference}</span> },
      { key: "payer", label: A.cols.payer, render: (t) => t.payer },
      { key: "amount", label: A.cols.amount, align: "end", sort: (a, b) => a.amount.amount - b.amount.amount, render: (t) => <span className={s.nowrap}>{naira(t.amount.amount)}</span> },
      ...middle,
      { key: "webhook", label: A.cols.webhook, render: (t) => <Mark icon={HOOK[t.webhook.status].icon} tone={HOOK[t.webhook.status].tone}>{hookLabel(t)}</Mark> },
      { key: "channel", label: A.cols.channel, render: (t) => A.channel[t.channel] },
    ];
  }, [tab, now]);
  const payoutCols: Column<PayoutReport>[] = [
    { key: "date", label: A.payoutCols.date, render: (p) => day(p.date) },
    { key: "venues", label: A.payoutCols.venues, align: "end", render: (p) => p.venues },
    { key: "gross", label: A.payoutCols.gross, align: "end", render: (p) => naira(p.gross.amount) },
    { key: "commission", label: A.payoutCols.commission, align: "end", render: (p) => naira(p.commission.amount) },
    { key: "fees", label: A.payoutCols.fees, align: "end", render: (p) => naira(p.paystackFees.amount) },
    { key: "refunds", label: A.payoutCols.refunds, align: "end", render: (p) => naira(p.refunds.amount) },
    { key: "net", label: A.payoutCols.net, align: "end", render: (p) => <span className="t-body-strong">{naira(p.net.amount)}</span> },
    { key: "state", label: A.payoutCols.state, render: (p) => <Mark icon={PAYOUT[p.status].icon} tone={PAYOUT[p.status].tone}>{p.status === "paid" && p.paidAt ? A.paidOn(day(p.paidAt)) : A.payoutState[p.status]}</Mark> },
  ];

  const exportCsv = () => {
    if (tab === "payouts") {
      const P = A.payoutCols;
      downloadCsv("arena-payouts", [P.date, P.venues, P.gross, P.commission, P.fees, P.refunds, P.net, P.state], (payouts.data ?? []).map((p) => [p.date, p.venues, p.gross.amount / 100, p.commission.amount / 100, p.paystackFees.amount / 100, p.refunds.amount / 100, p.net.amount / 100, A.payoutState[p.status]]));
    } else {
      const K = A.cols;
      downloadCsv(`arena-${tab}-${range}`, [K.time, K.reference, K.payer, K.amount, K.matched, K.state, K.kind, K.expected, K.webhook, K.channel], rows.map((t) => { const e = expectedOf(t); return [t.at, t.reference, t.payer, t.amount.amount / 100, t.matched?.label ?? "", A.state[t.state], t.mismatch ? A.mismatch[t.mismatch.kind] : "", e === undefined ? "" : e / 100, hookLabel(t), A.channel[t.channel]]; }));
    }
    ui.showToast(C.exported, { tone: "info" });
  };
  const canExport = tab === "payouts" ? (payouts.data?.length ?? 0) > 0 : rows.length > 0;

  return (
    <div className={s.page}>
      <PageHead title={A.title} line={A.line}>
        <Button variant="secondary" size="m" icon="document" disabled={!canExport} onClick={exportCsv}>{C.exportCsv}</Button>
      </PageHead>
      <div className={s.bar}>
        <SegmentedControl label={A.title} value={tab} onChange={setTab} options={[
          { value: "all", label: A.segments.all },
          { value: "mismatches", label: mismatches.length ? `${A.segments.mismatches} · ${mismatches.length}` : A.segments.mismatches },
          { value: "payouts", label: A.segments.payouts },
        ]} />
        {tab !== "payouts" && (
          <div className={s.filters}>
            <Select label={A.filters.range} hideLabel value={range} onChange={(v) => setRange(v as Range)} className={s.select} options={(["today", "d7", "d30"] as Range[]).map((r) => ({ value: r, label: A.ranges[r] }))} />
            <Select label={A.filters.venue} hideLabel value={venue} onChange={setVenue} className={s.select} options={[{ value: "all", label: A.filters.anyVenue }, ...ADMIN_VENUE_LIST.map((v) => ({ value: v.id, label: v.name }))]} />
            {tab === "all" && <Select label={A.filters.state} hideLabel value={state} onChange={setState} className={s.select} options={[{ value: "all", label: A.filters.anyState }, ...TX_STATES.map((st) => ({ value: st, label: A.state[st] }))]} />}
          </div>
        )}
      </div>

      {tab === "payouts" ? (
        <QueryState q={payouts} skeleton={<PageSkeleton rows={1} />}>
          {(list) => (
            <>
              {escrow.data && <p className={cx("t-body", s.escrow)}>{A.escrow(naira(escrow.data.amount), naira(list.find((p) => p.status === "scheduled")?.net.amount ?? 0))}</p>}
              <TableKeys><DataTable label={A.segments.payouts} density="dense" columns={payoutCols} rows={list} getId={(p) => p.id} getName={(p) => day(p.date)} /></TableKeys>
            </>
          )}
        </QueryState>
      ) : (
        <QueryState q={tx} skeleton={<PageSkeleton rows={1} />}>
          {() => rows.length === 0 ? (
            <Panel><EmptyState title={tab === "mismatches" ? A.clearTitle : A.emptyTitle} body={tab === "mismatches" ? A.clearBody : A.emptyBody} art="pitch" /></Panel>
          ) : (
            <div className={s.tableBlock}>
              <p className={cx("t-caption", sh.secondary, sh.line)}>{A.count(rows.length)}</p>
              <TableKeys>
                <DataTable label={A.segments[tab]} density="dense" columns={txCols} rows={rows} getId={(t) => t.id} getName={(t) => t.reference} onOpen={(t) => setOpenId(t.id)}
                  actions={(t) => <Button variant="ghost" size="s" className={sh.tap} aria-label={A.open(t.reference)} onClick={() => setOpenId(t.id)}>{C.open}</Button>} />
              </TableKeys>
            </div>
          )}
        </QueryState>
      )}

      <SideDrawer open={!!open} onClose={() => setOpenId(null)} title={open?.reference ?? ""} closeLabel={C.close}
        footer={open && !open.resolution ? <Actions tx={open} pending={resolve.isPending || replay.isPending} onResolve={(how, amount) => setDialog({ how, tx: open, amount })} onReplay={() => replay.mutate([open.id])} /> : undefined}>
        {open && <TxDetail tx={open} now={now} />}
      </SideDrawer>

      <ReasonDialog
        open={dialog?.how === "refunded"}
        title={A.refundTitle(naira(dialog?.amount ?? 0))}
        line={A.refundLine}
        reasons={A.resolveReasons}
        confirm={dialog && dialog.amount < dialog.tx.amount.amount ? A.actions.refund : A.actions.refundAll}
        tone="danger"
        pending={resolve.isPending}
        onClose={() => setDialog(null)}
        onConfirm={(reason, note) => { if (dialog) resolve.mutate([dialog.tx.id, "refunded", reason, note]); }}
      />
      <ReasonDialog open={dialog?.how === "matched"} title={A.matchTitle} line={A.matchLine} confirm={A.actions.match} tone="go" pending={resolve.isPending} onClose={() => setDialog(null)} onConfirm={(reason, note) => { if (dialog) resolve.mutate([dialog.tx.id, "matched", reason, note]); }} />
      <ReasonDialog open={dialog?.how === "written_off"} title={A.writeOffTitle} line={A.writeOffLine} reasons={A.resolveReasons} confirm={A.actions.writeOff} tone="secondary" noteRequired pending={resolve.isPending} onClose={() => setDialog(null)} onConfirm={(reason, note) => { if (dialog) resolve.mutate([dialog.tx.id, "written_off", reason, note]); }} />
    </div>
  );
}

/** The two sides of a charge, then the webhook and any resolution. */
function TxDetail({ tx: t, now }: { tx: PaystackTx; now: number }) {
  const D = A.drawer;
  const expected = expectedOf(t);
  const diff = expected === undefined ? undefined : t.amount.amount - expected;
  return (
    <div className={s.detail}>
      <div className={s.detailHead}>
        <span className="t-score-m">{naira(t.amount.amount)}</span>
        <Mark icon={STATE[t.state].icon} tone={STATE[t.state].tone} strong>{t.mismatch && t.state === "mismatch" ? A.mismatch[t.mismatch.kind] : A.state[t.state]}</Mark>
      </div>
      <section className={s.side}>
        <h3 className={s.h3}>{D.paystack}</h3>
        <dl className={sh.facts}>
          <Fact label={D.charged}>{naira(t.amount.amount)} · {whenAt(t.at, now)}</Fact>
          <Fact label={D.fee}>{naira(t.fee.amount)}</Fact>
          <Fact label={D.channel}>{A.channel[t.channel]} · {t.payer}</Fact>
        </dl>
      </section>
      <section className={s.side}>
        <h3 className={s.h3}>{D.arena}</h3>
        <dl className={sh.facts}>
          <Fact label={A.cols.matched}>{t.matched ? t.matched.label : <span className={sh.secondary}>{A.unmatched}</span>}</Fact>
          {expected !== undefined && <Fact label={D.expected}>{naira(expected)}</Fact>}
          {diff !== undefined && diff !== 0 && <Fact label={D.difference}><span className={diff > 0 ? undefined : sh.secondary}>{diff > 0 ? "+" : ""}{naira(diff)}</span></Fact>}
        </dl>
      </section>
      <section className={s.side}>
        <h3 className={s.h3}>{D.webhook}</h3>
        <div className={s.hookRow}>
          <Mark icon={HOOK[t.webhook.status].icon} tone={HOOK[t.webhook.status].tone}>{hookLabel(t)}</Mark>
          <span className={cx("t-caption", sh.secondary)}>{D.attempts(t.webhook.attempts)} · {D.lastTry(whenAt(t.webhook.lastAt, now))}</span>
        </div>
      </section>
      {t.resolution && (
        <section className={s.side}>
          <h3 className={s.h3}>{D.resolution}</h3>
          <ActivityLine what={t.resolution.how} decision={t.resolution} />
          {t.resolution.reason && <p className={cx("t-body", sh.line)}>{t.resolution.reason}{t.resolution.note ? ` · ${t.resolution.note}` : ""}</p>}
        </section>
      )}
    </div>
  );
}

/** What can be done with an unresolved charge: by the kind of mismatch, plus a webhook replay when one failed or is late. */
function Actions({ tx: t, pending, onResolve, onReplay }: { tx: PaystackTx; pending: boolean; onResolve: (how: Resolution, amount: number) => void; onReplay: () => void }) {
  const expected = expectedOf(t);
  const diff = expected === undefined ? 0 : t.amount.amount - expected;
  const kind = t.state === "mismatch" ? t.mismatch?.kind : undefined;
  const replay = t.webhook.status !== "ok" || t.state === "pending";
  return (
    <div className={s.actions}>
      {kind === "amount_differs" && diff > 0 && <Button variant="go" size="m" onClick={() => onResolve("matched", 0)}>{A.actions.match}</Button>}
      {kind === "amount_differs" && diff > 0 && <Button variant="secondary" size="m" onClick={() => onResolve("refunded", diff)}>{A.actions.refund}</Button>}
      {kind === "late_payment" && <Button variant="go" size="m" onClick={() => onResolve("matched", 0)}>{A.actions.match}</Button>}
      {(kind === "missing_booking" || kind === "late_payment" || (kind === "amount_differs" && diff < 0)) && <Button variant={kind === "late_payment" ? "secondary" : "go"} size="m" onClick={() => onResolve("refunded", t.amount.amount)}>{A.actions.refundAll}</Button>}
      {kind && kind !== "late_payment" && <Button variant="ghost" size="m" onClick={() => onResolve("written_off", 0)}>{A.actions.writeOff}</Button>}
      {replay && <Button variant={kind ? "ghost" : "secondary"} size="m" loading={pending} onClick={onReplay}>{A.actions.replay}</Button>}
    </div>
  );
}
