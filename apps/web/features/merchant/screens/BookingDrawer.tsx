"use client";
// The owner's booking detail in a side drawer (the web's M05): who's coming, the arena and time, what they pay and
// what the owner gets, the actions the moment allows, and what happened when. One primary action in the footer.
import { useState } from "react";
import { en } from "@arena/copy";
import { arenaName, clock, day, naira, phone } from "@arena/format";
import type { OwnerBooking } from "@arena/mocks";
import { Avatar, Banner, Button, EmptyState, PriceBreakdown, Rows, SideDrawer, Skeleton, StatusBadge, cx } from "@arena/ui-web";
import { blockPlayer, bookingState, cancelBooking, confirmArrival, errorCode, isBlocked, markPaid, releaseBooking, undoAction, useOwnerAction, useOwnerBooking } from "../data";
import { useMerchantUi } from "../ui";
import sh from "../shared.module.css";
import s from "./bookings.module.css";

const W = en.merchantWeb;
const M = en.merchant.booking;

export function BookingDrawer({ id, now, onClose }: { id: string | null; now: number; onClose: () => void }) {
  const q = useOwnerBooking(id);
  const b = q.data && q.data.id === id ? q.data : null;
  return (
    <SideDrawer open={!!id} onClose={onClose} title={W.bookings.drawer} closeLabel={W.common.close} footer={b ? <Primary b={b} now={now} /> : undefined}>
      {id && !b && q.isPending && (
        <div className={s.drawerSkeleton} aria-busy="true">
          <Skeleton height={56} radius="var(--radius-md)" />
          <Skeleton height={220} radius="var(--radius-md)" />
          <Skeleton height={140} radius="var(--radius-md)" />
        </div>
      )}
      {id && !b && q.isError && <EmptyState title={W.states.errorTitle} body={en.errors[errorCode(q.error)]} action={W.states.retry} onAction={() => void q.refetch()} />}
      {b && <Body key={b.id} b={b} now={now} onClose={onClose} />}
    </SideDrawer>
  );
}

function Primary({ b, now }: { b: OwnerBooking; now: number }) {
  const ui = useMerchantUi();
  const st = bookingState(b, now);
  const unpaidCash = b.paymentMode === "pay_at_venue" && !b.paid && st !== "cancelled" && st !== "completed";
  const canArrive = st === "checkin" || st === "late";
  const arrive = useOwnerAction(confirmArrival, (r) => ui.showToast(W.bookings.arrived(r.player.name)), () => ui.showToast(W.states.errorTitle, { tone: "error" }));
  const paid = useOwnerAction(markPaid, (r) => ui.showToast(W.bookings.markedPaid(r.player.name), { undo: undoAction(markPaid, r.id, false) }), () => ui.showToast(W.states.errorTitle, { tone: "error" }));
  if (canArrive) return <Button variant="go" size="m" icon="check" loading={arrive.isPending} onClick={() => arrive.mutate([b.id])}>{W.bookings.actions.arrived}</Button>;
  if (unpaidCash) return <Button variant="go" size="m" loading={paid.isPending} onClick={() => paid.mutate([b.id, true])}>{W.bookings.actions.paid}</Button>;
  return <span className={cx("t-caption", sh.secondary, s.footNote)}>{st === "completed" ? W.bookings.status.completed : st === "cancelled" ? W.bookings.status[b.status === "released" ? "released" : "cancelled"] : W.bookings.status.confirmed}</span>;
}

function Body({ b, now, onClose }: { b: OwnerBooking; now: number; onClose: () => void }) {
  const ui = useMerchantUi();
  const [cancelling, setCancelling] = useState(false);
  const st = bookingState(b, now);
  const canRelease = st === "late";
  const canCancel = st === "confirmed" || st === "checkin";
  const release = useOwnerAction(releaseBooking, (r) => { ui.showToast(W.bookings.released(r.arena.name), { undo: undoAction(releaseBooking, r.id, true) }); onClose(); }, () => ui.showToast(W.states.errorTitle, { tone: "error" }));
  const cancel = useOwnerAction(cancelBooking, (r) => { ui.showToast(W.bookings.cancelled(r.player.name), { tone: "info" }); setCancelling(false); onClose(); }, () => ui.showToast(W.states.errorTitle, { tone: "error" }));
  const block = useOwnerAction(blockPlayer, () => ui.showToast(W.bookings.blocked(b.player.name)), () => ui.showToast(W.states.errorTitle, { tone: "error" }));

  const status = st === "cancelled" ? "closed" : st === "live" ? "live" : st === "late" ? "full" : st === "checkin" ? "available" : st === "completed" ? "booked" : "booked";
  const statusWord = st === "cancelled" ? W.bookings.status[b.status === "released" ? "released" : "cancelled"] : en.merchant.lanes.status[st];
  const digits = b.playerPhone.replace(/\D/g, "");
  const meta = [b.playerPhone ? phone(b.playerPhone) : null, W.bookings.strikes(b.playerStrikes), isBlocked(b.player.id) ? W.bookings.blocked(b.player.name.split(" ")[0] ?? "") : null].filter(Boolean).join(" · ");

  return (
    <>
      {b.queued && <Banner tone="pending">{W.states.queued}</Banner>}
      <div className={s.who}>
        <div className={s.whoRow}>
          <Avatar name={b.player.name} src={b.player.avatarUrl} size={56} />
          <div className={s.whoText}>
            <span className="t-title-m">{b.player.name}</span>
            <span className={cx("t-caption", sh.secondary)}>{meta}</span>
          </div>
          <StatusBadge status={status} pulse={st === "live"}>{statusWord}</StatusBadge>
        </div>
        {digits && (
          <div className={s.contact}>
            <a className={s.contactLink} href={`tel:${b.playerPhone}`}><Button variant="secondary" size="m" icon="phone" block tabIndex={-1}>{W.bookings.actions.call}</Button></a>
            <a className={s.contactLink} href={`https://wa.me/${digits}`} target="_blank" rel="noreferrer"><Button variant="secondary" size="m" icon="chat" block tabIndex={-1}>{W.bookings.whatsapp}</Button></a>
          </div>
        )}
      </div>

      <Rows pad={12}>
        <Fact k={W.bookings.arena} v={arenaName(b.arena)} />
        <Fact k={W.bookings.time} v={`${day(b.start)} · ${clock(b.start)} ${en.ticket.to(clock(b.end))}`} />
        <Fact k={W.bookings.source} v={en.source[b.source]} />
        <Fact k={W.bookings.payment} v={b.paid ? `${W.bookings.paidOnline.replace(" online", b.source === "online" || b.source === "payment_link" ? " online" : "")} · ${naira(b.price.total.amount)}` : W.bookings.atVenue(naira(b.price.slot.amount))} />
        <Fact k={W.bookings.players} v={String(b.players)} />
        {b.note ? <Fact k={W.bookings.note} v={b.note} /> : null}
      </Rows>

      <div className={s.money}>
        <PriceBreakdown price={b.price} />
        {b.price.commission && b.price.commission.amount > 0 && (
          <div className={s.moneyRow}><span className={cx("t-body", sh.secondary)}>{W.bookings.fee}</span><span className="t-body tnum">-{naira(b.price.commission.amount)}</span></div>
        )}
        {b.price.ownerNet && (
          <div className={cx(s.moneyRow, s.moneyTotal)}><span className="t-body-strong">{W.bookings.youGet}</span><span className="t-score-m">{naira(b.price.ownerNet.amount)}</span></div>
        )}
      </div>

      {(canRelease || canCancel || !isBlocked(b.player.id)) && st !== "completed" && st !== "cancelled" && (
        <div className={s.actions}>
          {canRelease && <Button variant="secondary" size="m" loading={release.isPending} onClick={() => release.mutate([b.id])}>{W.bookings.actions.release}</Button>}
          {canCancel && !cancelling && <Button variant="ghost" size="m" onClick={() => setCancelling(true)}>{W.bookings.actions.cancel}</Button>}
          {cancelling && (
            <div className={s.confirm} role="alertdialog" aria-label={W.bookings.cancelConfirm}>
              <span className="t-body-strong">{W.bookings.cancelConfirm}</span>
              <span className={cx("t-body", sh.secondary)}>{b.paid ? W.bookings.cancelBody(naira(b.price.total.amount)) : W.bookings.cancelBodyUnpaid}</span>
              <div className={s.confirmActions}>
                <Button variant="ghost" size="m" onClick={() => setCancelling(false)}>{W.bookings.keep}</Button>
                <Button variant="danger" size="m" loading={cancel.isPending} onClick={() => cancel.mutate([b.id])}>{W.bookings.actions.cancel}</Button>
              </div>
            </div>
          )}
          {!isBlocked(b.player.id) && !cancelling && <Button variant="ghost" size="m" loading={block.isPending} onClick={() => block.mutate([b.player.id])}>{W.bookings.actions.block}</Button>}
        </div>
      )}

      <section className={s.timeline} aria-label={W.bookings.timeline}>
        <h3 className={cx("t-label", sh.secondary, s.timelineHead)}>{W.bookings.timeline}</h3>
        <ol className={s.events}>
          {[...b.timeline].sort((x, y) => x.at.localeCompare(y.at)).map((e, i) => (
            <li key={`${e.kind}_${i}`} className={s.event}>
              <span className={s.eventDot} aria-hidden="true" />
              <span className="t-body">{M.events[e.kind]}</span>
              <span className={cx("t-caption", sh.secondary)}>{clock(e.at)}</span>
            </li>
          ))}
        </ol>
      </section>
    </>
  );
}

function Fact({ k, v }: { k: string; v: string }) {
  return (
    <div className={s.fact}>
      <span className={cx("t-body", sh.secondary, s.factKey)}>{k}</span>
      <span className="t-body">{v}</span>
    </div>
  );
}
