"use client";
// W17 Referrals (owner, 22 Dec 2026, 14:45: "add a referal screen to both interfaces"): the phone's Refer an owner on a
// laptop. Left, the code on Night with what both owners get, Copy and Share. Right, three figures and the owners brought,
// each with their arena, status (a symbol and a word) and since when. A new owner gets one line and Share instead, and a
// quiet place to enter a code of their own. Under 600 px it is one column and the table becomes rows.
// The history (23 Dec 2026, about 01:57: "show referal history in the refer screens") lists everyone invited, newest first:
// the person (a name, or a masked phone or email before they join) with their arena, where they stand, the reward or Remind
// (which re-shares the invite card), and the date. It is a call of its own, so it loads, fails and goes offline on its own.
import { useState, type CSSProperties } from "react";
import { en } from "@arena/copy";
import { dayMonth } from "@arena/format";
import type { OwnerReferralEntry, ReferralStage } from "@arena/api";
import { OWNER, shareFor, type OwnerReferral } from "@arena/mocks";
import { Button, DataTable, Icon, Input, Skeleton, cx, type Column } from "@arena/ui-web";
import { cleanCode, redeemError, redeemOwnerCode, useOwnerReferral, useOwnerReferralHistory } from "../data-referrals";
import { PageHead, PageSkeleton, Panel, QueryState, SectionHead } from "../shared";
import { openShare } from "../share";
import { useMerchantUi } from "../ui";
import sh from "../shared.module.css";
import s from "./referrals.module.css";

const R = en.referral;
const O = en.referral.owner;

async function copy(text: string) {
  try { await navigator.clipboard.writeText(text); return true; } catch { return false; }
}

/** The invite leaves as its designed card and link page (owner, 22 Dec 2026: every share carries its design). */
export function shareOwnerInvite(code: string) {
  openShare(shareFor.invite({ role: "owner", name: OWNER.name, code }));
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

/** A stage as a symbol and a word: invited a clock, signed up the Signal dot, arena live the pitch, earned a check, expired a cross. */
export function StatusCell({ stage }: { stage: ReferralStage }) {
  const icon = { invited: "clock", active: "pitch", earned: "check", expired: "close" } as const;
  const on = stage === "active" || stage === "earned";
  return (
    <span className={cx("t-body", s.status, stage === "expired" && sh.secondary)}>
      {stage === "joined" ? <span className={s.dot} aria-hidden /> : <Icon name={icon[stage]} size={16} className={on ? s.mark : s.markOff} />}
      {O.stage[stage]}
    </span>
  );
}

/** The owner, or the masked contact before they join, with their arena under it. */
function Who({ o }: { o: OwnerReferralEntry }) {
  const who = o.name ?? o.contact ?? "";
  return (
    <span className={s.pair}>
      {o.name ? <span className="t-body-strong">{o.name}</span> : (
        <>
          {/* A masked contact is spoken as "0802 hidden 7731", not as bullets. */}
          <span className="t-body-strong" aria-hidden>{who}</span>
          <span className={s.vh}>{R.history.contactA11y(who)}</span>
        </>
      )}
      {o.arena && <span className={cx("t-caption", sh.secondary)}>{o.arena}</span>}
    </span>
  );
}

/** The one thing that comes of an entry: Remind on an invite nobody has used, the free days (grey while on the way, primary once earned), or nothing. */
export function RewardCell({ o, onRemind }: { o: OwnerReferralEntry; onRemind?: () => void }) {
  if (o.stage === "invited" && onRemind) {
    return <Button variant="secondary" size="s" icon="share" onClick={onRemind} aria-label={R.history.remindA11y(R.history.contactA11y(o.contact ?? o.name ?? ""))}>{R.history.remind}</Button>;
  }
  if (!o.freeDays) return null;
  return <span className={cx("t-body tnum", o.stage !== "earned" && sh.secondary)}>{O.reward(o.freeDays)}</span>;
}

const spoken = (o: OwnerReferralEntry) => (o.freeDays ? (o.stage === "earned" ? R.history.earnedA11y(O.reward(o.freeDays)) : o.stage === "active" ? R.history.dueA11y(O.reward(o.freeDays)) : undefined) : undefined);
const rowLabel = (o: OwnerReferralEntry) => O.rowA11y(o.name ?? R.history.contactA11y(o.contact ?? ""), o.arena, O.stage[o.stage], dayMonth(o.at), spoken(o));

// The owner and their arena share a cell (name over arena, as on the phone): separate columns for them wrapped at 1280.
const cols = (onRemind?: () => void): Column<OwnerReferralEntry>[] => [
  {
    key: "owner", label: `${O.cols.owner} · ${O.cols.arena}`, sort: (a, b) => (a.name ?? a.contact ?? "").localeCompare(b.name ?? b.contact ?? ""),
    render: (o) => <Who o={o} />,
  },
  { key: "status", label: O.cols.status, render: (o) => <StatusCell stage={o.stage} /> },
  { key: "reward", label: O.cols.reward, render: (o) => <RewardCell o={o} onRemind={onRemind} /> },
  { key: "since", label: O.cols.since, width: "96px", sort: (a, b) => a.at.localeCompare(b.at), render: (o) => <span className="tnum">{dayMonth(o.at)}</span> },
];

/** The history: a table on a laptop, rows on a phone (one or the other is shown). The rows settle in, 30 ms apart, six at most. */
export function ReferredTable({ rows, onRemind }: { rows: readonly OwnerReferralEntry[]; onRemind?: () => void }) {
  return (
    <>
      <div className={cx(s.wide, s.settle)}>
        <DataTable label={O.list} columns={cols(onRemind)} rows={rows} getId={(o) => o.id} getName={(o) => o.name ?? o.contact ?? ""} />
      </div>
      <ul className={s.narrow} aria-label={O.list}>
        {rows.map((o, i) => (
          <li key={o.id} className={s.row} style={{ "--i": Math.min(i, 6) } as CSSProperties} aria-label={rowLabel(o)}>
            <span className={s.rowTop}>
              <Who o={o} />
              <RewardCell o={o} onRemind={onRemind} />
            </span>
            <span className={s.rowFoot}>
              <StatusCell stage={o.stage} />
              <span className={cx("t-caption tnum", sh.secondary)}>{dayMonth(o.at)}</span>
            </span>
          </li>
        ))}
      </ul>
    </>
  );
}

/** The history under its heading, with its own skeleton, error and offline (QueryState): the code and figures above stay. */
export function ReferralHistory({ onRemind }: { onRemind?: () => void }) {
  const q = useOwnerReferralHistory();
  return (
    <div className={s.list}>
      <SectionHead title={O.list} as="h3" />
      <QueryState q={q} skeleton={<HistorySkeleton />}>
        {(h) => <ReferredTable rows={h.items} onRemind={onRemind} />}
      </QueryState>
    </div>
  );
}

/** Loading the history: four rows in their own shape (a name over an arena, a status, a reward, a date). */
export function HistorySkeleton() {
  return (
    <div className={s.skeletonRows} aria-hidden>
      {[0, 1, 2, 3].map((i) => (
        <div key={i} className={s.skeletonRow}>
          <div className={s.skeletonWho}><Skeleton width="52%" height={16} /><Skeleton width="34%" height={14} /></div>
          <Skeleton width={88} height={16} />
          <Skeleton width={72} height={16} />
        </div>
      ))}
    </div>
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
  const share = () => shareOwnerInvite(r.code);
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
          {r.invited > 0 && (
            <Figures items={[
              { value: String(r.invited), label: O.figures.referred },
              { value: String(r.pending), label: O.figures.pending },
              { value: String(r.freeDays), label: O.figures.freeDays },
            ]} />
          )}
          {r.invited ? <ReferralHistory onRemind={share} /> : (
            <div className={s.list}>
              <SectionHead title={O.list} as="h3" />
              {/* No second Share button here: the one in the code panel beside it does the job. */}
              <Panel className={s.empty}>
                <p className={cx("t-body-strong", s.emptyLine)}>{O.emptyTitle}</p>
                <p className={cx("t-body", sh.secondary, s.emptyLine)}>{O.emptyBody}</p>
              </Panel>
            </div>
          )}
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
