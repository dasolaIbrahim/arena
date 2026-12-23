// P05 Home. Tile C (owner-approved 18 Dec) with the owner's additions of 19 Dec ("add these to the homepage" and
// "there should be a module for tournaments"): a greeting with the bell and the menu, your next game as the one photo,
// two tiles (free now, your strikes), four sports to narrow the feed, then one arena per row at full width, endless,
// with the tournaments module after the third arena.
import { useMemo, useState } from "react";
import { FlatList, View } from "react-native";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useQuery } from "@tanstack/react-query";
import { ApiError, type Arena, type Sport } from "@arena/api";
import { en } from "@arena/copy";
import { arenaName, clock, day, dayMonth, naira, when } from "@arena/format";
import { SPORT_ICON } from "@arena/icons";
import { HERE, PLAYER_SPORTS, PLAYER_STATS, showcase } from "@arena/mocks";
import { Settle } from "@/features/bookings/lib";
import { Banner, BottomSheet, Button, Chip, EmptyState, Icon, Press, Rise, Row, Skeleton, T, c, gutter, radius, space, stack, useNow } from "@arena/ui-native";
import { api } from "@/lib/api";
import { useArenaFeed, useLiveArenas } from "@/lib/arenas";
import { keys } from "@/lib/query";
import { useApp } from "@/lib/store";
import { useScenarios } from "@/dev/ScenarioSheet";
import { href } from "@/features/auth/session";
import { listMonths, listNotifications, useAccountLocal } from "@/features/account/data";
import { arenaOf, listTournaments, spotsLabel } from "@/features/tournaments/data";
import { useBottomPad, useHideTabBarOnScroll, Screen } from "@/features/shared/Screen";
import { CountTile, GlanceWidget, ShowLess, Greeting, NextGameCard, PhotoPill, SportRow, StrikesTile, type HomeTournament } from "./parts";
import { FeatureArenaCard, Shelf, ShelfSkeleton, ShelfTitle, SquareArenaCard, SquareSkeleton, TallArenaCard, TallCard, posterWidth, squareWidth, tallWidth, useShelfWidth } from "./gallery";
import { MonthCard } from "./months";
import { madeForYou } from "./posters";
import { useRefetchOnScenario } from "./refetch";
import { SponsoredSlot, isSponsored, itemKey, sponsoredArena, sponsoredBoard, sponsoredFor, withSponsored } from "@/features/sponsored/Sponsored";
import { SponsoredBoard, SponsoredBoardSkeleton, type BoardItem } from "@/features/sponsored/SponsoredBoard";
import { HomeNudge } from "@/features/game/parts";

const NEAR_KM = 5;
const DAY = 864e5;
type Section = "live" | "made" | "board" | "near" | "months" | "nudge" | "feature" | "tournaments";

/** One quiet row in a tone container: one strong line and a chevron (no next game yet, or not signed in). */
function QuietRow({ line, onPress }: { line: string; onPress: () => void }) {
  return (
    <Press onPress={onPress} accessibilityLabel={line}
      style={{ flexDirection: "row", alignItems: "center", gap: space[3], padding: space[5], borderRadius: radius.lg, backgroundColor: c.surface.base }}>
      <T v="bodyStrong" numberOfLines={1} style={{ flex: 1 }}>{line}</T>
      <Icon name="chevron" size={20} color={c.text.secondary} />
    </Press>
  );
}

/** A module-level separator: an inline one is a new component on every render. */
const SectionGap = () => <View style={{ height: stack.block }} />;

export function Home() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const padBottom = useBottomPad("tabs");
  const onScroll = useHideTabBarOnScroll();
  const session = useApp((s) => s.session);
  const location = useApp((s) => s.location);
  const area = useApp((s) => s.area);
  const sc = useScenarios();
  const now = useNow(60_000);
  const [sport, setSport] = useState<Sport | undefined>();
  const [strikesOpen, setStrikesOpen] = useState(false);
  const [shelfW, onShelfWidth] = useShelfWidth();
  const open = useApp((s) => s.homeOpen);
  const setOpen = useApp((s) => s.setHomeOpen);
  useRefetchOnScenario();

  const query = useMemo(() => ({ near: HERE, sort: "distance" as const, sport }), [sport]);
  const feed = useArenaFeed(query);
  // Every arena near you in one go, for the "free now" count (the same call the map makes).
  const nearby = useQuery({ queryKey: keys.arenas({ near: HERE, sort: "distance", limit: 50 }), queryFn: () => api().arenas.search({ near: HERE, sort: "distance", limit: 50 }) });
  const upcoming = useQuery({ queryKey: keys.bookings("upcoming"), queryFn: () => api().bookings.list("upcoming"), enabled: !!session });
  const me = useQuery({ queryKey: keys.me, queryFn: () => api().auth.me(), enabled: !!session });
  const notes = useQuery({ queryKey: ["notifications"], queryFn: listNotifications, enabled: !!session });
  const cleared = useAccountLocal((s) => s.cleared);
  const tours = useQuery({ queryKey: ["tournaments"], queryFn: listTournaments });
  const months = useQuery({ queryKey: ["months"], queryFn: listMonths, enabled: !!session });

  useLiveArenas();

  const tournaments = useMemo<HomeTournament[]>(() => (tours.data ?? [])
    .filter((t) => (t.status === "open" || t.status === "few" || t.status === "ongoing") && (!sport || t.sport === sport))
    .sort((a, b) => Number(b.status === "ongoing") - Number(a.status === "ongoing") || a.start.localeCompare(b.start))
    .slice(0, 4)
    .map((t) => {
      const a = arenaOf(t);
      return { t, arena: a ? arenaName(a) : "", photo: a?.photo, spots: spotsLabel(t) };
    }), [tours.data, sport]);

  // The gallery's own picks from every arena near you (the sport, if one is picked, narrows them too).
  const near = useMemo(() => (nearby.data?.items ?? []).filter((a) => !sport || a.sport === sport), [nearby.data, sport]);
  // One paid card in the "Near you" shelf, second, never first (team meeting, 20 Dec 2026; docs/screens/sponsored.md).
  const nearPaid = useMemo(() => sponsoredFor("home.near", (l) => !sport || l.sport === sport), [sport]);
  const nearShelf = useMemo(() => withSponsored(feed.items ?? [], nearPaid, 1), [feed.items, nearPaid]);
  // The Sponsored board, after Made for you (owner, 23 Dec 2026): paid arenas that fit the sport you picked, never the one
  // that is the paid card in Near you. With none, the section is not there.
  const boardPlan = useMemo(() => sponsoredBoard((l) => !sport || l.sport === sport, nearPaid), [sport, nearPaid]);
  const board = useMemo<BoardItem[]>(() => boardPlan.flatMap((listing) => {
    // The arena as the feed knows it (live status, distance), else the fixture's own.
    const to = listing.target;
    const a = (to.kind === "arena" ? near.find((x) => x.id === to.arenaId) : undefined) ?? sponsoredArena(listing);
    return a?.photo ? [{ listing, arena: a }] : [];
  }), [boardPlan, near]);
  const live = useMemo(() => near.filter((a) => a.status === "live").slice(0, 10), [near]);
  const feature = useMemo(() => [...near].filter((a) => a.photo && a.status !== "closed")
    .sort((a, b) => b.rating.avg - a.rating.avg || b.rating.count - a.rating.count)[0], [near]);
  // Your sports: the one you picked, else the ones on your profile, else (a guest) every sport near you.
  const sports = useMemo(() => (sport ? [sport] : session ? PLAYER_SPORTS : [...new Set(near.map((a) => a.sport))]), [sport, session, near]);
  // A court free later today in your sport, for the "free at 6" card: another of your sports than tonight's game, when
  // there is one.
  const games = useMemo(() => (upcoming.data ?? []).filter((b) => b.status === "confirmed" || b.status === "live"), [upcoming.data]);
  const nextGame = games[0];
  const freePick = useMemo(() => {
    const open = near.filter((a) => a.status === "available" && sports.includes(a.sport));
    return open.find((a) => a.sport !== nextGame?.arena.sport) ?? open[0];
  }, [near, sports, nextGame]);
  const freeSlots = useQuery({ queryKey: keys.availability(freePick?.id ?? "", showcase.TODAY, 60), queryFn: () => api().arenas.availability(freePick!.id, showcase.TODAY, 60), enabled: !!freePick });

  const liveNear = nearby.data?.items.filter((a) => a.status === "live" && (a.distanceKm ?? Infinity) <= NEAR_KM).length;
  const freeSlot = freeSlots.data?.find((x) => x.state === "free" && Date.parse(x.start) > now);
  // The branded cards (owner, 19 Dec 2026: "use the ones i just attached"), made from your game, sports and area.
  const made = useMemo(() => madeForYou({
    now, games: games.slice(0, 2), near, sports, tournaments, liveNow: liveNear,
    free: freePick && freeSlot ? { arena: freePick, slot: freeSlot } : undefined,
    favouriteId: session ? PLAYER_STATS.favouriteArenaId : undefined,
    go: {
      booking: (id) => router.push(href(`/booking/${id}`)),
      arena: (a) => router.push(`/arena/${a.id}`),
      tournament: (id) => router.push(href(`/tournaments/${id}`)),
      live: () => router.push("/live"),
    },
  }), [now, games, near, sports, tournaments, liveNear, freePick, freeSlot, session, router]);

  const sections = useMemo<Section[] | undefined>(() => {
    if (!feed.items) return undefined;
    if (!feed.items.length) return [];
    const out: Section[] = [];
    // Live now first (owner, 08:58: "live now section should come before made for you"); the two poster shelves never
    // touch (owner: "both sections should not come after each other").
    if (live.length) out.push("live");
    if (made.length) out.push("made");
    // Pending: the section holds its place with a skeleton; loaded with no arena to show, it is not there.
    if (boardPlan.length && (nearby.isPending || board.length)) out.push("board");
    out.push("near");
    if (session && months.data?.length) out.push("months");
    // One small card toward the next badge, after your months (owner, 22 Dec 2026: gamification; at most one card here).
    if (session) out.push("nudge");
    if (feature) out.push("feature");
    if (tournaments.length) out.push("tournaments");
    return out;
  }, [feed.items, made.length, live.length, boardPlan.length, board.length, nearby.isPending, session, months.data?.length, feature, tournaments.length]);

  const code = feed.error instanceof ApiError ? feed.error.code : feed.error ? "server_error" : undefined;
  const offline = (sc.has("offline") || code === "offline") && !!feed.data;
  const standing = me.data?.standing;
  const strikes = sc.has("prepay_required") ? 2 : sc.has("strike_1") ? 1 : standing?.strikesIn30Days ?? 0;
  const clearsOn = standing?.strikesClearOn ?? (strikes ? new Date(now + 23 * DAY).toISOString() : undefined);
  const prepayUntil = standing?.prepayRequiredUntil ?? (sc.has("prepay_required") ? new Date(now + 60 * DAY).toISOString() : undefined);
  const next = nextGame;
  const within = (status: Arena["status"]) => nearby.data?.items.filter((a) => a.status === status && (a.distanceKm ?? Infinity) <= NEAR_KM).length;
  const freeNow = within("available");
  const liveNow = within("live");
  const unread = (notes.data ?? []).filter((n) => n.unread && !cleared.includes(n.id)).length;
  // The saved session still knows who you are when /me can't be reached (offline).
  const user = me.data ?? session?.user;

  const header = (
    <Settle onLayout={onShelfWidth} style={{ gap: stack.block, paddingBottom: sections?.length ? stack.block : 0 }}>
      <View style={{ gap: stack.group }}>
        <Greeting name={session ? user?.name : undefined} avatarUrl={user?.avatarUrl} hour={new Date(now).getHours()} unread={unread}
          onProfile={() => (session ? router.push(href("/profile")) : router.push({ pathname: "/sign-up", params: { returnTo: "/home" } }))}
          onBell={() => router.push(href("/notifications"))} onMenu={() => router.push("/menu")} />
        {offline && <Banner tone="offline">{en.offline.banner(clock(new Date(feed.dataUpdatedAt || now).toISOString()))}</Banner>}
        {/* The accordion (owner, 19 Dec 2026): folded, one widget; open, the photo, the tiles and the sports. */}
        {open ? (
          <Rise key="open" from={space[3]} style={{ gap: stack.group }}>
            <ShowLess onPress={() => setOpen(false)} />
            {session && upcoming.isPending ? <Skeleton height={352} radius={radius.lg} />
              : next ? <NextGameCard booking={next} now={now} onOpen={() => router.push(href(`/booking/${next.id}`))} />
              : <QuietRow line={en.core.home.bookNext} onPress={() => router.push("/explore")} />}
            <Row style={{ gap: stack.item, alignItems: "stretch" }}>
              <CountTile dot={c.status.available.dot} label={en.home.freeNow} count={freeNow} caption={en.home.freeNowNear(NEAR_KM)}
                a11y={en.home.freeNowLabel(freeNow, NEAR_KM)} onPress={() => router.push("/explore")} />
              {session ? <StrikesTile n={strikes} clearsOn={clearsOn} prepayUntil={prepayUntil} onPress={() => setStrikesOpen(true)} />
                : <CountTile dot={c.status.live.dot} label={en.home.liveNow} count={liveNow} caption={en.home.freeNowNear(NEAR_KM)}
                    a11y={en.home.liveNowLabel(liveNow, NEAR_KM)} onPress={() => router.push("/live")} />}
            </Row>
            <SportRow value={sport} onChange={setSport} />
          </Rise>
        ) : (
          <Rise key="folded" from={space[2]}>
            {session && upcoming.isPending ? <Skeleton height={152} radius={radius.lg} />
              : <GlanceWidget next={next} now={now} km={NEAR_KM} freeNow={freeNow} fallback={near.find((a) => a.status === "available" && a.photo)} onOpen={() => setOpen(true)} />}
          </Rise>
        )}
      </View>
      {(location === "denied" || (!open && sport)) && (
        <Row style={{ gap: space[2], marginTop: -stack.group }}>
          {location === "denied" && <Chip icon="location" selected onPress={() => router.push("/location")}>{en.core.home.near(area)}</Chip>}
          {/* Folded, the sports are out of sight: the one you picked stays here, a tap clears it. */}
          {!open && sport && <Chip icon={SPORT_ICON[sport]} selected onPress={() => setSport(undefined)}>{en.sport[sport]}</Chip>}
        </Row>
      )}
    </Settle>
  );

  const openArena = (a: Arena) => router.push(`/arena/${a.id}`);
  // The gallery, as Apple Music lays out its Home (owner, 19 Dec 2026): shelves that swipe, the next card peeking.
  const render = ({ item, index }: { item: Section; index: number }) => {
    if (item === "made") return (
      <Settle i={index + 1} style={{ gap: stack.item }}>
        <ShelfTitle title={en.home.madeForYou} />
        <Shelf data={made} keyOf={(m) => m.key} itemWidth={posterWidth(shelfW)} render={(m) => m.node} />
      </Settle>
    );
    if (item === "board") return (
      <Settle i={index + 1}>
        {nearby.isPending
          ? <SponsoredBoardSkeleton title={en.home.sponsored} />
          : <SponsoredBoard key={board.map((b) => b.listing.id).join()} items={board} title={en.home.sponsored} onOpen={openArena} />}
      </Settle>
    );
    if (item === "live") return (
      <Settle i={index + 1} style={{ gap: stack.item }}>
        {/* A chevron only where the shelf has a place that shows more of it (QA 22 Dec 2026): Near you → Explore, Tournaments → the tab. */}
        <ShelfTitle title={en.home.liveNow} />
        <Shelf data={live} keyOf={(a) => a.id} itemWidth={tallWidth(shelfW)} render={(a) => <TallArenaCard arena={a} onOpen={() => openArena(a)} />} />
      </Settle>
    );
    if (item === "near") return (
      <Settle i={index + 1} style={{ gap: stack.item }}>
        <ShelfTitle title={en.core.home.near(area)} onMore={() => router.push("/explore")} />
        {/* Endless: the next page loads as you swipe toward the end (owner, 19 Dec 07:57). */}
        <Shelf data={nearShelf} keyOf={itemKey} itemWidth={squareWidth(shelfW)}
          render={(a) => (isSponsored(a) ? <SponsoredSlot listing={a.listing} shape="square" /> : <SquareArenaCard arena={a} onOpen={() => openArena(a)} />)}
          onEndReached={feed.more} footer={feed.isFetchingNextPage ? <View style={{ width: squareWidth(shelfW) }}><SquareSkeleton /></View> : null} />
      </Settle>
    );
    if (item === "months" && months.data) return (
      <Settle i={index + 1} style={{ gap: stack.item }}>
        <ShelfTitle title={en.home.months} />
        <Shelf data={months.data} keyOf={(m) => m.month} itemWidth={tallWidth(shelfW)} render={(m) => <MonthCard m={m} index={months.data.indexOf(m)} onPress={() => router.push("/bookings")} />} />
      </Settle>
    );
    if (item === "nudge") return <HomeNudge />;
    if (item === "feature" && feature) return (
      <Settle i={index + 1} style={{ gap: stack.item }}>
        <ShelfTitle title={en.home.topRated} />
        <FeatureArenaCard arena={feature} onOpen={() => openArena(feature)} />
      </Settle>
    );
    if (item === "tournaments") return (
      <Settle i={index + 1} style={{ gap: stack.item }}>
        <ShelfTitle title={en.home.tournaments} onMore={() => router.push(href("/tournaments"))} />
        <Shelf data={tournaments} keyOf={(x) => x.t.id} itemWidth={tallWidth(shelfW)} render={({ t, arena, photo, spots }) => {
          const ongoing = t.status === "ongoing";
          const pill = ongoing ? en.tournament.status.ongoing : spots;
          return (
            <TallCard photo={photo} top={<PhotoPill icon={ongoing ? undefined : "team"} dot={ongoing ? c.status.live.dot : undefined}>{pill}</PhotoPill>}
              kicker={when(t.start, new Date(now))} title={t.name} detail={`${naira(t.feeKobo)} · ${arena}`}
              label={en.home.tournamentCard(t.name, pill)} onPress={() => router.push(href(`/tournaments/${t.id}`))} />
          );
        }} />
      </Settle>
    );
    return null;
  };

  const empty = feed.isPending ? (
    <View style={{ gap: stack.block }} aria-busy>
      {shelfW > 0 && <ShelfSkeleton width={shelfW} tall />}
      {shelfW > 0 && <ShelfSkeleton width={shelfW} />}
    </View>
  ) : code && !feed.data ? (
    <EmptyState title={en.errors[code]} action={en.actions.retry} onAction={() => void feed.refetch()} />
  ) : (
    <EmptyState title={en.core.home.emptyTitle} body={en.core.home.emptyBody} action={en.actions.retry} onAction={() => void feed.refetch()} />
  );

  const strikeLine = prepayUntil ? en.strikes.prepayUntil(day(prepayUntil)) : strikes && clearsOn ? en.home.strikesClear(dayMonth(clearsOn)) : en.home.strikesNone;

  return (
    <Screen scroll={false} gutters={false} top={false} style={{ paddingBottom: 0 }}>
      <FlatList
        style={{ flex: 1 }}
        data={shelfW > 0 ? sections ?? [] : []}
        keyExtractor={(it) => it}
        renderItem={render}
        ItemSeparatorComponent={SectionGap}
        ListHeaderComponent={header}
        ListEmptyComponent={empty}
        contentContainerStyle={{ paddingTop: insets.top + space[3], paddingBottom: padBottom, paddingHorizontal: gutter }}
        onScroll={onScroll}
        scrollEventThrottle={32}
        showsVerticalScrollIndicator={false}
      />
      <BottomSheet open={strikesOpen} onClose={() => setStrikesOpen(false)} title={en.home.strikesTitle}
        footer={<Button onPress={() => setStrikesOpen(false)}>{en.home.gotIt}</Button>}>
        <View style={{ gap: stack.item }}>
          <T v="bodyStrong">{en.home.strikes(strikes)}</T>
          <T v="body" tone="secondary">{strikeLine}</T>
          <T v="body" tone="secondary">{en.strikes.rule}</T>
        </View>
      </BottomSheet>
    </Screen>
  );
}
