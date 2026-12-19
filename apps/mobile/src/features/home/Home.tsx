// P05 Home (tile C, owner-approved 18 Dec): the lockup and the menu dots, one headline, your next game in one quiet row,
// then one arena per row at full width like a photo feed. Nearest first; only a status that changes the plan gets a pill.
import { useMemo } from "react";
import { FlatList, View } from "react-native";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useQuery } from "@tanstack/react-query";
import { Logo } from "@arena/brand/native";
import { ApiError, type Arena, type Booking } from "@arena/api";
import { en } from "@arena/copy";
import { clock, clockRange, day, when } from "@arena/format";
import { HERE } from "@arena/mocks";
import { ArenaCard, ArenaCardSkeleton, Banner, Chip, EmptyState, Icon, IconButton, Press, Row, Skeleton, T, c, gutter, radius, space, stack, useNow } from "@arena/ui-native";
import { api } from "@/lib/api";
import { useArenaFeed, useLiveArenas } from "@/lib/arenas";
import { keys } from "@/lib/query";
import { useApp } from "@/lib/store";
import { useScenarios } from "@/dev/ScenarioSheet";
import { FeedFooter } from "@/features/shared/FeedFooter";
import { useBottomPad, useHideTabBarOnScroll, Screen } from "@/features/shared/Screen";
import { tournamentsNear } from "./data";
import { useRefetchOnScenario } from "./refetch";

const QUERY = { near: HERE, sort: "distance" as const };
type Item = { kind: "arena"; arena: Arena } | { kind: "tournaments" };

/** One quiet row in a tone container: a caption, one strong line, a chevron. */
function QuietRow({ caption, line, onPress, label }: { caption?: string; line: string; onPress: () => void; label?: string }) {
  return (
    <Press onPress={onPress} accessibilityLabel={label ?? `${caption ? `${caption}, ` : ""}${line}`}
      style={{ flexDirection: "row", alignItems: "center", gap: space[3], padding: space[4], borderRadius: radius.md, backgroundColor: c.surface.base }}>
      <View style={{ flex: 1, gap: stack.pair }}>
        {caption && <T v="caption" tone="secondary">{caption}</T>}
        <T v="bodyStrong" numberOfLines={1} style={{ fontVariant: ["tabular-nums"] }}>{line}</T>
      </View>
      <Icon name="chevron" size={20} color={c.text.secondary} />
    </Press>
  );
}

function Header({ next, nextLoading, strikes, prepayUntil, offlineAt, items }: { next?: Booking; nextLoading: boolean; strikes: number; prepayUntil?: string; offlineAt?: string; items?: number }) {
  const router = useRouter();
  const location = useApp((s) => s.location);
  const area = useApp((s) => s.area);
  const t = useNow(60_000);
  return (
    <View style={{ gap: stack.group, paddingBottom: items ? stack.block : 0 }}>
      <Row style={{ justifyContent: "space-between", minHeight: 44 }}>
        <Logo size={28} />
        <IconButton icon="menu" label={en.home.menu} tone="plain" onPress={() => router.push("/menu")} />
      </Row>
      <View style={{ gap: stack.item }}>
        <T v="displayM" accessibilityRole="header">{en.home.title}</T>
        {location === "denied" && (
          <Row>
            <Chip icon="location" selected onPress={() => router.push("/location")}>{en.core.home.near(area)}</Chip>
          </Row>
        )}
      </View>
      {offlineAt && <Banner tone="offline">{en.offline.banner(offlineAt)}</Banner>}
      {prepayUntil ? <Banner tone="warning">{en.strikes.prepayUntil(day(prepayUntil))}</Banner>
        : strikes === 1 ? <Banner tone="warning">{`${en.strikes.count(1)}. ${en.strikes.rule}`}</Banner> : null}
      {nextLoading ? <Skeleton height={76} radius={radius.md} />
        : next ? <QuietRow caption={en.home.nextGame} line={`${when(next.start, new Date(t))} · ${clockRange(next.start, next.end)} · ${next.arena.name}`} onPress={() => router.push("/bookings")} />
        : <QuietRow line={en.core.home.bookNext} onPress={() => router.push("/explore")} />}
    </View>
  );
}

export function Home() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const padBottom = useBottomPad("tabs");
  const onScroll = useHideTabBarOnScroll();
  const session = useApp((s) => s.session);
  const sc = useScenarios();
  useRefetchOnScenario();

  const feed = useArenaFeed(QUERY);
  const upcoming = useQuery({ queryKey: keys.bookings("upcoming"), queryFn: () => api().bookings.list("upcoming"), enabled: !!session });
  const me = useQuery({ queryKey: keys.me, queryFn: () => api().auth.me(), enabled: !!session });

  useLiveArenas();

  const items = useMemo<Item[] | undefined>(() => {
    const list = feed.items;
    if (!list) return undefined;
    const out: Item[] = list.map((arena) => ({ kind: "arena", arena }));
    if (out.length > 3 && tournamentsNear().length) out.splice(3, 0, { kind: "tournaments" });
    return out;
  }, [feed.items]);

  const code = feed.error instanceof ApiError ? feed.error.code : feed.error ? "server_error" : undefined;
  const offline = (sc.has("offline") || code === "offline") && !!feed.data;
  const strikes = sc.has("strike_1") ? 1 : me.data?.standing.strikesIn30Days ?? 0;
  const prepayUntil = me.data?.standing.prepayRequiredUntil ?? (sc.has("prepay_required") ? new Date(Date.now() + 60 * 864e5).toISOString() : undefined);
  const next = upcoming.data?.find((b) => b.status === "confirmed" || b.status === "live");
  const tournament = tournamentsNear()[0];

  const header = (
    <Header next={next} nextLoading={!!session && upcoming.isPending} strikes={strikes} prepayUntil={prepayUntil}
      offlineAt={offline ? clock(new Date(feed.dataUpdatedAt || Date.now()).toISOString()) : undefined} items={items?.length} />
  );

  // One plain list: each card sits where it belongs from the start (no staggered entrance), and the next page loads
  // as you near the end (owner, 19 Dec 2026).
  const render = ({ item }: { item: Item }) => item.kind === "arena"
    ? <ArenaCard arena={item.arena} onOpen={() => router.push(`/arena/${item.arena.id}`)} />
    : tournament ? <QuietRow caption={en.core.home.tournaments} line={`${tournament.name} · ${tournament.dates}`} onPress={() => router.push("/explore")} /> : null;

  const empty = feed.isPending ? (
    <View style={{ gap: stack.block }} aria-busy>
      <ArenaCardSkeleton />
      <ArenaCardSkeleton />
    </View>
  ) : code && !feed.data ? (
    <EmptyState title={en.errors[code]} action={en.actions.retry} onAction={() => void feed.refetch()} />
  ) : (
    <EmptyState title={en.core.home.emptyTitle} body={en.core.home.emptyBody} action={en.actions.retry} onAction={() => void feed.refetch()} />
  );

  return (
    <Screen scroll={false} gutters={false} top={false} style={{ paddingBottom: 0 }}>
      <FlatList
        style={{ flex: 1 }}
        data={items ?? []}
        keyExtractor={(it) => (it.kind === "arena" ? it.arena.id : "tournaments")}
        renderItem={render}
        ItemSeparatorComponent={() => <View style={{ height: stack.group }} />}
        ListHeaderComponent={header}
        ListEmptyComponent={empty}
        ListFooterComponent={<FeedFooter feed={feed} />}
        onEndReached={feed.more}
        onEndReachedThreshold={1.5}
        contentContainerStyle={{ paddingTop: insets.top + space[3], paddingBottom: padBottom, paddingHorizontal: gutter }}
        onScroll={onScroll}
        scrollEventThrottle={32}
        showsVerticalScrollIndicator={false}
      />
    </Screen>
  );
}
