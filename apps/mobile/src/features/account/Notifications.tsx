// P24 Notifications: Today, then Earlier. Each row says what happened and offers the one thing to do about it; swipe
// left to clear. Nothing left: "You're all caught up."
import { View } from "react-native";
import Animated, {  } from "react-native-reanimated";
import { useRouter } from "expo-router";
import { useQuery } from "@tanstack/react-query";
import type { Status } from "@arena/brand/native";
import { en } from "@arena/copy";
import { clock, day } from "@arena/format";
import type { IconName } from "@arena/icons";
import type { PlayerNotification, PlayerNotificationType } from "@arena/mocks";
import { Button, dur, EmptyState, fadeOut, IconButton, NotificationRow, settle, space, stack, SwipeRow } from "@arena/ui-native";
import { Screen, TopBar } from "@/features/shared/Screen";
import { Async, Group, Headline, RowsSkeleton, SectionLabel, Settle, href, useScenarioNow, useScenarioParam } from "@/features/bookings/lib";
import { listNotifications, useAccountLocal } from "./data";

const LOOK: Record<PlayerNotificationType, { status?: Status; icon?: IconName }> = {
  booked: { status: "booked" }, checkin_open: { icon: "scan" }, live: { status: "live" }, cancelled: { icon: "card" },
  strike: { icon: "alert" }, dispute: { icon: "clock" }, tournament: { icon: "tournaments" }, promo: { icon: "star" },
};
const ACTION_LABEL = { checkIn: en.ticket.checkIn, viewRefund: en.account.viewRefund, viewStrike: en.account.viewStrike, viewFixture: en.account.viewFixture, book: en.account.book } as const;
const lagosDayKey = (ms: number) => Math.floor((ms + 36e5) / 864e5);

export function NotificationsScreen() {
  useScenarioParam();
  const router = useRouter();
  const now = useScenarioNow();
  const cleared = useAccountLocal((s) => s.cleared);
  const clear = useAccountLocal((s) => s.clear);
  const q = useQuery({ queryKey: ["notifications"], queryFn: listNotifications });
  const today = lagosDayKey(now);
  const row = (n: PlayerNotification) => (
    <Animated.View key={n.id} exiting={fadeOut(dur.change)} layout={settle()}>
      <SwipeRow action={{ label: en.account.clear, icon: "trash", tone: "danger" }} onAction={() => clear(n.id)}>
        <View style={{ paddingHorizontal: space[5] }}>
          <NotificationRow status={LOOK[n.type].status} icon={LOOK[n.type].icon} title={n.title} body={n.body} unread={n.unread}
            time={lagosDayKey(Date.parse(n.at)) === today ? clock(n.at) : day(n.at)} onPress={n.action ? undefined : () => router.push(href(n.href))} />
          {n.action && (
            <View style={{ flexDirection: "row", paddingLeft: 24 + space[4], paddingBottom: space[4], marginTop: -space[2] }}>
              <Button variant={n.action === "checkIn" ? "go" : "secondary"} size="s" full={false} onPress={() => router.push(href(n.href))}>{ACTION_LABEL[n.action]}</Button>
            </View>
          )}
        </View>
      </SwipeRow>
    </Animated.View>
  );
  return (
    <Screen bottom="none">
      <TopBar onBack="router" right={<IconButton icon="settings" label={en.account.preferences} tone="plain" onPress={() => router.push(href("/profile"))} />} />
      <Headline>{en.account.notifications}</Headline>
      <Async q={q} skeleton={<RowsSkeleton rows={4} />}
        empty={(list) => list.some((n) => !cleared.includes(n.id)) ? null : <EmptyState art="court" title={en.emptyStates.caughtUp} />}>
        {(list) => {
          const live = list.filter((n) => !cleared.includes(n.id));
          const groups = [
            { key: "today", label: en.account.today, items: live.filter((n) => lagosDayKey(Date.parse(n.at)) === today) },
            { key: "earlier", label: en.account.earlier, items: live.filter((n) => lagosDayKey(Date.parse(n.at)) !== today) },
          ].filter((g) => g.items.length);
          return (
            <View style={{ gap: stack.block }}>
              {groups.map((g, i) => (
                <Settle key={g.key} i={i} style={{ gap: stack.item }}>
                  <SectionLabel>{g.label}</SectionLabel>
                  <Group inset={space[5] + 24 + space[4]}>{g.items.map(row)}</Group>
                </Settle>
              ))}
            </View>
          );
        }}
      </Async>
    </Screen>
  );
}
