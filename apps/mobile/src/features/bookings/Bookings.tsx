// P13 My bookings: Upcoming · Past. Upcoming groups Today / This week / Later; today's game is the full ticket with its
// state action. Past is the player's history: it opens with this week's rings and streak and the trophy shelf (owner,
// 22 Dec 2026, about 14:31: "these stats should also be part of the history module"), then the past games, whose rows
// carry what matters: write a review, the refund, or the strike and where its dispute stands.
import { useState } from "react";
import { View } from "react-native";
import { useRouter } from "expo-router";
import { useQuery } from "@tanstack/react-query";
import type { Booking } from "@arena/api";
import { en } from "@arena/copy";
import { naira } from "@arena/format";
import { BookingCard, Button, EmptyState, Icon, MatchdayTicket, Press, Row, SegmentedControl, T, c, space, stack } from "@arena/ui-native";
import { Screen } from "@/features/shared/Screen";
import { HistoryProgress, ProgressSkeleton } from "@/features/game/parts";
import { SectionHead } from "@/features/home/parts";
import { Async, Group, Headline, RowsSkeleton, SectionLabel, href, Settle, useScenarioNow, useScenarioParam } from "./lib";
import { listBookings } from "./data";

type Seg = "upcoming" | "past";
/** Where a BookingCard's text starts: its padding, the date tile and the gap. */
const CARD_INSET = space[4] + 56 + space[4];
const lagosDayKey = (ms: number) => Math.floor((ms + 36e5) / 864e5);

function groupUpcoming(list: Booking[], now: number) {
  const today = lagosDayKey(now);
  const g: Record<"today" | "week" | "later", Booking[]> = { today: [], week: [], later: [] };
  for (const b of list) {
    const d = lagosDayKey(Date.parse(b.start)) - today;
    (d <= 0 ? g.today : d < 7 ? g.week : g.later).push(b);
  }
  return g;
}

export function BookingsScreen() {
  useScenarioParam();
  const router = useRouter();
  const [seg, setSeg] = useState<Seg>("upcoming");
  const q = useQuery({ queryKey: ["bookings", seg, "player"], queryFn: () => listBookings(seg) });
  return (
    <Screen bottom="tabs">
      <Settle>
      <Headline>{en.bookings.title}</Headline>
      <SegmentedControl label={en.bookings.title} value={seg} onChange={setSeg} options={[{ value: "upcoming", label: en.bookings.upcoming }, { value: "past", label: en.bookings.past }]} />
      </Settle>
      <View style={{ marginTop: stack.block }}>
        <Async
          q={q}
          skeleton={seg === "past"
            ? <View style={{ gap: stack.block }}><ProgressSkeleton /><RowsSkeleton rows={3} height={88} /></View>
            : <RowsSkeleton rows={3} height={88} />}
          empty={(list) => list.length ? null : seg === "upcoming"
            ? <EmptyState title={en.bookings.noUpcoming} body={en.bookings.noUpcomingBody} action={en.empty.bookingsAction} onAction={() => router.push("/explore")} />
            : (
              // Nothing played yet: the week (at zero, with its nudge) above the empty state; no empty shelf.
              <View style={{ gap: stack.block }}>
                <HistoryProgress />
                <EmptyState title={en.bookings.noPast} body={en.bookings.noPastBody} />
              </View>
            )}
        >
          {(list) => (seg === "upcoming" ? <Upcoming list={list} /> : <Past list={list} />)}
        </Async>
      </View>
    </Screen>
  );
}

function Upcoming({ list }: { list: Booking[] }) {
  const router = useRouter();
  const now = useScenarioNow(list[0]);
  const g = groupUpcoming(list, now);
  const open = (b: Booking) => router.push(href(`/booking/${b.id}`));
  let i = 0;
  return (
    <View style={{ gap: stack.block }}>
      {g.today.length > 0 && (
        <Settle i={i++} style={{ gap: stack.item }}>
          <SectionLabel>{en.bookings.today}</SectionLabel>
          {g.today.map((b, j) => j === 0 ? (
            <Press key={b.id} onPress={() => open(b)} accessibilityLabel={en.bookings.today}>
              <MatchdayTicket booking={b} now={now} onCheckIn={() => router.push(href(`/booking/${b.id}/check-in`))} onDispute={() => router.push(href(`/strike/${b.id}`))} />
            </Press>
          ) : <BookingCard key={b.id} booking={b} now={now} onOpen={() => open(b)} />)}
        </Settle>
      )}
      {(["week", "later"] as const).map((k) => g[k].length ? (
        <Settle key={k} i={i++} style={{ gap: stack.item }}>
          <SectionLabel>{k === "week" ? en.bookings.thisWeek : en.bookings.later}</SectionLabel>
          <Group inset={CARD_INSET}>
            {g[k].map((b) => <BookingCard key={b.id} booking={b} now={now} onOpen={() => open(b)} />)}
          </Group>
        </Settle>
      ) : null)}
    </View>
  );
}

/** The history: the week and the shelf first (they scroll away with the list; nothing sticks), then the past games. */
function Past({ list }: { list: Booking[] }) {
  const now = useScenarioNow();
  return (
    <View style={{ gap: stack.block }}>
      <Settle i={0}><HistoryProgress /></Settle>
      <Settle i={1} style={{ gap: stack.item }}>
        <SectionHead title={en.progress.history.title} />
        <Group inset={CARD_INSET}>
          {list.map((b) => <PastRow key={b.id} b={b} now={now} />)}
        </Group>
      </Settle>
    </View>
  );
}

/** Under each past game, the one thing it still asks of you: a review, the refund on its way, or the strike. */
function PastRow({ b, now }: { b: Booking; now: number }) {
  const router = useRouter();
  const tail =
    b.status === "completed" ? <Button variant="secondary" size="s" full={false} onPress={() => router.push(href(`/review/${b.id}`))}>{en.bookings.writeReview}</Button>
    : b.status === "cancelled" && b.refund ? <T v="caption" tone="secondary">{b.refund.status === "paid" ? en.bookings.refunded(naira(b.refund.amount.amount)) : en.bookings.refundPending(naira(b.refund.amount.amount))}</T>
    : b.strike ? (
      <Row style={{ gap: space[4] }}>
        <Row accessibilityRole="image" style={{ gap: space[1] }} accessibilityLabel={en.bookings.strike(b.strike.count)}>
          <Icon name="alert" size={16} color={b.strike.dispute?.status === "upheld" ? c.text.tertiary : c.feedback.warning} />
          <T v="label" tone={b.strike.dispute?.status === "upheld" ? "tertiary" : "warning"}>{en.bookings.strike(b.strike.count)}</T>
        </Row>
        {b.strike.dispute
          ? <T v="caption" tone="secondary">{en.bookingDetail.disputeOutcome[b.strike.dispute.status]}</T>
          : <Button variant="secondary" size="s" full={false} onPress={() => router.push(href(`/strike/${b.id}`))}>{en.bookings.dispute}</Button>}
      </Row>
    ) : null;
  return (
    <View>
      <BookingCard booking={b} now={now} onOpen={() => router.push(href(`/booking/${b.id}`))} />
      {tail && <View style={{ paddingLeft: CARD_INSET, paddingRight: space[5], paddingBottom: space[4], marginTop: -space[1] }}>{tail}</View>}
    </View>
  );
}
