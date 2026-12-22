// M03 Verification, a result screen: the pin with the status in its shoulder, one headline, one line. The NIN and the ID
// photo are checked on the spot (owner, 22 Dec 2026, 13:33: nothing waits for review), so there is no pending: verified
// as soon as the checks pass (then the paid badge, and its validity once bought), or "Needs a fix" when an instant check
// failed, fixed right there in M02.
import { useEffect } from "react";
import { View } from "react-native";
import { useRouter } from "expo-router";
import { useMutation } from "@tanstack/react-query";
import Animated, { useAnimatedStyle, withTiming } from "react-native-reanimated";
import { PinMark, type Status } from "@arena/brand/native";
import { en } from "@arena/copy";
import { clock, day, naira } from "@arena/format";
import type { Verification as V } from "@arena/mocks";
import { Button, EmptyState, Icon, Row, Skeleton, StatusBadge, T, buzz, c, dur, ease, radius, space, stack } from "@arena/ui-native";
import { useScenarios } from "@/dev/ScenarioSheet";
import { DugoutHeader, DugoutScreen } from "./chrome";
import { buyBadge, invalidateMerchant, useVerification } from "./data";
import { useMerchantNow, useMerchantUi } from "./ui";

type Shown = Exclude<V["status"], "pending">;
const PIN: Record<Shown, Status | undefined> = { none: undefined, approved: "booked", rejected: "closed" };

export function Verification() {
  const router = useRouter();
  const now = useMerchantNow();
  const scen = useScenarios();
  const q = useVerification();
  const showToast = useMerchantUi((s) => s.showToast);
  useEffect(() => { void q.refetch(); }, [scen, q]);
  const buy = useMutation({ mutationFn: buyBadge, onSuccess: () => { buzz("success"); showToast(en.merchant.verify.badgeOn); void invalidateMerchant(); } });
  const header = <DugoutHeader back title={en.merchant.verify.title} />;
  const v = q.data;
  if (q.isPending) return <DugoutScreen header={header} bottom="none"><View style={{ alignItems: "center", gap: space[6], paddingVertical: space[10] }} aria-hidden><Skeleton width={72} height={72} radius={36} /><Skeleton width={220} height={24} /><Skeleton width={260} height={16} /></View></DugoutScreen>;
  if (q.isError || !v) return <DugoutScreen header={header} bottom="none"><EmptyState title={en.errors[(q.error as { code?: keyof typeof en.errors } | null)?.code ?? "server_error"]} action={en.actions.retry} onAction={() => void q.refetch()} /></DugoutScreen>;

  // A record from before the instant checks reads as verified: its checks passed.
  const status: Shown = v.status === "pending" ? "approved" : v.status;
  const words = en.merchant.verify.status[status];
  const daysLeft = v.badge ? Math.max(0, Math.ceil((Date.parse(v.badge.validTill) - now) / 864e5)) : 0;
  const fixStep = v.reason === "nin_mismatch" ? "2" : "3";
  return (
    <DugoutScreen header={header} bottom="none">
      <View style={{ gap: stack.block }}>
        <View style={{ alignItems: "center", gap: stack.group, paddingVertical: space[8] }}>
          <PinMark size={72} status={PIN[status]} title={words.head} />
          <View style={{ alignItems: "center", gap: space[3] }}>
            <T v="displayM" style={{ textAlign: "center" }}>{words.head}</T>
            <T v="body" tone="secondary" style={{ textAlign: "center" }}>{words.line}</T>
            {v.submittedAt && <T v="caption" tone="tertiary">{en.merchant.verify.submitted(`${day(v.submittedAt)} · ${clock(v.submittedAt)}`)}</T>}
          </View>
        </View>

        {status === "rejected" && v.reason && (
          <Row style={{ gap: space[3], padding: space[5], borderRadius: radius.md, backgroundColor: c.surface.base }} accessibilityRole="alert">
            <Icon name="alert" size={20} color={c.feedback.error} />
            <T v="body" style={{ flex: 1 }}>{en.merchant.verify.reason[v.reason]}</T>
          </Row>
        )}
        {status === "none" && <Button variant="go" onPress={() => router.push("/merchant-signup")}>{en.merchant.verify.start}</Button>}
        {status === "rejected" && <Button variant="go" onPress={() => router.push({ pathname: "/merchant-signup", params: { step: fixStep } })}>{en.merchant.verify.fix}</Button>}

        {status === "approved" && !v.badge && (
          <View style={{ padding: space[6], gap: space[4], borderRadius: radius.lg, backgroundColor: c.surface.base }}>
            <View style={{ gap: stack.pair }}>
              <T v="titleM">{en.merchant.verify.badgeTitle}</T>
              <T v="body" tone="secondary">{en.merchant.verify.badgeBenefits}</T>
            </View>
            <T v="bodyStrong">{en.merchant.verify.badgePrice(naira(v.badgePrice.amount))}</T>
            <Button variant="go" loading={buy.isPending} onPress={() => buy.mutate()}>{en.merchant.verify.getBadge}</Button>
            {buy.isPending && <T v="caption" tone="secondary" style={{ textAlign: "center" }}>{en.merchant.verify.paying}</T>}
            {buy.isError && <T v="caption" tone="error" style={{ textAlign: "center" }}>{en.errors.payment_failed}</T>}
          </View>
        )}
        {status === "approved" && v.badge && (
          <View style={{ padding: space[6], gap: space[5], borderRadius: radius.lg, backgroundColor: c.surface.base }}>
            <Row style={{ justifyContent: "space-between" }}>
              <T v="titleM">{en.merchant.verify.badgeTitle}</T>
              <StatusBadge status="booked">{en.merchant.verify.badgeOn}</StatusBadge>
            </Row>
            <Validity fraction={Math.min(1, daysLeft / 365)} />
            <Row style={{ justifyContent: "space-between" }}>
              <T v="caption" tone="secondary">{en.merchant.verify.badgeValid(day(v.badge.validTill))}</T>
              <T v="caption" tone="secondary" style={{ fontVariant: ["tabular-nums"] }}>{en.merchant.verify.badgeLeft(daysLeft)}</T>
            </Row>
            <Button variant="secondary" size="m" onPress={() => buy.mutate()} loading={buy.isPending}>{en.merchant.verify.renew}</Button>
          </View>
        )}
      </View>
    </DugoutScreen>
  );
}

/** The badge's year as a line: full when new, draining as it runs down. Transform only. */
function Validity({ fraction }: { fraction: number }) {
  const a = useAnimatedStyle(() => ({ transform: [{ scaleX: withTiming(fraction, { duration: dur.enter, easing: ease }) }] }), [fraction]);
  return (
    <View accessibilityRole="progressbar" accessibilityValue={{ min: 0, max: 100, now: Math.round(fraction * 100) }} style={{ height: 4, borderRadius: 2, backgroundColor: c.surface.raised, overflow: "hidden" }}>
      <Animated.View style={[{ height: 4, width: "100%", backgroundColor: c.text.primary, transformOrigin: "left" }, a]} />
    </View>
  );
}
