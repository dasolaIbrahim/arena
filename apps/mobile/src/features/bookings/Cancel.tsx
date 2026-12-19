// P16 Cancel booking: the refund first, in naira, exactly as the API will pay it; the rows that make the number; the
// policy in one plain line; an optional reason; then hold to cancel. The result repeats the preview to the kobo.
import { useState } from "react";
import { View } from "react-native";
import { useRouter } from "expo-router";
import { useMutation, useQuery } from "@tanstack/react-query";
import type { Booking, RefundPreview } from "@arena/api";
import { en } from "@arena/copy";
import { arenaName, clockRange, naira, when } from "@arena/format";
import { CARD_LAST4 } from "@arena/mocks";
import { Banner, Button, Chip, HoldButton, Icon, Row, T, c, radius, space, stack } from "@arena/ui-native";
import { keys, queryClient } from "@/lib/query";
import { Screen, TopBar } from "@/features/shared/Screen";
import { Async, BottomBar, ChipRow, Headline, RowsSkeleton, SectionLabel, Settle, Shell, useScenarioParam } from "./lib";
import { cancelBooking, getBooking, previewRefund } from "./data";

export function CancelScreen({ id }: { id: string }) {
  useScenarioParam();
  const q = useQuery({ queryKey: keys.booking(id), queryFn: () => getBooking(id) });
  return (
    <Async q={q} skeleton={<Screen bottom="none"><TopBar onBack="router" /><RowsSkeleton rows={3} /></Screen>}>
      {(b) => <Cancel b={b} />}
    </Async>
  );
}

function Money({ label, value, strong, negative }: { label: string; value: string; strong?: boolean; negative?: boolean }) {
  return (
    <Row style={{ justifyContent: "space-between", paddingVertical: space[3], gap: space[4] }}>
      <T v={strong ? "bodyStrong" : "body"} tone={strong ? "primary" : "secondary"} style={{ flex: 1 }}>{label}</T>
      <T v={strong ? "scoreM" : "body"} style={{ fontVariant: ["tabular-nums"] }}>{negative ? `−${value}` : value}</T>
    </Row>
  );
}

function Cancel({ b }: { b: Booking }) {
  const router = useRouter();
  const [reason, setReason] = useState<string>();
  const [done, setDone] = useState<{ amount: number } | null>(null);
  const preview = useQuery({ queryKey: keys.refundPreview(b.id), queryFn: () => previewRefund(b), enabled: b.status !== "cancelled" });
  const cancel = useMutation({
    mutationFn: (p: RefundPreview) => cancelBooking(b, p),
    onSuccess: (_, p) => {
      setDone({ amount: p.youGetBack.amount });
      void queryClient.invalidateQueries({ queryKey: ["bookings"] });
      void queryClient.invalidateQueries({ queryKey: keys.booking(b.id) });
    },
  });
  const line = `${arenaName(b.arena)} · ${when(b.start)} · ${clockRange(b.start, b.end)}`;

  // Already cancelled, by the venue or earlier: say so and what comes back.
  if (b.status === "cancelled" && !done) {
    return (
      <Screen bottom="none">
        <TopBar onBack="router" />
        <Headline>{en.cancelFlow.doneTitle}</Headline>
        <View style={{ gap: stack.group }}>
          <T v="body" tone="secondary">{line}</T>
          {b.refund && <Banner tone="info">{en.cancelFlow.ownerCancelled(b.arena.venueName ?? b.arena.name, naira(b.refund.amount.amount))}</Banner>}
        </View>
      </Screen>
    );
  }

  if (done) {
    return (
      <Shell bar={<BottomBar><Button variant="go" onPress={() => router.replace("/bookings")}>{en.cancelFlow.backToGames}</Button></BottomBar>}>
      <Screen bottom="bar">
        <TopBar />
        <Settle i={0} style={{ gap: stack.block, paddingTop: space[6] }}>
          <View style={{ width: 56, height: 56, borderRadius: 28, backgroundColor: c.surface.base, alignItems: "center", justifyContent: "center" }}>
            <Icon name="check" size={24} />
          </View>
          <View style={{ gap: stack.group }}>
            <Headline style={{ marginTop: 0, marginBottom: 0 }}>{en.cancelFlow.doneTitle}</Headline>
            <T v="body" tone="secondary">{line}</T>
          </View>
          {b.paid ? (
            <View style={{ gap: stack.pair }}>
              <T v="caption" tone="secondary">{en.cancelFlow.youGetBack}</T>
              <T v="scoreM">{naira(done.amount)}</T>
              <T v="body" tone="secondary">{en.cancelFlow.refundLine(CARD_LAST4)}</T>
            </View>
          ) : <T v="body" tone="secondary">{en.cancelFlow.nothingToRefund}</T>}
        </Settle>
      </Screen>
      </Shell>
    );
  }

  const bar = preview.data && (
    <BottomBar>
      <HoldButton label={en.cancelFlow.hold} doneLabel={en.cancelFlow.held} icon="close" tone="danger" disabled={cancel.isPending} onComplete={() => cancel.mutate(preview.data)} />
    </BottomBar>
  );
  return (
    <Shell bar={bar}>
    <Screen bottom="bar">
      <TopBar onBack="router" />
      <Headline>{en.cancelFlow.title}</Headline>
      <View style={{ gap: stack.block }}>
        <T v="body" tone="secondary">{line}</T>
        <Async q={preview} skeleton={<RowsSkeleton rows={2} />}>
          {(p) => (
            <Settle i={0} style={{ gap: stack.block }}>
              {b.paid ? (
                <>
                  <View style={{ gap: stack.pair }}>
                    <T v="caption" tone="secondary">{en.cancelFlow.youGetBack}</T>
                    <T v="scoreM">{naira(p.youGetBack.amount)}</T>
                  </View>
                  <View style={{ padding: space[5], paddingVertical: space[2], borderRadius: radius.lg, backgroundColor: c.surface.base }}>
                    <Money label={en.cancelFlow.youPaid} value={naira(b.price.total.amount)} />
                    <Money label={`${en.cancelFlow.arenaRefund} · ${en.policyName[b.policy]}`} value={naira(p.refundable.amount)} />
                    <Money label={en.cancelFlow.paystackFee} value={naira(p.paystackFee.amount)} negative={p.paystackFee.amount > 0} />
                    <View style={{ height: 1, backgroundColor: c.line.divider }} />
                    <Money label={en.cancelFlow.youGetBack} value={naira(p.youGetBack.amount)} strong />
                  </View>
                  <T v="body" tone="secondary">{p.reasonLine}</T>
                </>
              ) : (
                <Banner tone="info">{en.cancelFlow.nothingToRefund}</Banner>
              )}
              <View style={{ gap: stack.item }}>
                <SectionLabel>{en.cancelFlow.whyTitle}</SectionLabel>
                <ChipRow>
                  {en.cancelFlow.reasons.map((r) => <Chip key={r} selected={reason === r} onPress={() => setReason(reason === r ? undefined : r)}>{r}</Chip>)}
                </ChipRow>
              </View>
              {cancel.isError && <T v="caption" tone="error">{en.errors.server_error}</T>}
            </Settle>
          )}
        </Async>
      </View>
    </Screen>
    </Shell>
  );
}
