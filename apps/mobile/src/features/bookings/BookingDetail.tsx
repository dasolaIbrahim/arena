// P14 Booking detail: the full ticket, where the booking has got to, the few things you can do from here, the policy and
// the money. Every state (held, booked, check-in open, live, played, cancelled, no-show, disputed) reads from the one
// booking; cancelling sits last, quiet, on its own.
import { useEffect } from "react";
import { Linking, View } from "react-native";
import { useRouter } from "expo-router";
import { useQuery } from "@tanstack/react-query";
import { ticketState, type Booking } from "@arena/api";
import { en } from "@arena/copy";
import { arenaName, clock, day, naira, when } from "@arena/format";
import { CARD_LAST4, OWNER_CONTACT } from "@arena/mocks";
import { Banner, BookingTimeline, Button, IconButton, MatchdayTicket, PriceBreakdown, Row, T, c, radius, space, stack, type TimelineStep } from "@arena/ui-native";
import { api } from "@/lib/api";
import { keys, queryClient } from "@/lib/query";
import { Screen, TopBar } from "@/features/shared/Screen";
import { Async, Group, GroupRow, QuickAction, SectionLabel, TicketSkeleton, href, Settle, useRequireSession, useScenarioNow, useScenarioParam } from "./lib";
import { getBooking } from "./data";
import { shareText } from "@/features/shared/actions";

export function BookingDetailScreen({ id }: { id: string }) {
  useScenarioParam();
  const q = useQuery({ queryKey: keys.booking(id), queryFn: () => getBooking(id) });
  // The mock (and the backend) say when a booking changes under you: an owner cancelling, a payment landing.
  useEffect(() => api().realtime.subscribe("arenas", (e) => { if (e.type === "booking.changed" && e.bookingId === id) void queryClient.invalidateQueries({ queryKey: keys.booking(id) }); }), [id]);
  const share = (b: Booking) => void shareText(`${en.core.confirmed.share(arenaName(b.arena), `${when(b.start)} ${clock(b.start)}`)}${b.code}`);
  return (
    <Screen bottom="none">
      <TopBar onBack="router" right={q.data ? <IconButton icon="share" label={en.actions.share} tone="plain" onPress={() => share(q.data)} /> : undefined} />
      <View style={{ marginTop: space[3] }}>
        <Async q={q} skeleton={<TicketSkeleton />}>{(b) => <Detail b={b} />}</Async>
      </View>
    </Screen>
  );
}

function steps(b: Booking, st: ReturnType<typeof ticketState> | "held", now: number): TimelineStep[] {
  const start = Date.parse(b.start);
  const opens = Date.parse(b.checkIn.opensAt);
  const booked: TimelineStep = { key: "booked", title: en.bookingDetail.booked, meta: en.source[b.source], state: "done" };
  const pay: TimelineStep = b.paid
    ? { key: "pay", title: en.bookingDetail.paid(naira(b.price.total.amount)), state: "done" }
    : { key: "pay", title: en.bookingDetail.payAtVenue(naira(b.price.total.amount)), state: st === "completed" || st === "live" ? "done" : "next" };
  if (st === "held") return [booked, { key: "hold", title: en.bookingDetail.held, state: "current" }];
  if (st === "cancelled") {
    const refund = b.refund ? `${naira(b.refund.amount.amount)} · ${en.bookingDetail.refundStatus[b.refund.status]}` : undefined;
    return [booked, ...(b.paid ? [pay] : []), { key: "cancelled", title: en.bookingDetail.cancelled, meta: refund, state: "off" }];
  }
  if (st === "no_show") {
    const d = b.strike?.dispute;
    const dispute: TimelineStep[] = d ? [{ key: "dispute", title: en.bookingDetail.disputeOutcome[d.status], state: d.status === "open" ? "current" : "done" }] : [];
    return [booked, { key: "opens", title: en.bookingDetail.checkInOpens(clock(b.checkIn.opensAt)), state: "done" }, { key: "noshow", title: en.bookingDetail.noShow, meta: clock(b.checkIn.closesAt), state: "off" }, ...dispute];
  }
  const checkedIn = b.checkIn.checkedInAt;
  return [
    booked,
    pay,
    { key: "opens", title: en.bookingDetail.checkInOpens(clock(b.checkIn.opensAt)), meta: day(b.checkIn.opensAt), state: checkedIn || now >= opens ? (st === "checkin" ? "current" : "done") : "next" },
    ...(checkedIn ? [{ key: "in", title: en.bookingDetail.checkedIn(clock(checkedIn)), state: "done" } as TimelineStep] : []),
    { key: "kick", title: st === "live" ? en.bookingDetail.liveLine(b.arena.name, clock(b.end)) : en.bookingDetail.kickOff(clock(b.start)), state: st === "live" ? "current" : now >= start ? "done" : "next" },
    { key: "end", title: en.bookingDetail.ends(clock(b.end)), state: st === "completed" ? "done" : "next" },
  ];
}

function Detail({ b }: { b: Booking }) {
  const router = useRouter();
  const need = useRequireSession();
  const now = useScenarioNow(b);
  const st = b.status === "held" ? "held" : ticketState(b, now);
  const arena = useQuery({ queryKey: keys.arena(b.arena.id), queryFn: () => api().arenas.get(b.arena.id), staleTime: 5 * 60_000 });
  const directions = () => {
    const a = arena.data;
    const q = a ? `${a.location.lat},${a.location.lng}` : encodeURIComponent(`${arenaName(b.arena)} ${b.arena.area} Lagos`);
    void Linking.openURL(`https://maps.google.com/?q=${q}`);
  };
  const active = st === "upcoming" || st === "checkin" || st === "live";
  const canCancel = st === "upcoming" || st === "checkin";
  const name = arenaName(b.arena);
  return (
    <View style={{ gap: stack.section }}>
      <Settle i={0} style={{ gap: stack.group }}>
        {st === "held" && <Banner tone="pending" action={en.bookingDetail.resume} onAction={() => router.push(href(`/arena/${b.arena.id}/checkout`))}>{en.bookingDetail.held}</Banner>}
        {st === "cancelled" && b.refund && <Banner tone="info">{b.refund.reasonLine}</Banner>}
        <MatchdayTicket booking={b} state={st === "held" ? "upcoming" : st} now={now}
          onCheckIn={() => need(() => router.push(href(`/booking/${b.id}/check-in`)))}
          onDispute={() => router.push(href(`/strike/${b.id}`))} />
      </Settle>

      {active && (
        <Settle i={1}>
          <Row style={{ gap: space[2] }}>
            <QuickAction icon="location" label={en.actions.directions} onPress={directions} />
            <QuickAction icon="phone" label={en.core.arena.call} onPress={() => void Linking.openURL(`tel:${OWNER_CONTACT.phone}`)} />
            <QuickAction icon="chat" label={en.core.arena.whatsapp} onPress={() => void Linking.openURL(`https://wa.me/${OWNER_CONTACT.whatsapp}`)} />
            <QuickAction icon="share" label={en.actions.share} onPress={() => void shareText(`${en.core.confirmed.share(name, `${when(b.start)} ${clock(b.start)}`)}${b.code}`)} />
          </Row>
        </Settle>
      )}

      {st === "completed" && (
        <Settle i={1}>
          <Button variant="secondary" onPress={() => router.push(href(`/review/${b.id}`))}>{en.bookings.writeReview}</Button>
        </Settle>
      )}

      <Settle i={2} style={{ gap: stack.group }}>
        <BookingTimeline steps={steps(b, st, now)} label={name} />
        {st === "no_show" && b.strike && !b.strike.dispute && (
          <Button variant="secondary" onPress={() => router.push(href(`/strike/${b.id}`))}>{en.strikes.dispute}</Button>
        )}
      </Settle>

      {st === "cancelled" && b.refund && b.paid && (
        <Settle i={3} style={{ gap: stack.item }}>
          <SectionLabel>{en.bookingDetail.refundTo(CARD_LAST4)}</SectionLabel>
          <Group>
            <GroupRow label={naira(b.refund.amount.amount)} value={en.bookingDetail.refundStatus[b.refund.status]} />
          </Group>
        </Settle>
      )}

      <Settle i={4} style={{ gap: stack.item }}>
        <SectionLabel>{en.bookingDetail.policy}</SectionLabel>
        <View style={{ padding: space[5], borderRadius: radius.lg, backgroundColor: c.surface.base }}>
          <PriceBreakdown price={b.price} policy={b.policy} paymentMode={b.paymentMode} />
        </View>
      </Settle>

      {canCancel && (
        <Settle i={5} style={{ marginTop: stack.group }}>
          <Button variant="ghost" onPress={() => need(() => router.push(href(`/booking/${b.id}/cancel`)))}><T v="button" tone="error">{en.cancel.action}</T></Button>
        </Settle>
      )}
    </View>
  );
}
