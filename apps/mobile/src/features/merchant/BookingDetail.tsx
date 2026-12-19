// M05 Booking detail, the owner's view: who's coming, the arena and time, what they pay and what the owner gets,
// then the actions the moment allows (confirm arrival · mark as paid · release · cancel) and the timeline.
import { useState } from "react";
import { Linking, Platform, View } from "react-native";
import { useRouter } from "expo-router";
import Animated, { LinearTransition } from "react-native-reanimated";
import { en } from "@arena/copy";
import { arenaName, clock, day, naira, phone, when } from "@arena/format";
import type { OwnerBooking } from "@arena/mocks";
import { Avatar, Banner, BottomSheet, Button, EmptyState, HoldButton, IconButton, PriceBreakdown, Rise, Row, Rows, Skeleton, StatusBadge, T, buzz, c, dur, ease, photoUri, radius, space, stack } from "@arena/ui-native";
import { DugoutHeader, DugoutScreen } from "./chrome";
import { blockPlayer, bookingState, cancelBooking, confirmArrival, isBlocked, markPaid, releaseBooking, undoAction, useOwnerAction, useOwnerBooking } from "./data";
import { useMerchantNow, useMerchantUi } from "./ui";

export function BookingDetail({ id }: { id: string }) {
  const q = useOwnerBooking(id);
  const now = useMerchantNow();
  const [menu, setMenu] = useState(false);
  const header = <DugoutHeader back title={en.merchant.booking.title} right={q.data ? <IconButton icon="more" label={en.merchant.booking.more} tone="plain" color={c.merchant.chromeText} onPress={() => setMenu(true)} /> : undefined} />;
  if (q.isPending) {
    return (
      <DugoutScreen header={header} bottom="none">
        <View style={{ gap: space[6] }} aria-hidden>
          <Row style={{ gap: space[4] }}><Skeleton width={48} height={48} radius={24} /><View style={{ gap: space[2] }}><Skeleton width={160} height={18} /><Skeleton width={120} height={14} /></View></Row>
          <Skeleton height={220} radius={radius.lg} />
          <Skeleton height={160} radius={radius.lg} />
        </View>
      </DugoutScreen>
    );
  }
  if (q.isError || !q.data) {
    return (
      <DugoutScreen header={header} bottom="none">
        <EmptyState title={en.errors[(q.error as { code?: keyof typeof en.errors } | null)?.code ?? "not_found"]} action={en.actions.retry} onAction={() => void q.refetch()} />
      </DugoutScreen>
    );
  }
  return <Body b={q.data} now={now} header={header} menu={menu} onMenu={setMenu} />;
}

function Body({ b, now, header, menu, onMenu }: { b: OwnerBooking; now: number; header: React.ReactNode; menu: boolean; onMenu: (v: boolean) => void }) {
  const router = useRouter();
  const showToast = useMerchantUi((s) => s.showToast);
  const [cancelling, setCancelling] = useState(false);
  const st = bookingState(b, now);
  const unpaidCash = b.paymentMode === "pay_at_venue" && !b.paid && st !== "cancelled" && st !== "completed";
  const canArrive = st === "checkin" || st === "late";
  const canRelease = st === "late";
  const canCancel = st === "confirmed" || st === "checkin";

  const arrive = useOwnerAction(confirmArrival, (r) => { buzz("success"); showToast(en.merchant.today.arrived(r.player.name)); });
  const paid = useOwnerAction(markPaid, (_r, _id, isPaid) => { if (isPaid) { buzz("success"); showToast(en.owner.markedPaid, { undo: undoAction(markPaid, b.id, false) }); } });
  const release = useOwnerAction(releaseBooking, (r, _id, undo) => { if (!undo) showToast(en.merchant.today.released(r.arena.name), { undo: undoAction(releaseBooking, b.id, true) }); });
  const cancel = useOwnerAction(cancelBooking, () => { buzz("warning"); showToast(en.merchant.booking.cancelled); setCancelling(false); });
  const block = useOwnerAction(blockPlayer, () => { showToast(en.merchant.booking.blocked(b.player.name)); onMenu(false); });

  const whatsapp = () => {
    const digits = b.playerPhone.replace(/\D/g, "");
    void Linking.openURL(Platform.OS === "web" ? `https://wa.me/${digits}` : `whatsapp://send?phone=${digits}`);
  };
  const status = st === "cancelled" ? "closed" : st === "live" ? "live" : st === "completed" ? null : st === "late" ? "full" : st === "checkin" ? "available" : "booked";
  const statusWord = st === "cancelled" ? en.bookingStatus[b.status === "released" ? "released" : "cancelled"] : en.merchant.lanes.status[st];
  const row = (k: string, v: string) => (
    <Row key={k} style={{ minHeight: 56, paddingVertical: space[3], gap: space[4] }}>
      <T v="body" tone="secondary" style={{ width: 96 }}>{k}</T>
      <T v="body" style={{ flex: 1 }}>{v}</T>
    </Row>
  );
  // The one primary action sits in the bottom bar: the arrival for a check-in or a late booking, else the cash payment.
  const primary = canArrive
    ? <Button variant="go" icon="check" loading={arrive.isPending} onPress={() => arrive.mutate([b.id])}>{en.merchant.booking.confirmArrival}</Button>
    : unpaidCash
      ? <Button variant="go" loading={paid.isPending} onPress={() => paid.mutate([b.id, true])}>{en.merchant.booking.markPaid}</Button>
      : null;
  return (
    <DugoutScreen header={header} bottom={primary ? "bar" : "none"} footer={primary}>
      <View style={{ gap: stack.block }}>
        {b.queued && <Banner tone="pending">{en.merchant.today.queued}</Banner>}

        <View style={{ gap: space[5] }}>
          <Row style={{ gap: space[4], alignItems: "flex-start" }}>
            <Avatar name={b.player.name} src={b.player.avatarUrl ? photoUri(b.player.avatarUrl) : undefined} size={48} />
            <View style={{ flex: 1, gap: stack.pair }}>
              <T v="titleM">{b.player.name}</T>
              <T v="caption" tone="secondary">{[b.playerPhone ? phone(b.playerPhone) : null, en.merchant.booking.strikes(b.playerStrikes), isBlocked(b.player.id) ? en.merchant.booking.blocked(b.player.name.split(" ")[0] ?? "") : null].filter(Boolean).join(" · ")}</T>
            </View>
            {status ? <StatusBadge status={status} pulse={st === "live"}>{statusWord}</StatusBadge> : <T v="label" tone="secondary">{statusWord}</T>}
          </Row>
          {b.playerPhone ? (
            <Row style={{ gap: space[3] }}>
              <Button variant="secondary" size="m" icon="phone" style={{ flex: 1 }} onPress={() => void Linking.openURL(`tel:${b.playerPhone}`)}>{en.merchant.booking.call}</Button>
              <Button variant="secondary" size="m" icon="share" style={{ flex: 1 }} onPress={whatsapp}>{en.merchant.booking.whatsapp}</Button>
            </Row>
          ) : null}
        </View>

        <Rows>
          {row(en.merchant.booking.arena, arenaName(b.arena))}
          {row(en.merchant.booking.time, `${when(b.start, new Date(now))} · ${day(b.start)} · ${clock(b.start)} ${en.ticket.to(clock(b.end))}`)}
          {row(en.merchant.booking.source, en.source[b.source])}
          {row(en.merchant.booking.payment, b.paid ? `${en.merchant.booking.paid} · ${naira(b.price.total.amount)}` : en.merchant.booking.payAtVenue(naira(b.price.slot.amount)))}
          {row(en.merchant.booking.players, String(b.players))}
          {b.note ? row(en.merchant.booking.note, b.note) : null}
        </Rows>

        <View style={{ gap: space[4] }}>
          <PriceBreakdown price={b.price} />
          {(b.price.commission || b.price.ownerNet) && (
            <View style={{ paddingTop: space[2] }}>
              {b.price.commission && b.price.commission.amount > 0 && (
                <Row style={{ justifyContent: "space-between", paddingVertical: space[3] }}>
                  <T v="body" tone="secondary">{en.merchant.booking.commission}</T>
                  <T v="body" style={{ fontVariant: ["tabular-nums"] }}>-{naira(b.price.commission.amount)}</T>
                </Row>
              )}
              {b.price.ownerNet && (
                <Row style={{ justifyContent: "space-between", alignItems: "baseline", paddingVertical: space[3] }}>
                  <T v="bodyStrong">{en.merchant.booking.yourNet}</T>
                  <T v="scoreM">{naira(b.price.ownerNet.amount)}</T>
                </Row>
              )}
            </View>
          )}
        </View>

        {st !== "cancelled" && ((unpaidCash && canArrive) || canRelease || canCancel) && (
          <Animated.View layout={LinearTransition.duration(dur.change).easing(ease)} style={{ gap: space[4] }}>
            {unpaidCash && canArrive && <Button variant="secondary" loading={paid.isPending} onPress={() => paid.mutate([b.id, true])}>{en.merchant.booking.markPaid}</Button>}
            {canRelease && (
              <View style={{ gap: space[3], paddingTop: space[2] }}>
                <HoldButton label={en.merchant.booking.releaseHold} doneLabel={en.merchant.booking.released} tone="go" icon="clock" onComplete={() => release.mutate([b.id, false])} />
                <T v="caption" tone="secondary">{en.merchant.booking.releaseNote(Math.max(1, Math.floor((now - Date.parse(b.start)) / 60_000)))}</T>
              </View>
            )}
            {canCancel && !cancelling && (
              <Button variant="ghost" onPress={() => setCancelling(true)}><T v="button" tone="error">{en.merchant.booking.cancel}</T></Button>
            )}
            {canCancel && cancelling && (
              <Rise style={{ gap: space[4], padding: space[5], borderRadius: radius.md, backgroundColor: c.surface.base }}>
                <T v="body">{en.merchant.booking.cancelWarn(naira(b.paid ? b.price.total.amount : 0))}</T>
                <HoldButton label={en.merchant.booking.cancelHold} doneLabel={en.merchant.booking.cancelled} tone="danger" icon="close" onComplete={() => cancel.mutate([b.id])} />
                <Button variant="ghost" size="m" onPress={() => setCancelling(false)}>{en.permission.notNow}</Button>
              </Rise>
            )}
          </Animated.View>
        )}

        <View style={{ gap: space[3] }}>
          <T v="label" tone="secondary">{en.merchant.booking.timeline}</T>
          <Rows inset={80}>
            {[...b.timeline].sort((x, y) => x.at.localeCompare(y.at)).map((e, i) => (
              <Row key={`${e.kind}-${i}`} style={{ minHeight: 48, paddingVertical: space[3], gap: space[4] }}>
                <T v="caption" tone="tertiary" style={{ width: 64, fontVariant: ["tabular-nums"] }}>{clock(e.at)}</T>
                <T v="body" style={{ flex: 1 }}>{en.merchant.booking.events[e.kind]}</T>
              </Row>
            ))}
          </Rows>
        </View>
      </View>

      <BottomSheet open={menu} onClose={() => onMenu(false)} title={en.merchant.booking.blockTitle(b.player.name)} closeLabel={en.menu.close}
        footer={<Button variant="danger" loading={block.isPending} onPress={() => block.mutate([b.player.id])}>{en.merchant.booking.block}</Button>}>
        <T v="body" tone="secondary">{en.merchant.booking.blockBody}</T>
        <Button variant="ghost" size="m" onPress={() => { onMenu(false); router.back(); }}>{en.actions.back}</Button>
      </BottomSheet>
    </DugoutScreen>
  );
}
