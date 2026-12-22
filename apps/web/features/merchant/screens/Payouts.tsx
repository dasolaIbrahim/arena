"use client";
// W15 Payouts: balance tiles, the payout account, the history table, and a payout's line items in a drawer (bookings,
// ARENA's fee, Paystack fees, refunds, tournament refund recovery). Rows work for transfers and split payments alike.
import { useState } from "react";
import { en } from "@arena/copy";
import { day, naira } from "@arena/format";
import type { Payout, PayoutStatus } from "@arena/mocks";
import { Button, DataTable, EmptyState, Icon, Input, KpiTile, SideDrawer, Skeleton, cx, type Column } from "@arena/ui-web";
import type { IconName } from "@arena/icons";
import { savePayoutAccount, statement, useOwnerAction, usePayouts, type PayoutAccount } from "../data";
import { Form, PageHead, Panel, QueryState, SectionHead } from "../shared";
import { useMerchantUi } from "../ui";
import sh from "../shared.module.css";
import s from "./payouts.module.css";

const W = en.merchantWeb;
const STATUS_ICON: Record<PayoutStatus, IconName> = { paid: "check", pending: "clock", scheduled: "calendar" };

export function Payouts() {
  const ui = useMerchantUi();
  const q = usePayouts();
  const [openId, setOpenId] = useState<string | null>(null);
  const [account, setAccount] = useState(false);
  const open = q.data?.history.find((p) => p.id === openId) ?? null;
  const download = useOwnerAction(statement, (csv, id) => {
    const p = q.data?.history.find((x) => x.id === id);
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `arena-payout-${p?.reference ?? id}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    ui.showToast(W.payouts.downloaded);
  }, () => ui.showToast(W.states.errorTitle, { tone: "error" }));
  const saveAccount = useOwnerAction(savePayoutAccount, () => { ui.showToast(W.payouts.account.saved); setAccount(false); }, () => ui.showToast(W.states.errorTitle, { tone: "error" }));

  const cols: Column<Payout>[] = [
    { key: "date", label: W.payouts.cols.date, render: (p) => day(p.at), sort: (a, b) => a.at.localeCompare(b.at) },
    { key: "amount", label: W.payouts.cols.amount, align: "end", render: (p) => <span className="t-body-strong tnum">{naira(p.amount.amount)}</span>, sort: (a, b) => a.amount.amount - b.amount.amount },
    { key: "status", label: W.payouts.cols.status, render: (p) => <span className={cx(s.status, s[`status_${p.status}`])}><Icon name={STATUS_ICON[p.status]} size={16} />{W.payouts.status[p.status]}</span> },
    { key: "method", label: W.payouts.cols.method, render: (p) => W.payouts.methods[p.method] },
    { key: "ref", label: W.payouts.cols.reference, render: (p) => <span className={cx("t-caption", sh.secondary)}>{p.reference}</span> },
  ];

  return (
    <QueryState
      q={q}
      skeleton={<PayoutsSkeleton />}
      isEmpty={(d) => d.history.length === 0}
      empty={<div className={s.page}><PageHead title={W.payouts.title} line={W.payouts.account.note} /><Panel><EmptyState title={W.payouts.title} body={W.payouts.empty} /></Panel></div>}
    >
      {(data) => (
        <div className={s.page}>
          <PageHead title={W.payouts.title} line={W.payouts.account.note}>
            <Button variant="secondary" size="m" onClick={() => setAccount(true)}>{W.payouts.changeMethod}</Button>
          </PageHead>

          <section className={s.tiles} aria-label={W.payouts.title}>
            <KpiTile label={W.payouts.pending} value={naira(data.balance.pending.amount)} delta={W.payouts.onTheWay(data.history.filter((p) => p.status !== "paid").length)} />
            <KpiTile label={W.payouts.nextPayout} value={day(data.balance.nextPayoutAt)} delta={`${W.payouts.method} ${W.payouts.to(data.account.bank, data.account.last4)}`} />
            <KpiTile label={W.payouts.paidThisMonth} value={naira(data.balance.paidThisMonth.amount)} delta={W.payouts.paidCount(data.history.filter((p) => p.status === "paid").length)} />
          </section>

          <section className={s.section}>
            <SectionHead title={W.payouts.history} />
            <DataTable label={W.payouts.history} columns={cols} rows={data.history} getId={(p) => p.id} getName={(p) => p.reference} onOpen={(p) => setOpenId(p.id)} actions={(p) => <Button variant="ghost" size="s" aria-label={W.payouts.open(day(p.at))} onClick={() => setOpenId(p.id)}>{W.common.open}</Button>} />
          </section>

          <SideDrawer open={!!open} onClose={() => setOpenId(null)} title={open ? W.payouts.payoutOf(day(open.at)) : ""} closeLabel={W.common.close}
            footer={open ? <Button variant="secondary" size="m" icon="document" loading={download.isPending} onClick={() => download.mutate([open.id])}>{W.payouts.statement}</Button> : undefined}>
            {open && <PayoutLines p={open} />}
          </SideDrawer>

          <SideDrawer open={account} onClose={() => setAccount(false)} title={W.payouts.account.title} closeLabel={W.common.close}>
            {account && <AccountForm initial={data.account} pending={saveAccount.isPending} onSave={(a) => saveAccount.mutate([a])} />}
          </SideDrawer>
        </div>
      )}
    </QueryState>
  );
}

function PayoutLines({ p }: { p: Payout }) {
  return (
    <div className={s.lines}>
      <span className={cx(s.status, s[`status_${p.status}`], "t-label")}><Icon name={STATUS_ICON[p.status]} size={16} />{W.payouts.status[p.status]} · {W.payouts.methods[p.method]} · {p.reference}</span>
      <ul className={s.lineList}>
        {p.lines.map((l) => (
          <li key={l.kind} className={s.line}>
            <span className={s.lineText}>
              <span className="t-body">{W.payouts.lines[l.kind]}</span>
              {l.count !== undefined && <span className={cx("t-caption", sh.secondary)}>{W.payouts.count(l.count)}</span>}
            </span>
            <span className={cx("t-body tnum", l.amount.amount < 0 && sh.secondary)}>{naira(l.amount.amount)}</span>
          </li>
        ))}
      </ul>
      <div className={s.total}>
        <span className="t-body-strong">{W.payouts.total}</span>
        <span className="t-score-m">{naira(p.amount.amount)}</span>
      </div>
    </div>
  );
}

function AccountForm({ initial, pending, onSave }: { initial: PayoutAccount; pending: boolean; onSave: (a: PayoutAccount) => void }) {
  const [a, setA] = useState({ bank: initial.bank, number: `······${initial.last4}`, holder: initial.holder });
  const digits = a.number.replace(/\D/g, "");
  const valid = a.bank.trim().length > 1 && a.holder.trim().length > 1 && (digits.length === 10 || a.number.startsWith("······"));
  return (
    <Form onSubmit={() => valid && onSave({ kind: initial.kind, bank: a.bank.trim(), last4: digits.length >= 4 ? digits.slice(-4) : initial.last4, holder: a.holder.trim() })}>
      <Input label={W.payouts.account.bank} value={a.bank} onChange={(e) => setA({ ...a, bank: e.target.value })} />
      <Input label={W.payouts.account.number} inputMode="numeric" value={a.number} onFocus={() => a.number.startsWith("······") && setA({ ...a, number: "" })} onChange={(e) => setA({ ...a, number: e.target.value.replace(/\D/g, "").slice(0, 10) })} helper={W.payouts.account.note} />
      <Input label={W.payouts.account.holder} value={a.holder} onChange={(e) => setA({ ...a, holder: e.target.value })} />
      <div className={s.formActions}>
        <Button variant="go" size="m" type="submit" loading={pending} disabled={!valid}>{W.payouts.account.save}</Button>
      </div>
    </Form>
  );
}

function PayoutsSkeleton() {
  return (
    <div className={s.page}>
      <div className={sh.skeleton}><Skeleton width={160} height={30} /><Skeleton width={320} height={20} /></div>
      <div className={s.tiles}>{[0, 1, 2].map((i) => <Skeleton key={i} height={124} radius="var(--radius-lg)" />)}</div>
      <Skeleton height={64 * 6} radius="var(--radius-lg)" />
    </div>
  );
}
