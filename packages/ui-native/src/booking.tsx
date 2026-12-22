import { useEffect, useRef, useState, type ComponentRef } from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import Svg, { Defs, Path, Pattern, Rect } from "react-native-svg";
import Animated, { Easing, ReduceMotion, useAnimatedStyle, useSharedValue, withTiming, ZoomIn } from "react-native-reanimated";
import { ticketState, type Booking, type CancellationPreset, type PaymentMode, type PriceBreakdown as Price, type Slot, type TicketState } from "@arena/api";
import { svgA11y, type Status } from "@arena/brand/native";
import { en } from "@arena/copy";
import { arenaName, clock, countdown, day, hour, lagosHHMM, naira, when } from "@arena/format";
import { c, dur, ease, fadeIn, fadeOut, layout, radius, space, stack } from "./theme";
import { Icon, Press, Row, T } from "./primitives";
import { Button } from "./buttons";
import { SegmentedControl } from "./controls";
import { StatusBadge } from "./feedback";
import { buzz, useNow } from "./now";

const noon = (ymd: string) => `${ymd}T11:00:00.000Z`; // midday in Lagos, safe from day edges
const GUTTER = layout.screenGutter as number;

/** 14 days, weekday over date, a dot where there's something free. Today says "Today". */
export function DateStrip({ days, value, onChange, today }: { days: ReadonlyArray<{ date: string; available: boolean }>; value: string; onChange: (d: string) => void; today: string }) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} snapToInterval={64 + space[2]} decelerationRate="fast"
      style={{ marginHorizontal: -GUTTER }} contentContainerStyle={{ paddingHorizontal: GUTTER, gap: space[2] }} accessibilityRole="tablist" accessibilityLabel={en.book.pickDay}>
      {days.map((d) => {
        const [wd = "", num = ""] = day(noon(d.date)).split(" ");
        const on = d.date === value;
        return (
          <Press key={d.date} accessibilityRole="tab" accessibilityState={{ selected: on }} onPress={() => { buzz("light"); onChange(d.date); }}
            style={{ width: 64, height: 80, borderRadius: radius.md, alignItems: "center", justifyContent: "center", gap: space[0.5], backgroundColor: on ? c.surface.selected : "transparent" }}>
            <T v="caption" tone={on ? "primary" : "secondary"}>{d.date === today ? en.book.today : wd}</T>
            <T v="titleM">{num}</T>
            <View style={{ width: 4, height: 4, borderRadius: 2, backgroundColor: d.available ? c.status.available.dot : "transparent" }} />
          </Press>
        );
      })}
    </ScrollView>
  );
}

export type SlotChipState = Slot["state"] | "selected";

/** Diagonal stripes: a slot someone else has booked. */
function Stripes() {
  return (
    <Svg style={StyleSheet.absoluteFill} {...svgA11y()}>
      <Defs>
        <Pattern id="taken" width={8} height={8} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <Rect width={8} height={8} fill={c.surface.base} />
          <Rect width={4} height={8} fill={c.surface.sunken} />
        </Pattern>
      </Defs>
      <Rect width="100%" height="100%" fill="url(#taken)" />
    </Svg>
  );
}

/** One hour in the lane: free, selected, in range, taken (striped), held by me (clock), live (dot) or past. */
export function SlotChip({ slot, state, inRange, onPress, onTaken }: { slot: Slot; state?: SlotChipState; inRange?: boolean; onPress?: () => void; onTaken?: () => void }) {
  const st = state ?? slot.state;
  const label = hour(lagosHHMM(slot.start));
  const quiet = st === "taken" || st === "live";
  const bg = st === "selected" || inRange || st === "held_by_me" ? c.surface.selected : st === "past" ? "transparent" : c.surface.base;
  const body = (
    <>
      {st === "taken" && <Stripes />}
      {st === "live" && <View style={{ width: 4, height: 4, borderRadius: 2, backgroundColor: c.status.live.dot }} />}
      {st === "held_by_me" && <Icon name="clock" size={16} color={c.text.primary} />}
      <T v="label" tone={st === "past" ? "tertiary" : quiet ? "secondary" : "primary"}>{label}</T>
    </>
  );
  const a11y = `${label}, ${st === "taken" ? en.book.booked : st === "live" ? en.status.live() : st === "held_by_me" ? en.hold.held : st === "past" ? "" : en.status.available}`;
  return (
    <Press disabled={st === "past"} accessibilityLabel={a11y} accessibilityState={{ selected: st === "selected" || !!inRange, disabled: st === "past" || quiet }}
      onPress={() => (quiet ? onTaken?.() : (buzz("light"), onPress?.()))}
      style={{ width: 56, height: 48, borderRadius: radius.pill, overflow: "hidden", flexDirection: "row", alignItems: "center", justifyContent: "center", gap: space[1], backgroundColor: bg }}>
      {st === "selected" ? <Animated.View entering={ZoomIn.duration(dur.enter).easing(ease).reduceMotion(ReduceMotion.System)} style={{ flexDirection: "row", alignItems: "center", gap: space[1] }}>{body}</Animated.View> : body}
    </Press>
  );
}

/**
 * Day, length, then the hour lane. The lane opens at now (a Signal hairline before the next hour), the picked hours
 * read as one run, and a tap on a booked hour says so for 1.6 s instead of doing nothing.
 */
export function SlotPicker({ days, date, today, onDate, duration, onDuration, slots, selected, onSelect, now }: {
  days: ReadonlyArray<{ date: string; available: boolean }>; date: string; today: string; onDate: (d: string) => void;
  duration: number; onDuration: (m: number) => void; slots: ReadonlyArray<Slot>; selected?: Slot; onSelect: (s: Slot) => void; now?: number;
}) {
  const [tip, setTip] = useState<string | null>(null);
  useEffect(() => {
    if (!tip) return;
    const t = setTimeout(() => setTip(null), 1600);
    return () => clearTimeout(t);
  }, [tip]);
  const t = useNow(30_000, now);
  const nowIndex = date === today ? slots.findIndex((x) => Date.parse(x.start) > t) : -1;
  const lane = useRef<ComponentRef<typeof ScrollView>>(null);
  const CELL = 56 + space[2];
  useEffect(() => {
    const i = Math.max(nowIndex, selected ? slots.findIndex((x) => x.start === selected.start) - 1 : -1, 0);
    requestAnimationFrame(() => lane.current?.scrollTo({ x: Math.max(0, i * CELL - space[2]), animated: false }));
    // Only when the day or the length changes, not on every pick.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [date, duration, nowIndex >= 0]);
  const covered = (x: Slot) => !!selected && Date.parse(x.start) >= Date.parse(selected.start) && Date.parse(x.start) < Date.parse(selected.end);
  return (
    <View style={{ gap: stack.block }}>
      <DateStrip days={days} value={date} onChange={onDate} today={today} />
      <SegmentedControl label={en.book.duration} value={String(duration)} onChange={(v) => onDuration(Number(v))}
        options={[60, 90, 120].map((m) => ({ value: String(m), label: en.book.durations[m as 60 | 90 | 120] ?? `${m}` }))} />
      <ScrollView ref={lane} horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -GUTTER }}
        contentContainerStyle={{ paddingHorizontal: GUTTER, paddingTop: space[8], paddingBottom: space[2], gap: space[2] }} accessibilityLabel={en.book.pickTime}>
        {slots.map((x, i) => {
          const isSel = selected?.start === x.start;
          return (
            <View key={x.start}>
              {i === nowIndex && <View accessibilityRole="image" accessibilityLabel={en.book.now} style={{ position: "absolute", left: -space[1] - 1, top: -space[2], bottom: -space[2], width: 2, borderRadius: 1, backgroundColor: c.status.live.dot }} />}
              <SlotChip slot={x} state={isSel ? "selected" : undefined} inRange={!isSel && covered(x)} onPress={() => onSelect(x)} onTaken={() => { buzz("warning"); setTip(x.start); }} />
              {tip === x.start && (
                <Animated.View entering={fadeIn(dur.change)} exiting={fadeOut(dur.feedback)} accessibilityLiveRegion="polite"
                  style={{ position: "absolute", bottom: 48 + space[2], alignSelf: "center", paddingVertical: space[1], paddingHorizontal: space[3], borderRadius: radius.pill, backgroundColor: c.surface.raised }}>
                  <T v="caption" numberOfLines={1}>{en.book.booked}</T>
                </Animated.View>
              )}
            </View>
          );
        })}
      </ScrollView>
    </View>
  );
}

/** The same rows everywhere: checkout, cancel, the owner's view. */
export function PriceBreakdown({ price, policy, paymentMode }: { price: Price; policy?: CancellationPreset; paymentMode?: PaymentMode }) {
  const line = (k: string, v: string) => (
    <Row key={k} style={{ justifyContent: "space-between", paddingVertical: space[3] }}>
      <T v="body" tone="secondary">{k}</T>
      <T v="body" style={{ fontVariant: ["tabular-nums"] }}>{v}</T>
    </Row>
  );
  return (
    <View style={{ gap: space[4] }}>
      <View>
        {line(en.book.slot, naira(price.slot.amount))}
        {line(en.book.serviceFee, naira(price.serviceFee.amount))}
        {price.discount && line(en.book.discount, `-${naira(price.discount.amount)}`)}
        <Row style={{ justifyContent: "space-between", alignItems: "baseline", marginTop: space[3], paddingTop: space[5], borderTopWidth: 1, borderTopColor: c.line.divider }}>
          <T v="bodyStrong">{en.book.total}</T>
          <T v="scoreM">{naira(price.total.amount)}</T>
        </Row>
      </View>
      {(policy || paymentMode) && (
        <T v="caption" tone="secondary">
          {[policy && en.policy[policy], paymentMode && (paymentMode === "prepay" ? en.policy.prepay : en.policy.payAtVenue)].filter(Boolean).join(" · ")}
        </T>
      )}
    </View>
  );
}

/** "Held for you" and the minutes left; the last minute turns amber and buzzes once. The line shrinks on transform. */
export function HoldTimer({ expiresAt, totalMs = 10 * 60_000, onExpire, now }: { expiresAt: string; totalMs?: number; onExpire?: () => void; now?: number }) {
  const end = Date.parse(expiresAt);
  const [left, setLeft] = useState(() => end - (now ?? Date.now()));
  const warned = useRef(false);
  const w = useSharedValue(0);
  const p = useSharedValue(1);
  const frac = Math.max(0, Math.min(1, left / totalMs));
  useEffect(() => { p.value = withTiming(frac, { duration: dur.change, easing: Easing.linear }); }, [frac, p]);
  useEffect(() => {
    if (now !== undefined) { setLeft(end - now); return; }
    const id = setInterval(() => {
      const l = end - Date.now();
      setLeft(l);
      if (l <= 60_000 && !warned.current) { warned.current = true; buzz("warning"); }
      if (l <= 0) { clearInterval(id); onExpire?.(); }
    }, 250);
    return () => clearInterval(id);
  }, [end, onExpire, now]);
  const line = useAnimatedStyle(() => ({ transform: [{ translateX: -w.value * (1 - p.value) }] }));
  const low = left <= 60_000;
  const color = low ? c.feedback.warning : c.text.primary;
  return (
    <View style={{ gap: space[3] }} accessibilityRole="timer" accessibilityLiveRegion={low ? "assertive" : "none"}>
      <Row style={{ justifyContent: "space-between", alignItems: "baseline" }}>
        <T v="label" style={{ color }}>{low && left > 0 ? en.hold.lastMinute : en.hold.held}</T>
        <T v="scoreM" style={{ color }}>{countdown(left)}</T>
      </Row>
      <View style={{ height: 2, borderRadius: 1, backgroundColor: c.line.chalk, overflow: "hidden" }} onLayout={(e) => { w.value = e.nativeEvent.layout.width; }}>
        <Animated.View style={[{ height: 2, backgroundColor: color }, line]} />
      </View>
    </View>
  );
}

const TICKET_STATUS: Record<TicketState, Status | null> = { upcoming: "booked", checkin: "available", live: "live", completed: null, cancelled: "closed", no_show: "closed" };

/**
 * The matchday ticket on Night. Arena, the time in scoreboard numerals, date, players, payment, a perforation with
 * two notches cut to the page colour, then the code. Check-in open lights the top strip and offers the one action.
 * `share`: the ticket as a shared card shows it (owner, 22 Dec 2026, about 14:36): the date in full, no payment and
 * no code (the stub says where instead), since the picture outlives "tonight" and goes to people outside the booking.
 */
export function MatchdayTicket({ booking: b, state, onCheckIn, onDispute, now, cut = c.surface.canvas, share }: { booking: Booking; state?: TicketState; onCheckIn?: () => void; onDispute?: () => void; now?: number; cut?: string; share?: boolean }) {
  const t = useNow(30_000, now);
  const st = state ?? ticketState(b, t);
  const rel = (iso: string) => (share ? day(iso) : when(iso, new Date(t)));
  const status = TICKET_STATUS[st];
  const label = st === "checkin" ? en.ticket.checkInOpen : st === "upcoming" ? en.bookingStatus.confirmed : en.bookingStatus[st === "live" ? "live" : st === "completed" ? "completed" : st === "cancelled" ? "cancelled" : "no_show"];
  const row = (k: string, v: string) => (
    <Row key={k} style={{ paddingVertical: space[4], borderTopWidth: 1, borderTopColor: c.line.divider }}>
      <T v="caption" tone="onPanelMuted" style={{ width: 96 }}>{k}</T>
      <T v="body" tone="onPanel" style={{ flex: 1 }}>{v}</T>
    </Row>
  );
  return (
    <View accessibilityRole="summary" accessibilityLabel={`${arenaName(b.arena)}, ${rel(b.start)} ${clock(b.start)}`}
      style={{ gap: stack.block, padding: space[6], borderRadius: radius.lg, backgroundColor: c.surface.panel, overflow: "hidden", opacity: st === "cancelled" || st === "no_show" ? 0.72 : 1 }}>
      {(st === "checkin" || st === "live") && <View style={{ position: "absolute", top: 0, left: 0, right: 0, height: space[1], backgroundColor: c.status.live.dot }} />}
      <Row style={{ alignItems: "flex-start", justifyContent: "space-between", gap: space[4] }}>
        <View style={{ flex: 1, gap: stack.pair }}>
          <T v="titleM" tone="onPanel">{b.arena.name}</T>
          {b.arena.venueName && <T v="body" tone="onPanelMuted">{b.arena.venueName}</T>}
        </View>
        {status ? <StatusBadge status={status} pulse={st === "live"}>{label}</StatusBadge> : (
          <Row style={{ gap: space[1] }}><Icon name="check" size={16} color={c.text.onPanelMuted} /><T v="label" tone="onPanelMuted">{label}</T></Row>
        )}
      </Row>
      <Row style={{ alignItems: "baseline", gap: space[3] }}>
        <T v="scoreL" tone={st === "completed" ? "onPanelMuted" : "onPanel"}>{clock(b.start)}</T>
        <T v="body" tone="onPanelMuted">{en.ticket.to(clock(b.end))}</T>
      </Row>
      <View>
        {row(en.ticket.date, rel(b.start) === day(b.start) ? day(b.start) : `${rel(b.start)} · ${day(b.start)}`)}
        {row(en.ticket.players, String(b.players))}
        {!share && row(en.ticket.payment, `${b.paid ? en.ticket.paid : en.ticket.payAtVenue} · ${naira(b.price.total.amount)}`)}
      </View>
      <View style={{ marginHorizontal: -space[6], height: 0, borderTopWidth: 1, borderStyle: "dashed", borderColor: c.line.strong }} aria-hidden>
        <View style={{ position: "absolute", left: -10, top: -10, width: 20, height: 20, borderRadius: 10, backgroundColor: cut }} />
        <View style={{ position: "absolute", right: -10, top: -10, width: 20, height: 20, borderRadius: 10, backgroundColor: cut }} />
      </View>
      <View style={{ gap: space[1] }}>
        <T v="caption" tone="onPanelMuted">{share ? en.share.game.where : en.ticket.code}</T>
        {share ? <T v="titleM" tone="onPanel" numberOfLines={1}>{b.arena.area}</T> : <T v="scoreM" tone="onPanel" numberOfLines={1} style={{ letterSpacing: 2 }}>{b.code}</T>}
      </View>
      {/* The ticket's one action gets its own full-width row at the bottom, in reach of the thumb. */}
      {st === "checkin" && onCheckIn && <Button variant="go" icon="scan" onPress={onCheckIn}>{en.ticket.checkIn}</Button>}
      {st === "no_show" && onDispute && <Button variant="secondary" onPress={onDispute}>{en.ticket.dispute}</Button>}
    </View>
  );
}

const BOOKING_STATUS: Partial<Record<Booking["status"], Status>> = { confirmed: "booked", live: "live", held: "ask", cancelled: "closed", no_show: "closed", disputed: "ask" };

/** The list row: a date tile, the arena, the time, the status. */
export function BookingCard({ booking: b, onOpen, now }: { booking: Booking; onOpen?: () => void; now?: number }) {
  const [wd = "", num = ""] = day(b.start).split(" ");
  const status = BOOKING_STATUS[b.status];
  const t = useNow(60_000, now);
  return (
    <Press onPress={onOpen} accessibilityLabel={`${arenaName(b.arena)}, ${when(b.start, new Date(t))} ${clock(b.start)}`}
      style={{ flexDirection: "row", alignItems: "center", gap: space[4], padding: space[4], paddingRight: space[5], borderRadius: radius.lg, backgroundColor: c.surface.base }}>
      <View style={{ width: 56, height: 56, borderRadius: radius.md, backgroundColor: c.surface.raised, alignItems: "center", justifyContent: "center" }}>
        <T v="caption" tone="secondary">{wd}</T>
        <T v="titleM">{num}</T>
      </View>
      <View style={{ flex: 1, gap: stack.pair }}>
        <T v="bodyStrong" numberOfLines={1}>{arenaName(b.arena)}</T>
        <T v="caption" tone="secondary">{when(b.start, new Date(t))} · {clock(b.start)} {en.ticket.to(clock(b.end))}</T>
      </View>
      {status ? <StatusBadge status={status} size="dot">{en.bookingStatus[b.status]}</StatusBadge> : <Icon name="check" size={16} color={c.text.secondary} />}
    </Press>
  );
}
