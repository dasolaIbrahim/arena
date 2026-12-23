// P11 Checkout: honest money. The hold clock, what you're booking and for whom, the breakdown, the policy in naira,
// then one button: Pay, or Confirm when you pay at the venue.
import { useState } from "react";
import { View } from "react-native";
import { useRouter } from "expo-router";
import { useMutation, useQuery } from "@tanstack/react-query";
import Animated, { FadeInDown, ReduceMotion, useAnimatedStyle, withTiming } from "react-native-reanimated";
import { ApiError, type BookFor, type Booking, type Hold } from "@arena/api";
import { en } from "@arena/copy";
import { arenaName, clock, clockRange, day, naira } from "@arena/format";
import { Banner, BottomSheet, Button, buzz, c, Chip, dur, ease, fadeIn, HoldTimer, PolicyBadge, Press, PriceBreakdown, radius, Row, Skeleton, space, stack, T, TeamAvatar, useNow } from "@arena/ui-native";
import { api } from "@/lib/api";
import { keys, queryClient } from "@/lib/query";
import { useBookableTeams } from "@/features/teams/data";
import { useScenarios } from "@/dev/ScenarioSheet";
import { Screen, TopBar } from "@/features/shared/Screen";
import { BarScreen } from "./BottomBar";
import { useGoBack } from "@/features/shared/actions";

const POLICY_HOURS = { flexible: 2, moderate: 24, strict: 48 } as const;
type Phase = "idle" | "paying" | "confirming";

export function Checkout({ holdId }: { holdId: string }) {
  const router = useRouter();
  const goBack = useGoBack("/explore");
  const sc = useScenarios();
  const [hold, setHold] = useState<Hold | undefined>(() => queryClient.getQueryData<Hold>(["hold", holdId]));
  const [expired, setExpired] = useState<{ taken: boolean } | undefined>();
  const [late, setLate] = useState<Booking | undefined>();
  const [phase, setPhase] = useState<Phase>("idle");
  const [cancelSheet, setCancelSheet] = useState(false);
  const [failure, setFailure] = useState<string | undefined>();

  const arena = useQuery({ queryKey: keys.arena(hold?.slot.arenaId ?? ""), queryFn: () => api().arenas.get(hold!.slot.arenaId), enabled: !!hold });
  const a = arena.data;
  const teams = useBookableTeams();
  const bookFor: BookFor = hold?.bookedFor.kind === "team" ? { kind: "team", teamId: hold.bookedFor.team.id } : { kind: "me" };
  const forValue = bookFor.kind === "team" ? bookFor.teamId : "me";
  const prepay = hold ? hold.price.commission !== undefined && hold.price.commission.amount > 0 : true;
  const offline = sc.has("offline");
  const now = useNow();
  const minutes = hold ? Math.max(1, Math.round((Date.parse(hold.expiresAt) - now) / 60_000)) : 10;

  const keep = (h: Hold) => { queryClient.setQueryData(["hold", h.id], h); setHold(h); setExpired(undefined); setFailure(undefined); };
  const rehold = useMutation({
    mutationFn: (bf: BookFor) => api().bookings.hold({ arenaId: hold!.slot.arenaId, start: hold!.slot.start, end: hold!.slot.end }, bf),
    onSuccess: keep,
    onError: (e) => { if (e instanceof ApiError && e.code === "slot_taken") setExpired({ taken: true }); else if (e instanceof ApiError) setFailure(en.errors[e.code]); },
  });

  const done = (b: Booking) => {
    queryClient.setQueryData(keys.booking(b.id), b);
    void queryClient.invalidateQueries({ queryKey: ["bookings"] });
    if (b.status === "cancelled" && b.refund) { setLate(b); setPhase("idle"); return; }
    buzz("success");
    router.replace(`/booked/${b.id}`);
  };
  const fail = (e: unknown) => {
    setPhase("idle");
    if (!(e instanceof ApiError)) { setFailure(en.errors.server_error); return; }
    if (e.code === "hold_expired") setExpired({ taken: false });
    else if (e.code === "slot_taken") setExpired({ taken: true });
    else if (e.code === "payment_failed") { buzz("error"); setFailure(en.payment.failed); }
    else setFailure(en.errors[e.code]);
  };
  const pay = useMutation({
    mutationFn: async () => {
      setPhase("paying");
      const init = await api().bookings.pay(hold!.id);
      setPhase("confirming");
      return api().bookings.confirmPayment(hold!.id, init.reference);
    },
    onSuccess: done,
    onError: fail,
  });
  const confirmVenue = useMutation({ mutationFn: () => api().bookings.confirmPayAtVenue(hold!.id), onSuccess: done, onError: fail });
  const busy = pay.isPending || confirmVenue.isPending;

  const dim = useAnimatedStyle(() => ({ opacity: withTiming(expired ? 0.4 : 1, { duration: dur.change, easing: ease }) }), [expired]);

  if (!hold) {
    return (
      <Screen bottom="none">
        <TopBar onBack="router" />
        <View style={{ flex: 1, justifyContent: "center", paddingTop: space[16] }}>
          <View style={{ alignItems: "center", gap: stack.group }}>
            <T v="body" tone="secondary" style={{ textAlign: "center" }}>{en.core.checkout.holdMissing}</T>
            <Button variant="secondary" size="m" full={false} onPress={goBack}>{en.core.checkout.seeOtherTimes}</Button>
          </View>
        </View>
      </Screen>
    );
  }

  const deadline = new Date(Date.parse(hold.slot.start) - POLICY_HOURS[a?.cancellationPreset ?? "moderate"] * 36e5).toISOString();
  const when = `${day(deadline)}, ${clock(deadline)}`;
  const preset = a?.cancellationPreset ?? "moderate";

  const bar = (
    <>
        {expired ? (
          <Animated.View entering={FadeInDown.duration(dur.enter).easing(ease).reduceMotion(ReduceMotion.System)} style={{ gap: stack.item }} accessibilityRole="alert">
            <T v="body">{expired.taken ? en.hold.endedTaken : en.hold.ended(a ? arenaName(a) : "", clock(hold.slot.start))}</T>
            {expired.taken
              ? <Button variant="secondary" onPress={goBack}>{en.core.checkout.seeOtherTimes}</Button>
              : <Button variant="go" loading={rehold.isPending} onPress={() => rehold.mutate(bookFor)}>{en.hold.again}</Button>}
          </Animated.View>
        ) : late ? null : (
          <View style={{ gap: space[2] }}>
            {phase === "confirming" && <Animated.View entering={fadeIn(dur.change)}><T v="caption" tone="secondary" style={{ textAlign: "center" }} accessibilityLiveRegion="polite">{en.payment.confirming}</T></Animated.View>}
            {prepay
              ? <Button variant="go" price={naira(hold.price.total.amount)} loading={busy} disabled={offline} reason={offline ? en.offline.pay : undefined} onPress={() => pay.mutate()}>{en.core.checkout.payLabel}</Button>
              : <Button variant="go" loading={busy} disabled={offline} reason={offline ? en.offline.pay : undefined} onPress={() => confirmVenue.mutate()}>{en.core.checkout.confirm}</Button>}
          </View>
        )}
    </>
  );

  return (
    <BarScreen bar={bar}>
      <TopBar onBack="router" />
      <Animated.View style={[{ marginTop: stack.item, gap: stack.block }, dim]} pointerEvents={expired ? "none" : "auto"}>
        {prepay && !late && <HoldTimer expiresAt={hold.expiresAt} totalMs={minutes * 60_000} onExpire={() => setExpired({ taken: false })} />}

        <View style={{ gap: stack.pair }}>
          {a ? <T v="titleM">{arenaName(a)}</T> : <Skeleton width="60%" height={24} />}
          <T v="body" tone="secondary" style={{ fontVariant: ["tabular-nums"] }}>{day(hold.slot.start)} · {clockRange(hold.slot.start, hold.slot.end)}</T>
        </View>

        {teams.length > 0 && (
          <View style={{ gap: stack.item }}>
            <T v="label" tone="secondary">{en.book.bookingFor}</T>
            <Row style={{ flexWrap: "wrap", gap: space[2] }} accessibilityRole="radiogroup" accessibilityLabel={en.book.bookingFor}>
              <Chip selected={forValue === "me"} onPress={() => forValue !== "me" && rehold.mutate({ kind: "me" })}>{en.book.justMe}</Chip>
              {teams.map((t) => <Chip key={t.id} leading={<TeamAvatar name={t.name} avatar={t.avatar} sport={t.sport} size={24} />} selected={forValue === t.id} onPress={() => forValue !== t.id && rehold.mutate({ kind: "team", teamId: t.id })}>{t.name}</Chip>)}
            </Row>
            {hold.bookedFor.kind === "team" && <T v="caption" tone="secondary">{en.core.checkout.players(hold.bookedFor.team.members)} · {en.teams.pays}</T>}
          </View>
        )}

        <PriceBreakdown price={hold.price} policy={a?.cancellationPreset} paymentMode={prepay ? "prepay" : "pay_at_venue"} />

        <Press onPress={() => setCancelSheet(true)} accessibilityRole="link" style={{ minHeight: 44, justifyContent: "center", alignSelf: "flex-start" }}>
          <T v="label" tone="link">{en.core.checkout.whatIfCancel}</T>
        </Press>

        <View style={{ gap: stack.pair }}>
          <T v="bodyStrong">{prepay ? en.core.checkout.paystack : en.core.checkout.atVenue(naira(hold.price.total.amount))}</T>
          <T v="caption" tone="secondary">{prepay ? en.core.checkout.paystackWays : en.core.checkout.strikeRule}</T>
        </View>

        {failure && <Banner tone="warning">{failure}</Banner>}
        {offline && <Banner tone="offline">{en.errors.offline}</Banner>}

        {late && (
          <Animated.View entering={FadeInDown.duration(dur.enter).easing(ease).reduceMotion(ReduceMotion.System)} style={{ gap: stack.item, padding: space[5], borderRadius: radius.md, backgroundColor: c.surface.base }} accessibilityRole="alert">
            <T v="bodyStrong">{en.core.checkout.refunding}</T>
            <T v="body" tone="secondary">{en.payment.lateRefund(naira(late.refund!.amount.amount))}</T>
            <Button variant="secondary" size="m" full={false} onPress={() => router.replace("/bookings")}>{en.core.checkout.goToBookings}</Button>
          </Animated.View>
        )}
      </Animated.View>


      <BottomSheet open={cancelSheet} onClose={() => setCancelSheet(false)} title={en.core.checkout.whatIfCancel} closeLabel={en.menu.close}>
        <View style={{ gap: stack.group, paddingBottom: space[2] }}>
          <PolicyBadge name={en.policyName[preset]} line={en.policy[preset]} infoLabel="" />
          {prepay ? (
            <View style={{ gap: stack.item }}>
              <T v="body">{preset === "strict" ? en.core.checkout.cancelStrict(when) : en.core.checkout.cancelExample(when, naira(hold.price.slot.amount))}</T>
              {preset !== "strict" && <T v="caption" tone="secondary">{preset === "moderate" ? en.core.checkout.cancelAfter(when) : en.core.checkout.cancelAfterAll(when)}</T>}
            </View>
          ) : (
            <T v="body">{en.core.checkout.cancelVenue}</T>
          )}
        </View>
      </BottomSheet>
    </BarScreen>
  );
}
