// P17 Strike notice and dispute: how many strikes, until when, what happened, and a short form to say it's wrong.
// Amber, never red: a strike is a warning. After sending, the same page shows where the dispute stands.
import { useState } from "react";
import { View } from "react-native";
import { useQuery } from "@tanstack/react-query";
import type { Booking } from "@arena/api";
import { en } from "@arena/copy";
import { day } from "@arena/format";
import { BookingCard, Banner, Button, Chip, Icon, Input, Row, T, buzz, c, radius, space, stack } from "@arena/ui-native";
import { api } from "@/lib/api";
import { keys } from "@/lib/query";
import { Screen, TopBar } from "@/features/shared/Screen";
import { Async, ChipRow, Headline, RowsSkeleton, SectionLabel, Settle, useScenarioNow, useScenarioParam } from "./lib";
import { getBooking } from "./data";

type DisputeState = "none" | "open" | "upheld" | "rejected";

export function StrikeScreen({ bookingId }: { bookingId: string }) {
  useScenarioParam();
  const q = useQuery({ queryKey: keys.booking(bookingId), queryFn: () => getBooking(bookingId) });
  const me = useQuery({ queryKey: keys.me, queryFn: () => api().auth.me() });
  return (
    <Screen bottom="none">
      <TopBar onBack="router" />
      <Async q={q} skeleton={<RowsSkeleton rows={3} />}>
        {(b) => <Strike b={b} prepayUntil={me.data?.standing.prepayRequiredUntil} />}
      </Async>
    </Screen>
  );
}

/** Two slots, one per strike; the ones given are amber. */
function StrikePills({ count }: { count: number }) {
  return (
    <Row accessibilityRole="image" style={{ gap: space[2] }} accessibilityLabel={en.strike.title(count)}>
      {[1, 2].map((n) => <View key={n} style={{ flex: 1, height: 8, borderRadius: radius.pill, backgroundColor: n <= count ? c.feedback.warning : c.surface.raised }} />)}
    </Row>
  );
}

function Strike({ b, prepayUntil }: { b: Booking; prepayUntil?: string }) {
  const now = useScenarioNow();
  const strike = b.strike;
  const count = strike?.count ?? 1;
  const [state, setState] = useState<DisputeState>(strike?.dispute?.status ?? "none");
  const [reason, setReason] = useState<string>();
  const [details, setDetails] = useState("");
  const [photo, setPhoto] = useState(false);
  const [sending, setSending] = useState(false);
  const send = () => {
    // TODO(api): bookings.dispute(b.id, { reason, details, photo }); the mock has no endpoint, so this resolves locally.
    setSending(true);
    setTimeout(() => { setSending(false); setState("open"); buzz("success"); }, 700);
  };
  const ends = strike ? day(strike.expiresAt) : "";
  const reasonText = strike?.dispute?.reason ?? "";
  return (
    <View style={{ gap: stack.section }}>
      <Settle i={0} style={{ gap: stack.group }}>
        <Headline style={{ marginBottom: 0 }}>{en.strike.title(count)}</Headline>
        <View style={{ padding: space[6], gap: stack.group, borderRadius: radius.lg, backgroundColor: c.surface.base }}>
          <StrikePills count={state === "upheld" ? count - 1 : count} />
          <T v="body" tone="secondary">{en.strike.period(ends)}</T>
          <T v="caption" tone="secondary">{en.strikes.rule}</T>
        </View>
        {(count >= 2 || prepayUntil) && <Banner tone="warning">{en.strikes.prepayUntil(day(prepayUntil ?? strike?.expiresAt ?? b.end))}</Banner>}
      </Settle>

      <Settle i={1} style={{ gap: stack.item }}>
        <SectionLabel>{en.strike.whatHappened}</SectionLabel>
        <BookingCard booking={b} now={now} />
        <T v="body" tone="secondary">{en.strike.noCheckIn}</T>
      </Settle>

      <Settle key={state} i={2} style={{ gap: stack.group }}>
        {state === "none" && (
          <>
            <SectionLabel>{en.strike.disputeTitle}</SectionLabel>
            <ChipRow>
              {en.strike.reasons.map((r) => <Chip key={r} selected={reason === r} onPress={() => setReason(r)}>{r}</Chip>)}
            </ChipRow>
            <Input label={en.strike.details} helper={en.strike.detailsHint} value={details} onChangeText={setDetails} multiline placeholder="" />
            <Button variant="secondary" size="m" icon={photo ? "check" : "camera"} full={false} onPress={() => setPhoto((v) => !v)}>{photo ? en.strike.photoAdded : en.strike.addPhoto}</Button>
            <Button variant="go" loading={sending} disabled={!reason} onPress={send}>{en.strike.submit}</Button>
          </>
        )}
        {state === "open" && (
          <Row style={{ gap: space[3], padding: space[5], borderRadius: radius.lg, backgroundColor: c.surface.base }}>
            <Icon name="clock" size={20} color={c.text.secondary} />
            <View style={{ flex: 1, gap: stack.pair }}>
              <T v="bodyStrong">{en.strikes.underReview}</T>
              <T v="caption" tone="secondary">{en.strike.reviewLine}</T>
            </View>
          </Row>
        )}
        {state === "upheld" && (
          <Row style={{ gap: space[3], padding: space[5], borderRadius: radius.lg, backgroundColor: c.surface.base }}>
            <Icon name="check" size={20} color={c.status.live.fg} />
            <View style={{ flex: 1, gap: stack.pair }}>
              <T v="bodyStrong">{en.strikes.removed}</T>
              <T v="caption" tone="secondary">{en.strike.removedLine}</T>
            </View>
          </Row>
        )}
        {state === "rejected" && (
          <Row style={{ gap: space[3], padding: space[5], borderRadius: radius.lg, backgroundColor: c.surface.base }}>
            <Icon name="alert" size={20} color={c.feedback.warning} />
            <View style={{ flex: 1, gap: stack.pair }}>
              <T v="bodyStrong">{en.bookingDetail.disputeOutcome.rejected}</T>
              <T v="caption" tone="secondary">{en.strike.upheldLine(reasonText)}</T>
            </View>
          </Row>
        )}
      </Settle>
    </View>
  );
}
