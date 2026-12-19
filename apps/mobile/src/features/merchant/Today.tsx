// M04 Today, the merchant home: the day's takings and counts in the Dugout header, the arenas as lanes with the now
// line, then "Needs you". M01's coach mark on first arrival; ＋ for walk-ins (M06) and phone bookings (M07).
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Linking, Share, StyleSheet, View } from "react-native";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Animated, { FadeOut, LinearTransition } from "react-native-reanimated";
import type { RealtimeEvent } from "@arena/api";
import { en } from "@arena/copy";
import { clock, day, lagosHHMM, naira } from "@arena/format";
import { arenaLinkFor, earnings, is, type OwnerBooking } from "@arena/mocks";
import { Banner, BottomSheet, Button, DayLanes, EmptyState, Icon, IconButton, Press, Rise, RollingNumber, Row, Rows, Skeleton, SwipeRow, T, buzz, c, dur, ease, gutter, radius, space, stack, type, type LaneBlock } from "@arena/ui-native";
import { useScenarios } from "@/dev/ScenarioSheet";
import { api } from "@/lib/api";
import { queryClient } from "@/lib/query";
import { useApp } from "@/lib/store";
import { DUGOUT_TAB_HEIGHT, DugoutHeader, DugoutScreen } from "./chrome";
import { MarkInUseSheet } from "./MarkInUse";
import { applyArenaEvent, bookingState, confirmArrival, markPaid, mk, needsYou, ownerId, ownerName, releaseBooking, toLaneBlocks, todaySummary, undoAction, useOwnerAction, useOwnerArenas, useToday, type Need } from "./data";
import { COACH_KEY, flag, setFlag, useMerchantNow, useMerchantUi } from "./ui";

const hourOf = (t: number) => Number(lagosHHMM(new Date(t).toISOString()).slice(0, 2));
const OPEN = 6;
const CLOSE = 23;

export function Today() {
  const router = useRouter();
  const now = useMerchantNow();
  const scen = useScenarios();
  const merchantArenaId = useApp((s) => s.merchantArenaId);
  const openChooser = useMerchantUi((s) => s.openChooser);
  const showToast = useMerchantUi((s) => s.showToast);
  const arenasQ = useOwnerArenas();
  const q = useToday();
  const arriving = useMerchantUi((s) => s.arriving);
  const [coach, setCoach] = useState(() => flag(COACH_KEY) !== "1");
  const [earlier, setEarlier] = useState(false);
  const [addOpen, setAddOpen] = useState(false);
  const [inUse, setInUse] = useState<{ open: boolean; arenaId?: string }>({ open: false });
  const [quick, setQuick] = useState<OwnerBooking | null>(null);

  // Scenarios flip the whole screen; the chooser opens once for an owner with several arenas who hasn't picked.
  const firstScen = useRef(true);
  useEffect(() => { if (firstScen.current) { firstScen.current = false; return; } void queryClient.resetQueries({ queryKey: mk.all }); }, [scen]);
  useEffect(() => {
    if (arenasQ.data && arenasQ.data.length > 1 && merchantArenaId === null && !coach && !arriving) openChooser(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [arenasQ.data, merchantArenaId, coach, arriving]);

  // Realtime: the owner's channel, and each arena's (another tab marks a pitch in use → it shows here).
  const arenaIds = useMemo(() => (arenasQ.data ?? []).map((a) => a.id).join(","), [arenasQ.data]);
  useEffect(() => {
    const on = (e: RealtimeEvent) => { applyArenaEvent(e); void queryClient.invalidateQueries({ queryKey: mk.today }); };
    const subs = [api().realtime.subscribe(`merchant:${ownerId}`, on), ...arenaIds.split(",").filter(Boolean).map((id) => api().realtime.subscribe(`arena:${id}`, on))];
    return () => subs.forEach((u) => u());
  }, [arenaIds]);

  const allArenas = useMemo(() => arenasQ.data ?? [], [arenasQ.data]);
  const arenas = useMemo(() => { const one = allArenas.find((a) => a.id === merchantArenaId); return one ? [one] : allArenas; }, [allArenas, merchantArenaId]);
  const bookings = useMemo(() => (q.data?.bookings ?? []).filter((b) => arenas.some((a) => a.id === b.arena.id)), [q.data, arenas]);
  const blocks = useMemo(() => toLaneBlocks(bookings, (q.data?.blocks ?? []).filter((k) => arenas.some((a) => a.id === k.arenaId)), now), [bookings, q.data, arenas, now]);
  const needs = useMemo(() => needsYou(bookings, now), [bookings, now]);
  const summary = todaySummary(bookings, now);
  // Takings follow the lanes in view: the venue, or the one pitch the owner chose.
  const takings = useMemo(() => (q.data ? earnings(bookings).today : undefined), [q.data, bookings]);

  const from = earlier ? OPEN : Math.max(OPEN, Math.min(hourOf(now) - 1, CLOSE - 4));
  const earlierCount = blocks.filter((b) => Number(lagosHHMM(b.start).slice(0, 2)) < from && b.source !== "blocked").length;

  const arrive = useOwnerAction(confirmArrival, (b) => { buzz("success"); showToast(en.merchant.today.arrived(b.player.name)); });
  const paid = useOwnerAction(markPaid, (b, _id, isPaid) => { if (isPaid) { buzz("success"); showToast(en.owner.markedPaid, { undo: undoAction(markPaid, b.id, false) }); } });
  const release = useOwnerAction(releaseBooking, (b, _id, undo) => { if (!undo) showToast(en.merchant.today.released(b.arena.name), { undo: undoAction(releaseBooking, b.id, true) }); });

  const open = useCallback((id: string) => router.push(`/merchant-booking/${id}`), [router]);
  const onBlock = (b: LaneBlock) => { if (b.source !== "blocked") open(b.id); };
  const onLong = (b: LaneBlock) => { const bk = bookings.find((x) => x.id === b.id); if (bk) { buzz("light"); setQuick(bk); } };
  const share = async () => {
    const url = arenaLinkFor(allArenas[0]?.slug ?? "");
    const message = en.merchant.today.shareMessage(ownerName, url);
    try { await Share.share({ message }); } catch { try { await (globalThis as { navigator?: { clipboard?: { writeText(t: string): Promise<void> } } }).navigator?.clipboard?.writeText(message); } catch { /* nothing to copy to */ } showToast(en.merchant.payLink.copied); }
  };
  const finishCoach = () => { setFlag(COACH_KEY, "1"); setCoach(false); };

  const header = (
    <DugoutHeader pill right={<IconButton icon="plus" label={en.merchant.add} tone="plain" color={c.merchant.chromeText} onPress={() => setAddOpen(true)} />}>
      <View style={{ gap: stack.pair }}>
        <T v="caption" style={{ color: c.merchant.chromeMuted }}>{en.merchant.today.takings(day(new Date(now).toISOString()))}</T>
        <View style={{ height: type.scoreM.lineHeight }}>
          {takings ? <RollingNumber value={naira(takings.amount)} v="scoreM" color={c.merchant.chromeText} /> : <Skeleton width={140} height={type.scoreM.lineHeight} />}
        </View>
        {q.data ? (
          <T v="body" style={{ color: c.merchant.chromeMuted }} numberOfLines={1}>
            {[en.merchant.today.bookings(summary.bookings), en.merchant.today.liveNow(summary.live), en.merchant.today.toConfirm(summary.toConfirm)].join(" · ")}
          </T>
        ) : <Skeleton width={220} height={type.body.lineHeight} />}
      </View>
    </DugoutHeader>
  );

  return (
    <View style={{ flex: 1 }}>
      <DugoutScreen header={header}>
        <View style={{ gap: stack.block }}>
          {is("offline") && <Banner tone="offline">{en.offline.banner(clock(new Date(now).toISOString()))}</Banner>}
          {q.isPending ? <LanesSkeleton /> : q.isError ? (
            <EmptyState title={en.errors[(q.error as { code?: keyof typeof en.errors }).code ?? "server_error"]} action={en.actions.retry} onAction={() => void q.refetch()} />
          ) : bookings.length === 0 ? (
            <EmptyState title={en.merchant.today.emptyTitle} body={en.merchant.today.emptyBody} action={en.merchant.today.shareLink} actionVariant="go" onAction={() => void share()} />
          ) : (
            <Rise style={{ gap: space[4] }}>
              {(earlierCount > 0 || earlier) && (
                <Press onPress={() => setEarlier((v) => !v)} accessibilityRole="button" accessibilityState={{ expanded: earlier }} style={{ minHeight: 44, flexDirection: "row", alignItems: "center", gap: space[1], alignSelf: "flex-start" }}>
                  <T v="label" tone="secondary">{earlier ? en.merchant.today.hideEarlier : en.merchant.today.earlier(earlierCount)}</T>
                  <View style={{ transform: [{ rotate: earlier ? "180deg" : "0deg" }] }}><Icon name="down" size={16} color={c.text.secondary} /></View>
                </Press>
              )}
              <View style={{ marginHorizontal: -space[2] }}>
                <DayLanes arenas={arenas} blocks={blocks} from={from} till={CLOSE} now={now} label={en.merchant.lanes.label} onPress={onBlock} onLongPress={onLong} onRelease={(b) => release.mutate([b.id, false])} />
              </View>
            </Rise>
          )}
          {q.data && bookings.length > 0 && (
            <View style={{ gap: space[4] }}>
              <T v="titleM">{en.merchant.today.needsYou}</T>
              {needs.length === 0 ? <T v="body" tone="secondary">{en.merchant.today.allGood}</T> : (
                <Rows>
                  {needs.map((n) => (
                    <Animated.View key={`${n.kind}-${n.booking.id}`} layout={LinearTransition.duration(dur.change).easing(ease)} exiting={FadeOut.duration(dur.change)}>
                      <NeedRow need={n} onOpen={() => open(n.booking.id)} onArrive={() => arrive.mutate([n.booking.id])} onRelease={() => release.mutate([n.booking.id, false])} onPaid={() => paid.mutate([n.booking.id, true])} />
                    </Animated.View>
                  ))}
                </Rows>
              )}
            </View>
          )}
        </View>
      </DugoutScreen>

      <BottomSheet open={addOpen} onClose={() => setAddOpen(false)} title={en.merchant.add} closeLabel={en.menu.close}>
        <Rows>
          <SheetRow icon="live" label={en.owner.markInUse} onPress={() => { setAddOpen(false); setTimeout(() => setInUse({ open: true, arenaId: merchantArenaId ?? undefined }), dur.change); }} />
          <SheetRow icon="phone" label={en.merchant.addBooking.title} onPress={() => { setAddOpen(false); router.push("/add-booking"); }} />
        </Rows>
      </BottomSheet>
      <MarkInUseSheet open={inUse.open} onClose={() => setInUse({ open: false })} arenas={arenas} bookings={bookings} now={now} defaultArenaId={inUse.arenaId} />
      <QuickActions booking={quick} now={now} onClose={() => setQuick(null)} onOpen={open} onArrive={(id) => arrive.mutate([id])} onPaid={(id) => paid.mutate([id, true])} onRelease={(id) => release.mutate([id, false])} />
      {coach && !arriving && q.data && <CoachMarks onDone={finishCoach} />}
    </View>
  );
}

function LanesSkeleton() {
  return (
    <View style={{ gap: space[4] }} aria-hidden>
      <Row style={{ gap: space[2], paddingLeft: 44 }}>{[0, 1, 2].map((i) => <Skeleton key={i} width={64} height={16} />)}</Row>
      <Row style={{ gap: space[2], paddingLeft: 44, alignItems: "flex-start" }}>
        <View style={{ flex: 1, gap: space[2] }}><Skeleton height={78} radius={radius.sm} /><Skeleton height={78} radius={radius.sm} style={{ marginTop: 80 }} /></View>
        <View style={{ flex: 1, gap: space[2] }}><Skeleton height={78} radius={radius.sm} style={{ marginTop: 80 }} /><Skeleton height={158} radius={radius.sm} /></View>
        <View style={{ flex: 1, gap: space[2] }}><Skeleton height={78} radius={radius.sm} /><Skeleton height={78} radius={radius.sm} style={{ marginTop: 160 }} /></View>
      </Row>
    </View>
  );
}

function SheetRow({ icon, label, onPress }: { icon: "live" | "phone"; label: string; onPress: () => void }) {
  return (
    <Press onPress={onPress} accessibilityLabel={label} style={{ minHeight: 64, flexDirection: "row", alignItems: "center", gap: space[4] }}>
      <Icon name={icon} size={24} color={c.text.primary} />
      <T v="body" style={{ flex: 1 }}>{label}</T>
      <Icon name="chevron" size={20} color={c.text.tertiary} />
    </Press>
  );
}

/** One thing to act on: the line, then its one or two buttons. Swipe left for the main one. */
function NeedRow({ need, onOpen, onArrive, onRelease, onPaid }: { need: Need; onOpen: () => void; onArrive: () => void; onRelease: () => void; onPaid: () => void }) {
  const b = need.booking;
  const line = need.kind === "release"
    ? en.merchant.today.releaseLine(b.arena.name, b.player.name.split(" ")[0] ?? b.player.name, clock(b.start), need.minutesLate)
    : en.merchant.today.paidLine(naira(b.price.slot.amount), b.player.name.split(" ")[0] ?? b.player.name, b.arena.name, clock(b.start));
  const main = need.kind === "release" ? { label: en.owner.theyreHere, onPress: onArrive } : { label: en.owner.markedPaid.replace(en.owner.markedPaid, en.merchant.booking.markPaid), onPress: onPaid };
  return (
    <SwipeRow action={{ label: main.label, icon: "check", tone: "go" }} onAction={main.onPress} style={{ marginHorizontal: -space[2] }}>
      <View style={{ paddingVertical: space[4], paddingHorizontal: space[2], gap: space[3], backgroundColor: c.surface.canvas }}>
        <Press onPress={onOpen} accessibilityLabel={line} style={{}}><T v="body">{line}</T></Press>
        <Row style={{ gap: space[2] }}>
          {need.kind === "release" && <Button variant="secondary" size="s" full={false} onPress={onRelease}>{en.owner.release}</Button>}
          <Button variant="go" size="s" full={false} onPress={main.onPress}>{main.label}</Button>
        </Row>
      </View>
    </SwipeRow>
  );
}

/** Long press on a block: the actions that fit the booking's state, one tap each. */
function QuickActions({ booking: b, now, onClose, onOpen, onArrive, onPaid, onRelease }: { booking: OwnerBooking | null; now: number; onClose: () => void; onOpen: (id: string) => void; onArrive: (id: string) => void; onPaid: (id: string) => void; onRelease: (id: string) => void }) {
  const st = b ? bookingState(b, now) : "cancelled";
  const items: { key: string; label: string; onPress: () => void }[] = [];
  if (b) {
    items.push({ key: "open", label: en.merchant.today.quick.open, onPress: () => onOpen(b.id) });
    if (st === "checkin" || st === "late") items.push({ key: "arrive", label: en.merchant.today.quick.arrived, onPress: () => onArrive(b.id) });
    if (b.paymentMode === "pay_at_venue" && !b.paid && st !== "completed") items.push({ key: "paid", label: en.merchant.today.quick.paid, onPress: () => onPaid(b.id) });
    if (st === "late") items.push({ key: "release", label: en.merchant.today.quick.release, onPress: () => onRelease(b.id) });
    if (b.playerPhone) items.push({ key: "call", label: en.merchant.today.quick.call, onPress: () => void Linking.openURL(`tel:${b.playerPhone}`) });
  }
  return (
    <BottomSheet open={!!b} onClose={onClose} title={b?.player.name ?? ""} closeLabel={en.menu.close}>
      <Rows>
        {items.map((it) => (
          <Press key={it.key} onPress={() => { onClose(); it.onPress(); }} accessibilityLabel={it.label} style={{ minHeight: 56, justifyContent: "center" }}>
            <T v="body">{it.label}</T>
          </Press>
        ))}
      </Rows>
    </BottomSheet>
  );
}

/** M01: three tips the first time. A calm card above the tab bar; the screen behind stays readable. */
function CoachMarks({ onDone }: { onDone: () => void }) {
  const insets = useSafeAreaInsets();
  const [i, setI] = useState(0);
  const cards = en.merchant.coach.cards;
  const card = cards[i] ?? cards[0]!;
  const last = i === cards.length - 1;
  return (
    <View style={[StyleSheet.absoluteFill, { backgroundColor: c.surface.scrim }]} accessibilityViewIsModal>
      <Rise key={i}
        style={{ position: "absolute", left: gutter, right: gutter, bottom: insets.bottom + DUGOUT_TAB_HEIGHT + space[6], padding: space[6], gap: space[3], borderRadius: radius.lg, backgroundColor: c.surface.raised }}>
        <T v="caption" tone="secondary">{en.merchant.coach.step(i + 1, cards.length)}</T>
        <T v="titleM">{card.title}</T>
        <T v="body" tone="secondary">{card.body}</T>
        <Row style={{ justifyContent: "space-between", marginTop: space[3] }}>
          <Press onPress={onDone} accessibilityLabel={en.merchant.coach.skip} style={{ minHeight: 44, justifyContent: "center", paddingHorizontal: space[2] }}>
            <T v="label" tone="secondary">{en.merchant.coach.skip}</T>
          </Press>
          <Button variant={last ? "go" : "secondary"} size="m" full={false} onPress={() => (last ? onDone() : setI(i + 1))}>{last ? en.merchant.coach.done : en.merchant.coach.next}</Button>
        </Row>
      </Rise>
    </View>
  );
}
