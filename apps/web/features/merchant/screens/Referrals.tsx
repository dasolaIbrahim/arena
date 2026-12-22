"use client";
// W17 Referrals (owner, 22 Dec 2026, 14:45: "add a referal screen to both interfaces"): the phone's Refer an owner on a
// laptop. Left, the code on Night with what both owners get, Copy and Share. Right, three figures and the owners brought,
// each with their arena, status (a symbol and a word) and since when. A new owner gets one line and Share instead, and a
// quiet place to enter a code of their own. Under 600 px it is one column and the table becomes rows.
import { useState, type CSSProperties } from "react";
import { en } from "@arena/copy";
import { dayMonth } from "@arena/format";
import type { OwnerReferral, OwnerReferralStatus, ReferredOwner } from "@arena/mocks";
import { Button, DataTable, Icon, Input, cx, type Column } from "@arena/ui-web";
import { cleanCode, redeemError, redeemOwnerCode, useOwnerReferral } from "../data-referrals";
import { PageHead, PageSkeleton, Panel, QueryState, SectionHead } from "../shared";
import { useMerchantUi } from "../ui";
import sh from "../shared.module.css";
import s from "./referrals.module.css";

const R = en.referral;
const O = en.referral.owner;

type Toast = ReturnType<typeof useMerchantUi>["showToast"];

async function copy(text: string) {
  try { await navigator.clipboard.writeText(text); return true; } catch { return false; }
}

// TODO(share): swap the copied text for the designed invite card (the 1200×630 link preview and the 1080×1920 story built
// from the code panel) and its link page, through the share system. Every share carries its design (owner, 22 Dec 2026).
export async function shareOwnerInvite(code: string, toast: Toast) {
  const ok = await copy(O.message(code));
  toast(ok ? O.inviteCopied : en.core.share.cantCopy, ok ? undefined : { tone: "error" });
}

/** The code on Night: what both owners get, the code as large as the column allows, Copy and Share. */
export function CodePanel({ code, onCopy, onShare }: { code: string; onCopy?: () => void; onShare?: () => void }) {
  return (
    <section className={s.codePanel} aria-labelledby="ref-head">
      <div className={s.intro}>
        <h2 id="ref-head" className={cx("t-display-m", s.headline)}>{O.headline}</h2>
        <p className={cx("t-body", s.muted)}>{O.line}</p>
      </div>
      <div className={s.codeBlock}>
        <span className={cx("t-caption", s.muted)}>{R.yourCode}</span>
        <p className={cx("t-display-l", s.code)} style={{ "--chars": code.length } as CSSProperties} aria-label={R.codeA11y(code)}>{code}</p>
      </div>
      <div className={s.actions}>
        <Button variant="secondary" size="m" onClick={onCopy}>{O.copy}</Button>
        <Button variant="primary" size="m" icon="share" onClick={onShare}>{O.shareWeb}</Button>
      </div>
    </section>
  );
}

/** Three figures as plain type: the number over its label. */
export function Figures({ items }: { items: ReadonlyArray<{ value: string; label: string }> }) {
  return (
    <dl className={s.figures}>
      {items.map((f) => (
        <div key={f.label} className={s.figure}>
          <dt className={cx("t-caption", sh.secondary)}>{f.label}</dt>
          <dd className="t-score-m tnum">{f.value}</dd>
        </div>
      ))}
    </dl>
  );
}

/** A status as a symbol and a word: signed up is the Signal dot, arena live the pitch, first booking a check. */
export function StatusCell({ status }: { status: OwnerReferralStatus }) {
  return (
    <span className={cx("t-body", s.status)}>
      {status === "signed_up" ? <span className={s.dot} aria-hidden /> : <Icon name={status === "live" ? "pitch" : "check"} size={16} className={s.mark} />}
      {O.status[status]}
    </span>
  );
}

// The owner and their arena share a cell (name over arena, as on the phone): two columns of names would wrap at 1280.
const COLS: Column<ReferredOwner>[] = [
  {
    key: "owner", label: `${O.cols.owner} · ${O.cols.arena}`, sort: (a, b) => a.name.localeCompare(b.name),
    render: (o) => (
      <span className={s.pair}>
        <span className="t-body-strong">{o.name}</span>
        <span className={cx("t-caption", sh.secondary)}>{o.arena}</span>
      </span>
    ),
  },
  { key: "status", label: O.cols.status, render: (o) => <StatusCell status={o.status} /> },
  { key: "since", label: O.cols.since, width: "112px", sort: (a, b) => a.at.localeCompare(b.at), render: (o) => <span className="tnum">{dayMonth(o.at)}</span> },
];

/** The owners brought: a table on a laptop, rows on a phone (one or the other is shown). */
export function ReferredTable({ rows }: { rows: readonly ReferredOwner[] }) {
  return (
    <>
      <div className={s.wide}>
        <DataTable label={O.list} columns={COLS} rows={rows} getId={(o) => o.id} getName={(o) => o.name} />
      </div>
      <ul className={s.narrow} aria-label={O.list}>
        {rows.map((o) => (
          <li key={o.id} className={s.row} aria-label={O.rowA11y(o.name, o.arena, O.status[o.status])}>
            <span className={s.pair}>
              <span className="t-body-strong">{o.name}</span>
              <span className={cx("t-caption", sh.secondary)}>{o.arena}</span>
            </span>
            <span className={s.rowFoot}>
              <StatusCell status={o.status} />
              <span className={cx("t-caption tnum", sh.secondary)}>{dayMonth(o.at)}</span>
            </span>
          </li>
        ))}
      </ul>
    </>
  );
}

export function Referrals() {
  const q = useOwnerReferral();
  return (
    <QueryState q={q} skeleton={<PageSkeleton rows={2} />}>
      {(r) => <ReferralsScreen r={r} />}
    </QueryState>
  );
}

function ReferralsScreen({ r }: { r: OwnerReferral }) {
  const ui = useMerchantUi();
  const live = r.referred.filter((o) => o.status !== "signed_up").length;
  const share = () => void shareOwnerInvite(r.code, ui.showToast);
  const copyCode = async () => { const ok = await copy(r.code); ui.showToast(ok ? O.codeCopied : en.core.share.cantCopy, ok ? undefined : { tone: "error" }); };
  return (
    <div className={s.page}>
      <PageHead title={O.title} />
      <div className={s.columns}>
        <div className={s.left}>
          <CodePanel code={r.code} onCopy={() => void copyCode()} onShare={share} />
          {(r.canRedeem || r.redeemed) && <RedeemPanel redeemed={!!r.redeemed} />}
        </div>
        <div className={s.right}>
          {r.referred.length > 0 && (
            <Figures items={[
              { value: String(r.referred.length), label: O.figures.referred },
              { value: String(live), label: O.figures.live },
              { value: String(r.freeDays), label: O.figures.freeDays },
            ]} />
          )}
          <div className={s.list}>
            <SectionHead title={O.list} as="h3" />
            {r.referred.length ? <ReferredTable rows={r.referred} /> : (
              // No second Share button here: the one in the code panel beside it does the job.
              <Panel className={s.empty}>
                <p className={cx("t-body-strong", s.emptyLine)}>{O.emptyTitle}</p>
                <p className={cx("t-body", sh.secondary, s.emptyLine)}>{O.emptyBody}</p>
              </Panel>
            )}
          </div>
          <p className={cx("t-caption", s.terms)}>{O.terms}</p>
        </div>
      </div>
    </div>
  );
}

/** For a new owner: "Got a code?" opens one field and Apply; once a code is in, what it's worth, with a check. */
function RedeemPanel({ redeemed }: { redeemed: boolean }) {
  const ui = useMerchantUi();
  const [open, setOpen] = useState(false);
  const [code, setCode] = useState("");
  const [error, setError] = useState<string>();
  const [busy, setBusy] = useState(false);
  if (redeemed) {
    return (
      <Panel className={s.redeemed}>
        <Icon name="check" size={20} className={s.mark} />
        <span className="t-body">{O.redeemed}</span>
      </Panel>
    );
  }
  const apply = async () => {
    setBusy(true);
    try { await redeemOwnerCode(code); ui.showToast(O.redeemed); } catch (e) { setError(redeemError(e)); } finally { setBusy(false); }
  };
  return (
    <Panel className={s.redeem}>
      {!open ? (
        <button type="button" className={cx("t-body", s.gotCode)} onClick={() => setOpen(true)} aria-expanded={false}>
          {R.gotCode}<Icon name="chevron" size={20} className={s.chev} />
        </button>
      ) : (
        <form className={s.form} onSubmit={(e) => { e.preventDefault(); void apply(); }}>
          <Input label={R.sheet.label} value={code} onChange={(e) => { setCode(cleanCode(e.target.value)); setError(undefined); }} helper={O.helper} error={error}
            autoCapitalize="characters" autoComplete="off" spellCheck={false} autoFocus />
          <Button type="submit" variant="secondary" size="m" loading={busy}>{R.sheet.apply}</Button>
        </form>
      )}
    </Panel>
  );
}
