"use client";
// W13 Verified badge. An owner who has it sees its status: how long it has left, auto-renew, Renew, what it is doing for
// them and what they paid. Only an owner without it sees the offer (benefits, price, validity, Paystack). Pending and
// rejected verification come from the owner scenarios; `?badge=expired` shows a badge that ran out.
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { PinMark, type Status } from "@arena/brand";
import { en } from "@arena/copy";
import { clock, day, dayMonth, naira } from "@arena/format";
import type { IconName } from "@arena/icons";
import { Button, Icon, Input, SideDrawer, Skeleton, Switch, cx } from "@arena/ui-web";
import { errorCode, undoAction, useOwnerAction } from "../data";
import { getVerified, renewBadge, resubmitNin, setAutoRenew, useBadge, type BadgeStatus, type BadgeView } from "../data-account";
import { PageHead, Panel, QueryState, SectionHead } from "../shared";
import { useMerchantNow, useMerchantUi } from "../ui";
import sh from "../shared.module.css";
import s from "./badge.module.css";

const B = en.merchantWeb.badgeDesk;
const W = en.merchantWeb;
const YEAR = 365 * 864e5;
const lagosYear = (iso: string) => new Date(Date.parse(iso) + 36e5).getUTCFullYear();
/** "27 Feb 2027": where a year apart matters (validity, payments). */
const dateYear = (iso: string) => `${dayMonth(iso)} ${lagosYear(iso)}`;
const PIN: Partial<Record<BadgeStatus, Status>> = { active: "booked", pending: "ask" };
const STATE_ICON: Record<BadgeStatus, IconName> = { active: "check", expired: "clock", pending: "clock", rejected: "alert", none: "info" };

type Checkout = "renew" | "new" | "fix";

export function Badge() {
  const q = useBadge();
  return (
    <QueryState q={q} skeleton={<BadgeSkeleton />}>
      {(v) => <BadgeScreen v={v} />}
    </QueryState>
  );
}

function BadgeScreen({ v }: { v: BadgeView }) {
  const now = useMerchantNow();
  const ui = useMerchantUi();
  const router = useRouter();
  const [checkout, setCheckout] = useState<Checkout | null>(null);
  // SideDrawer re-focuses its panel whenever onClose changes, so every close handler it gets must be stable.
  const closeCheckout = useCallback(() => setCheckout(null), []);
  const auto = useOwnerAction(setAutoRenew, (on) => ui.showToast(on ? B.autoOnDone : B.autoOffDone, { undo: undoAction(setAutoRenew, !on) }), () => ui.showToast(W.states.errorTitle, { tone: "error" }));
  const b = v.badge;
  const autoOn = auto.isPending && auto.variables ? auto.variables[0] : b?.autoRenew ?? false;
  const daysLeft = b ? Math.max(0, Math.ceil((Date.parse(b.validTill) - now) / 864e5)) : 0;

  const head = v.status === "active" && b ? B.head.active(dayMonth(b.validTill).toUpperCase()) : B.head[v.status as Exclude<BadgeStatus, "active">];
  const line = v.status === "expired" && b ? B.line.expired(dateYear(b.validTill)) : B.line[v.status as Exclude<BadgeStatus, "expired">];

  const primary: ReactNode = (() => {
    switch (v.status) {
      case "active": return autoOn
        ? <Button variant="secondary" size="m" onClick={() => setCheckout("renew")}>{B.renewNow}</Button>
        : <Button variant="go" size="m" onClick={() => setCheckout("renew")}>{B.renew}</Button>;
      case "expired": return <Button variant="go" size="m" onClick={() => setCheckout("renew")}>{B.renew}</Button>;
      case "none": return <Button variant="go" size="m" icon="verified" onClick={() => setCheckout("new")}>{B.start}</Button>;
      case "rejected": return <Button variant="go" size="m" onClick={() => setCheckout("fix")}>{B.fix}</Button>;
      case "pending": return <Button variant="secondary" size="m" icon="chat" onClick={() => router.push("/m/settings#support")}>{B.ask}</Button>;
    }
  })();

  return (
    <div className={s.page}>
      <PageHead title={B.title} />

      <Panel className={s.hero}>
        <div className={s.heroTop}>
          <PinMark size={88} status={PIN[v.status]} title={B.state[v.status]} className={s.pin} />
          <div className={s.heroText}>
            <span className={cx("t-label", s.state, s[`state_${v.status}`])}><Icon name={STATE_ICON[v.status]} size={16} />{B.state[v.status]}</span>
            <h2 className={cx("t-display-m", s.headline)}>{head}</h2>
            <p className={cx("t-body", sh.secondary, s.line)}>{line}</p>
            {v.submittedAt && (v.status === "pending" || v.status === "rejected") && <p className={cx("t-caption", s.tertiary)}>{B.sent(`${day(v.submittedAt)} · ${clock(v.submittedAt)}`)}</p>}
          </div>
          <div className={s.heroAction}>{primary}</div>
        </div>

        {v.status === "rejected" && v.reason && (
          <p className={cx("t-body", s.reason)} role="alert"><Icon name="alert" size={20} className={s.reasonIcon} />{B.reason[v.reason]}</p>
        )}

        {v.status === "none" && (
          <div className={s.offerPrice}>
            <span className="t-score-m">{B.offer.price(naira(v.price.amount))}</span>
            <span className={cx("t-caption", sh.secondary)}>{B.offer.priceNote} · {B.offer.need}</span>
          </div>
        )}

        {b && v.status === "active" && (
          <div className={s.validity}>
            <div className={s.meter} role="meter" aria-label={B.validity} aria-valuemin={0} aria-valuemax={Math.max(365, daysLeft)} aria-valuenow={daysLeft} aria-valuetext={B.left(daysLeft)}>
              <span className={s.meterFill} style={{ transform: `scaleX(${Math.min(1, daysLeft / (YEAR / 864e5))})` }} />
            </div>
            <div className={s.meterLabels}>
              <span className={cx("t-caption", sh.secondary)}>{B.since(dateYear(b.since))}</span>
              <span className={cx("t-caption tnum", s.primaryText)}>{B.left(daysLeft)}</span>
            </div>
          </div>
        )}

        {b && v.status === "active" && (
          <div className={s.autoRow}>
            <div className={s.autoText}>
              <span className="t-body-strong">{B.autoRenew}</span>
              <span className={cx("t-caption", sh.secondary)}>{autoOn ? B.autoOn(naira(v.price.amount), `${b.card.brand} ···${b.card.last4}`, dateYear(b.validTill)) : B.autoOff(dateYear(b.validTill))}</span>
            </div>
            <Switch checked={autoOn} label={B.autoRenew} disabled={auto.isPending} onChange={(on) => auto.mutate([on])} />
          </div>
        )}
      </Panel>

      <div className={s.columns}>
        <Panel className={s.listPanel}>
          <SectionHead title={v.status === "active" ? B.working : v.status === "expired" ? B.lapsed : B.offer.title} as="h3" />
          <ul className={s.perks}>
            {[B.perks.mark(v.arenas.join(" · ")), B.perks.tournaments(v.status === "active" ? v.tournamentsLive : 0), B.perks.search].map((p) => (
              <li key={p} className={cx("t-body", s.perk, v.status === "expired" && s.perkOff)}>
                <Icon name={v.status === "expired" ? "minus" : "check"} size={20} className={s.perkIcon} />
                {p}
              </li>
            ))}
          </ul>
        </Panel>

        {v.status === "none" ? (
          <Panel className={s.listPanel}>
            <SectionHead title={B.offer.how} as="h3" />
            <ol className={s.steps}>
              {B.offer.steps.map((st, i) => (
                <li key={st} className={s.step}><span className={cx("t-label", s.stepNo)}>{i + 1}</span><span className="t-body">{st}</span></li>
              ))}
            </ol>
          </Panel>
        ) : (
          <Panel className={s.listPanel}>
            <SectionHead title={B.payments} as="h3" />
            {v.payments.length === 0 ? (
              <p className={cx("t-body", sh.secondary, s.none)}>{B.noPayments}</p>
            ) : (
              <ul className={s.payments}>
                {v.payments.map((p) => (
                  <li key={p.id} className={s.payment}>
                    <span className={s.paymentText}>
                      <span className="t-body">{B.kind[p.kind]} · {dateYear(p.at)}</span>
                      <span className={cx("t-caption", sh.secondary)}>{B.via(p.reference)}</span>
                    </span>
                    <span className="t-body-strong tnum">{naira(p.amount.amount)}</span>
                  </li>
                ))}
              </ul>
            )}
          </Panel>
        )}
      </div>

      <CheckoutDrawer mode={checkout} v={v} now={now} onClose={closeCheckout} />
    </div>
  );
}

/** Renew (one step: pay), get verified (NIN, then pay) or fix a rejected NIN (one step: send). Paystack is the only way to pay. */
function CheckoutDrawer({ mode, v, now, onClose }: { mode: Checkout | null; v: BadgeView; now: number; onClose: () => void }) {
  const ui = useMerchantUi();
  const [nin, setNin] = useState("");
  const [step, setStep] = useState<1 | 2>(1);
  const [touched, setTouched] = useState(false);
  const renew = useOwnerAction(renewBadge, (b) => { ui.showToast(B.checkout.renewed(dateYear(b.validTill))); close(); });
  const verify = useOwnerAction(getVerified, () => { ui.showToast(B.checkout.sentForReview); close(); });
  const fix = useOwnerAction(resubmitNin, () => { ui.showToast(B.checkout.sentForReview); close(); });
  function close() { onClose(); setStep(1); setTouched(false); setNin(""); renew.reset(); verify.reset(); fix.reset(); }
  // The drawer gets one stable close handler that always runs the latest `close`.
  const latestClose = useRef(close);
  useEffect(() => { latestClose.current = close; });
  const onDrawerClose = useCallback(() => latestClose.current(), []);
  const ninOk = /^\d{11}$/.test(nin);
  const title = mode === "renew" ? B.checkout.renewTitle : mode === "fix" ? B.checkout.fixTitle : B.checkout.newTitle;
  const paying = mode === "renew" ? renew : verify;
  const failed = paying.error ?? fix.error;
  const from = v.badge ? Math.max(now, Date.parse(v.badge.validTill)) : now;
  const showNin = mode === "fix" || (mode === "new" && step === 1);

  const footer = !mode ? undefined : showNin ? (
    <Button variant="go" size="m" block loading={fix.isPending} onClick={() => {
      setTouched(true);
      if (!ninOk) return;
      if (mode === "fix") fix.mutate([nin]);
      else setStep(2);
    }}>{mode === "fix" ? B.checkout.send : B.checkout.next}</Button>
  ) : (
    <div className={s.payFoot}>
      <Button variant="go" size="m" block price={naira(v.price.amount)} loading={paying.isPending} onClick={() => (mode === "renew" ? renew.mutate([]) : verify.mutate([nin]))}>{B.checkout.pay}</Button>
      <span className={cx("t-caption", sh.secondary)} aria-live="polite">{paying.isPending ? B.checkout.paying : B.checkout.paystack}</span>
    </div>
  );

  return (
    <SideDrawer open={!!mode} onClose={onDrawerClose} title={title} closeLabel={W.common.close} footer={footer}>
      {mode && (
        <div className={s.checkout}>
          {mode === "new" && <span className={cx("t-label", sh.secondary)}>{B.checkout.step(step, 2)}</span>}
          {showNin ? (
            <div className={sh.lift}>
              <Input
                label={B.checkout.nin}
                inputMode="numeric"
                autoComplete="off"
                value={nin}
                maxLength={11}
                onChange={(e) => setNin(e.target.value.replace(/\D/g, "").slice(0, 11))}
                onBlur={() => setTouched(true)}
                helper={B.checkout.ninHelper}
                error={touched && !ninOk ? B.checkout.ninError : undefined}
              />
            </div>
          ) : (
            <div className={s.summary}>
              <div className={s.sumRow}>
                <span className={s.sumText}>
                  <span className="t-body">{B.checkout.item}</span>
                  <span className={cx("t-caption", sh.secondary)}>{mode === "renew" ? B.checkout.till(dateYear(new Date(from + YEAR).toISOString())) : B.checkout.startsOnApproval}</span>
                </span>
                <span className="t-body tnum">{naira(v.price.amount)}</span>
              </div>
              <div className={s.sumTotal}>
                <span className="t-body-strong">{B.checkout.total}</span>
                <span className="t-score-m">{naira(v.price.amount)}</span>
              </div>
            </div>
          )}
          {failed && (
            <p className={cx("t-body", s.fail)} role="alert"><Icon name="alert" size={20} />{en.errors[errorCode(failed)]}</p>
          )}
        </div>
      )}
    </SideDrawer>
  );
}

function BadgeSkeleton() {
  return (
    <div className={s.page}>
      <div className={sh.skeleton}><Skeleton width={200} height={30} /></div>
      <Skeleton height={300} radius="var(--radius-lg)" />
      <div className={s.columns}><Skeleton height={220} radius="var(--radius-lg)" /><Skeleton height={220} radius="var(--radius-lg)" /></div>
    </div>
  );
}
