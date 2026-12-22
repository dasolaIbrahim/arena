// M10 Alerts: the owner's notifications in Dugout styling. A no-show prompt carries Release / They're here right in
// the row; a tap on any booking alert opens the booking.
import { View } from "react-native";
import { useRouter } from "expo-router";
import type { Status } from "@arena/brand/native";
import { en } from "@arena/copy";
import { clock, day, naira, when } from "@arena/format";
import type { IconName } from "@arena/icons";
import type { MerchantNotification } from "@arena/mocks";
import { EmptyState, NotificationRow, Rows, Skeleton, buzz, space } from "@arena/ui-native";
import { DugoutHeader, DugoutScreen } from "./chrome";
import { bookingState, confirmArrival, markRead, releaseBooking, undoAction, useAlerts, useOwnerAction, useToday } from "./data";
import { useMerchantNow, useMerchantUi } from "./ui";

const ICON: Partial<Record<MerchantNotification["kind"], IconName>> = { no_show: "alert", link_paid: "check", tournament: "tournaments", review: "star", verification: "verified", admin: "info" };
const STATUS: Partial<Record<MerchantNotification["kind"], Status>> = { new_booking: "booked", cancellation: "closed" };

function words(n: MerchantNotification): { title: string; body?: string } {
  const a = en.merchant.alerts;
  switch (n.kind) {
    case "new_booking": return { title: a.new_booking.title(n.player ?? "", n.arenaName ?? ""), body: n.time ? a.new_booking.body(`${when(n.time)} · ${clock(n.time)}`) : undefined };
    case "cancellation": return { title: a.cancellation.title(n.player ?? ""), body: a.cancellation.body(n.arenaName ?? "", n.time ? `${day(n.time)} · ${clock(n.time)}` : "") };
    case "no_show": return { title: a.no_show.title(n.arenaName ?? ""), body: a.no_show.body(n.player ?? "", n.time ? clock(n.time) : "") };
    case "link_paid": return { title: a.link_paid.title(n.player ?? "", n.amount ? naira(n.amount.amount) : ""), body: a.link_paid.body(n.arenaName ?? "") };
    case "tournament": return { title: a.tournament.title, body: a.tournament.body(n.arenaName ?? "") };
    case "review": return { title: a.review.title(n.player ?? "", n.rating ?? 5), body: a.review.body(n.arenaName ?? "") };
    case "verification": return { title: a.verification.title, body: a.verification.body };
    case "admin": return { title: a.admin.title, body: a.admin.body };
  }
}

export function Alerts() {
  const router = useRouter();
  const now = useMerchantNow();
  const q = useAlerts();
  const today = useToday();
  const showToast = useMerchantUi((s) => s.showToast);
  const arrive = useOwnerAction(confirmArrival, (b) => { buzz("success"); showToast(en.merchant.today.arrived(b.player.name)); });
  const release = useOwnerAction(releaseBooking, (b, _id, undo) => { if (!undo) showToast(en.merchant.today.released(b.arena.name), { undo: undoAction(releaseBooking, b.id, true) }); });
  const header = <DugoutHeader pill title={en.merchant.alerts.title} />;
  const openBooking = async (n: MerchantNotification) => {
    await markRead(n.id);
    void q.refetch();
    if (n.bookingId) router.push(`/merchant-booking/${n.bookingId}`);
  };
  return (
    <DugoutScreen header={header}>
      {q.isPending ? (
        <View style={{ gap: space[6] }} aria-hidden>
          {[0, 1, 2, 3].map((i) => <View key={i} style={{ gap: space[2] }}><Skeleton width="70%" height={18} /><Skeleton width="45%" height={14} /></View>)}
        </View>
      ) : q.isError ? (
        <EmptyState title={en.errors[(q.error as { code?: keyof typeof en.errors } | null)?.code ?? "server_error"]} action={en.actions.retry} onAction={() => void q.refetch()} />
      ) : !q.data || q.data.length === 0 ? (
        <EmptyState art="court" title={en.emptyStates.caughtUp} />
      ) : (
        <Rows inset={40}>
          {q.data.map((n) => {
            const w = words(n);
            const booking = n.bookingId ? today.data?.bookings.find((b) => b.id === n.bookingId) : undefined;
            const stillLate = booking ? bookingState(booking, now) === "late" : false;
            const actions = n.kind === "no_show" && booking && stillLate
              ? [{ label: en.owner.release, onPress: () => release.mutate([booking.id, false]) }, { label: en.owner.theyreHere, variant: "go" as const, onPress: () => arrive.mutate([booking.id]) }]
              : undefined;
            return (
              <NotificationRow key={n.id} icon={ICON[n.kind]} status={STATUS[n.kind]} title={w.title} body={w.body} unread={!n.read} actions={actions}
                time={when(n.at, new Date(now)) === en.book.today ? clock(n.at) : day(n.at)} onPress={n.bookingId || !n.read ? () => void openBooking(n) : undefined} />
            );
          })}
        </Rows>
      )}
    </DugoutScreen>
  );
}
