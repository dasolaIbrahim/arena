// P10 Time picker: a day, a length, one lane of hours for this arena. The glass bar reads back the slot and the price,
// and Continue holds it for ten minutes.
import { useEffect, useMemo, useState } from "react";
import { View } from "react-native";
import { useRouter } from "expo-router";
import { useMutation, useQuery } from "@tanstack/react-query";
import Animated, { FadeIn, FadeOut, ReduceMotion } from "react-native-reanimated";
import { ApiError, type Hold, type Slot } from "@arena/api";
import { en } from "@arena/copy";
import { arenaName, clock, clockRange, day, km, naira, time } from "@arena/format";
import { showcase } from "@arena/mocks";
import { Banner, Button, Chip, DateStrip, EmptyState, Icon, RollingNumber, Row, SegmentedControl, Skeleton, T, buzz, c, dur, ease, radius, space, stack } from "@arena/ui-native";
import { api } from "@/lib/api";
import { keys, queryClient } from "@/lib/query";
import { useApp } from "@/lib/store";
import { useScenarios } from "@/dev/ScenarioSheet";
import { TopBar } from "@/features/shared/Screen";
import { useRequireSession } from "@/features/auth/session";
import { BarScreen } from "./BottomBar";
import { Lane } from "./Lane";
import { useRefetchOnScenario } from "@/features/home/refetch";

const DURATIONS = [60, 90, 120] as const;

function Legend() {
  const swatch = (bg: string, child?: React.ReactNode) => (
    <View style={{ width: 16, height: 16, borderRadius: radius.xs / 2, backgroundColor: bg, alignItems: "center", justifyContent: "center", overflow: "hidden" }}>{child}</View>
  );
  return (
    <Row style={{ gap: space[4] }} accessibilityRole="summary">
      <Row style={{ gap: space[1.5] }}>{swatch(c.surface.base)}<T v="caption" tone="secondary">{en.core.times.legend.free}</T></Row>
      <Row style={{ gap: space[1.5] }}>{swatch(c.surface.sunken, <View style={{ width: 16, height: 2, backgroundColor: c.surface.base, transform: [{ rotate: "45deg" }] }} />)}<T v="caption" tone="secondary">{en.core.times.legend.taken}</T></Row>
      <Row style={{ gap: space[1.5] }}>{swatch(c.surface.base, <View style={{ width: 4, height: 4, borderRadius: 2, backgroundColor: c.status.live.dot }} />)}<T v="caption" tone="secondary">{en.core.times.legend.live}</T></Row>
    </Row>
  );
}

export function Times({ id }: { id: string }) {
  const router = useRouter();
  const sc = useScenarios();
  const session = useApp((s) => s.session);
  const requireSession = useRequireSession();
  useRefetchOnScenario();
  const [date, setDate] = useState(showcase.TODAY);
  const [duration, setDuration] = useState<number>(60);
  const [selected, setSelected] = useState<Slot | undefined>();
  const [conflict, setConflict] = useState<{ at: string; alternatives: Slot[] } | undefined>();
  const [shake, setShake] = useState(0);

  const arena = useQuery({ queryKey: keys.arena(id), queryFn: () => api().arenas.get(id) });
  const a = arena.data;
  const avail = useQuery({ queryKey: keys.availability(id, date, duration), queryFn: () => api().arenas.availability(id, date, duration) });
  const me = useQuery({ queryKey: keys.me, queryFn: () => api().auth.me(), enabled: !!session });

  useEffect(() => api().realtime.subscribe(`arena:${id}`, () => void queryClient.invalidateQueries({ queryKey: ["availability", id] })), [id]);
  // A new day or length clears the pick.
  const pickDate = (d: string) => { setDate(d); setSelected(undefined); setConflict(undefined); };
  const pickDuration = (m: number) => { setDuration(m); setSelected(undefined); setConflict(undefined); };

  const days = useMemo(() => showcase.DAYS.map((d) => ({ date: d.date, available: !(a?.status === "closed" && d.date === showcase.TODAY) })), [a?.status]);
  const slots = avail.data ?? [];
  const free = slots.filter((s) => s.state === "free");
  const nextDay = days[days.findIndex((d) => d.date === date) + 1];
  const prepay = sc.has("prepay_required") || (me.data?.standing.strikesIn30Days ?? 0) >= 2;
  const offline = sc.has("offline");
  const code = avail.error instanceof ApiError ? avail.error.code : avail.error ? "server_error" : undefined;

  const hold = useMutation({
    mutationFn: (s: Slot) => api().bookings.hold({ arenaId: s.arenaId, start: s.start, end: s.end }),
    onSuccess: (h: Hold) => {
      queryClient.setQueryData(["hold", h.id], h);
      router.push({ pathname: "/checkout", params: { holdId: h.id } });
    },
    onError: (e, s) => {
      if (e instanceof ApiError && e.code === "slot_taken") {
        buzz("warning");
        setShake((n) => n + 1);
        const at = Date.parse(s.start);
        const alternatives = free.filter((x) => x.start !== s.start).sort((p, q) => Math.abs(Date.parse(p.start) - at) - Math.abs(Date.parse(q.start) - at)).slice(0, 2);
        setConflict({ at: s.start, alternatives });
        queryClient.setQueryData<Slot[]>(keys.availability(id, date, duration), (old) => old?.map((x) => (x.start === s.start ? { ...x, state: "taken" } : x)));
        setTimeout(() => setSelected(undefined), 300);
      }
    },
  });
  const holdError = hold.error instanceof ApiError && hold.error.code !== "slot_taken" ? en.errors[hold.error.code] : undefined;

  const onContinue = () => {
    if (!selected) return;
    if (!requireSession(`/arena/${id}/times`)) return;
    hold.mutate(selected);
  };

  const bar = (
    <>
        <Row style={{ justifyContent: "space-between", gap: space[4] }}>
          <View style={{ flex: 1, gap: stack.pair }}>
            {selected ? (
              <>
                <T v="caption" tone="secondary" style={{ fontVariant: ["tabular-nums"] }}>{clockRange(selected.start, selected.end)} · {en.core.times.dur[duration]}</T>
                <RollingNumber value={naira(selected.price.amount)} v="titleM" />
              </>
            ) : (
              <T v="body" tone="secondary">{en.core.times.pickOne}</T>
            )}
          </View>
          <Button variant="go" full={false} disabled={!selected || offline} loading={hold.isPending} onPress={onContinue}>{en.core.times.continue}</Button>
        </Row>
    </>
  );

  return (
    <BarScreen bar={bar}>
      <TopBar onBack="router" />
      <View style={{ marginTop: stack.item, gap: stack.block }}>
        {a ? (
          <View style={{ gap: stack.pair }}>
            <T v="titleL">{arenaName(a)}</T>
            <T v="caption" tone="secondary">{a.area}{a.distanceKm !== undefined ? ` · ${km(a.distanceKm)}` : ""} · {en.core.times.openTill(time(a.openTill))}</T>
          </View>
        ) : (
          <View style={{ gap: stack.pair }}><Skeleton width="70%" height={28} /><Skeleton width="45%" height={16} /></View>
        )}

        {prepay && <Banner tone="info">{en.errors.prepay_required}</Banner>}

        <DateStrip days={days} value={date} onChange={pickDate} today={showcase.TODAY} />
        <SegmentedControl label={en.book.duration} value={String(duration)} onChange={(v) => pickDuration(Number(v))} options={DURATIONS.map((m) => ({ value: String(m), label: en.core.times.dur[m] ?? `${m}` }))} />

        {avail.isPending ? (
          <Row style={{ gap: space[2], paddingTop: space[8] }} aria-busy>{[0, 1, 2, 3, 4, 5].map((i) => <Skeleton key={i} width={56} height={48} radius={radius.pill} />)}</Row>
        ) : code ? (
          <EmptyState title={en.errors[code]} action={en.actions.retry} onAction={() => void avail.refetch()} />
        ) : free.length === 0 && !conflict ? (
          <View style={{ gap: stack.item, paddingTop: space[4] }}>
            <T v="body" tone="secondary">{en.core.times.noneOn(day(`${date}T12:00:00+01:00`))}</T>
            {nextDay && <Row><Chip icon="calendar" onPress={() => pickDate(nextDay.date)}>{en.core.times.tryDay(day(`${nextDay.date}T12:00:00+01:00`))}</Chip></Row>}
          </View>
        ) : (
          <View style={{ gap: stack.group }}>
            <Animated.View key={`${date}-${duration}`} entering={FadeIn.duration(dur.change).easing(ease).reduceMotion(ReduceMotion.System)} exiting={FadeOut.duration(dur.feedback)}>
              <Lane slots={slots} selected={selected} onSelect={(s) => { setSelected(s); setConflict(undefined); }} now={showcase.NOW.getTime()} today={date === showcase.TODAY} shake={shake} />
            </Animated.View>
            <Legend />
          </View>
        )}

        {conflict && (
          <Animated.View entering={FadeIn.duration(dur.change)} style={{ gap: stack.item, padding: space[5], borderRadius: radius.md, backgroundColor: c.surface.base }} accessibilityLiveRegion="polite">
            <Row style={{ gap: space[2] }}>
              <Icon name="alert" size={20} color={c.feedback.warning} />
              <T v="bodyStrong" style={{ flex: 1 }}>{en.core.times.justBooked(clock(conflict.at))}</T>
            </Row>
            {conflict.alternatives.length > 0 && (
              <View style={{ gap: space[2] }}>
                <T v="caption" tone="secondary">{en.core.times.nearest}</T>
                <Row style={{ gap: space[2] }}>
                  {conflict.alternatives.map((s) => <Chip key={s.start} onPress={() => { setSelected(s); setConflict(undefined); }}>{clockRange(s.start, s.end)}</Chip>)}
                </Row>
              </View>
            )}
          </Animated.View>
        )}
        {holdError && <Banner tone="warning">{holdError}</Banner>}
      </View>

    </BarScreen>
  );
}
