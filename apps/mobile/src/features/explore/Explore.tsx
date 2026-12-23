// P06 map · P07 list · P08 filters. One screen, two views of the same search: the Night map with pins where the arenas
// are, or the feed of cards. Glass only on what floats: the search field, the filter button, the peek card, the controls.
import { useContext, useEffect, useMemo, useRef, useState } from "react";
import { BackHandler, Platform, ScrollView, TextInput, View, useWindowDimensions } from "react-native";
import { FlashList } from "@shopify/flash-list";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Animated, {  } from "react-native-reanimated";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { ApiError, type Arena, type Sport } from "@arena/api";
import { StatusSymbol } from "@arena/brand/native";
import { en } from "@arena/copy";
import { SPORT_ICON } from "@arena/icons";
import { clock } from "@arena/format";
import { HERE, showcase } from "@arena/mocks";
import { Settle } from "@/features/bookings/lib";
import { ArenaCard, ArenaCardSkeleton, Banner, buzz, c, Chip, dur, EmptyState, fadeIn, fadeOut, Glass, gutter, Icon, IconButton, layout, MapClusterCard, MapPeekCard, PhoneFrame, Press, radius, Row, space, stack, T, Toast, type, useNow } from "@arena/ui-native";
import { api } from "@/lib/api";
import { useArenaFeed, useLiveArenas } from "@/lib/arenas";
import { keys } from "@/lib/query";
import { useScenarios } from "@/dev/ScenarioSheet";
import { FeedFooter } from "@/features/shared/FeedFooter";
import { Screen, useBottomPad, useHideTabBarOnScroll } from "@/features/shared/Screen";
import { EMPTY, SPORTS, activeCount, apply, toggleIn, type Filters } from "./filters";
import { FiltersSheet } from "./FiltersSheet";
import { NightMap, useMarkers, type MapHandle, type Marker } from "./NightMap";
import { useRefetchOnScenario } from "@/features/home/refetch";
import { SponsoredSlot, isSponsored, itemKey, sponsoredArena, sponsoredFor, withSponsored } from "@/features/sponsored/Sponsored";

type View2 = "map" | "list";
type Sort = "distance" | "now" | "price" | "rating";
const SORTS: readonly Sort[] = ["distance", "now", "price", "rating"];
const CHROME_H = 48 + space[3] + 44;

function useDebounced(v: string, ms: number) {
  const [d, setD] = useState(v);
  useEffect(() => { const t = setTimeout(() => setD(v), ms); return () => clearTimeout(t); }, [v, ms]);
  return d;
}

/** Search field, filter button and the sport chips. On the map it floats; in the list it heads the feed. */
function TopChrome({ text, onText, count, onFilters, filters, onFilterChange }: { text: string; onText: (t: string) => void; count: number; onFilters: () => void; filters: Filters; onFilterChange: (f: Filters) => void }) {
  return (
    <View style={{ gap: space[3] }}>
      <Row style={{ gap: space[3], paddingHorizontal: gutter }}>
        <Glass variant="control" style={{ flex: 1, height: 48, flexDirection: "row", alignItems: "center", gap: space[3], paddingHorizontal: space[4] }}>
          <Icon name="search" size={20} color={c.text.secondary} />
          <TextInput value={text} onChangeText={onText} placeholder={en.core.explore.search} placeholderTextColor={c.text.tertiary} returnKeyType="search" accessibilityLabel={en.core.explore.search}
            selectionColor={c.line.focus} maxFontSizeMultiplier={1.3} style={[type.body, { flex: 1, color: c.text.primary, paddingVertical: 0, height: "100%" }]} />
        </Glass>
        <Glass variant="control">
          <IconButton icon="filter" label={en.core.explore.filters} tone="plain" selected={count > 0} onPress={onFilters} />
          {count > 0 && (
            <View pointerEvents="none" style={{ position: "absolute", top: space[1], right: space[1], minWidth: 20, height: 20, paddingHorizontal: space[1], borderRadius: radius.pill, backgroundColor: c.text.primary, alignItems: "center", justifyContent: "center" }}>
              <T v="caption" tone="inverse">{count}</T>
            </View>
          )}
        </Glass>
      </Row>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: gutter, gap: space[2] }}>
        <Chip selected={filters.sports.length === 0} onPress={() => onFilterChange({ ...filters, sports: [] })}>{en.core.explore.all}</Chip>
        {SPORTS.map((s: Sport) => (
          <Chip key={s} icon={SPORT_ICON[s]} selected={filters.sports.includes(s)} onPress={() => onFilterChange({ ...filters, sports: toggleIn(filters.sports, s) })}>{en.sport[s]}</Chip>
        ))}
      </ScrollView>
    </View>
  );
}

/**
 * Tap a pin: one arena rises on glass with its next free hour. Tap a cluster: the venue's arenas, as rows. Either card has
 * a grabber (swipe down), a close button, and goes when `open` turns false (map tap, Escape, Android back); `onExited`
 * says it has finished leaving.
 */
function Peek({ marker, open, onOpen, onBook, onClose, onExited }: { marker: Marker; open: boolean; onOpen: (a: Arena) => void; onBook: (a: Arena) => void; onClose: () => void; onExited: () => void }) {
  const one = marker.arenas.length === 1 ? marker.arenas[0] : undefined;
  const avail = useQuery({ queryKey: keys.availability(one?.id ?? "", showcase.TODAY, 60), queryFn: () => api().arenas.availability(one!.id, showcase.TODAY, 60), enabled: !!one && one.status !== "closed" });
  const next = avail.data?.find((s) => s.state === "free");
  return one ? (
    <MapPeekCard arena={one} nextFree={next ? clock(next.start) : undefined} open={open} onClose={onClose} onExited={onExited} onOpen={() => onOpen(one)} onBook={() => onBook(one)} />
  ) : (
    <MapClusterCard arenas={marker.arenas} venue={marker.venue} open={open} onClose={onClose} onExited={onExited} onOpen={onOpen} />
  );
}

/** A module-level separator: an inline one is a new component on every render. */
const RowGap = () => <View style={{ height: stack.group }} />;

export function Explore() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  // Pins are placed from the map's own box: on a wide browser the app sits in the 390 phone frame, not the window (QA 22 Dec 2026).
  const win = useWindowDimensions();
  const frame = useContext(PhoneFrame);
  const [box, setBox] = useState<{ w: number; h: number } | null>(null);
  const width = box?.w ?? frame?.width ?? win.width;
  const height = box?.h ?? frame?.height ?? win.height;
  const padBottom = useBottomPad("tabs");
  const onScroll = useHideTabBarOnScroll();
  const sc = useScenarios();
  useRefetchOnScenario();

  const [view, setView] = useState<View2>("map");
  const [text, setText] = useState("");
  const q = useDebounced(text.trim(), 250);
  const [filters, setFilters] = useState<Filters>(EMPTY);
  const [sheet, setSheet] = useState(false);
  const [sort, setSort] = useState<Sort>("distance");
  const [picked, setSelected] = useState<string | undefined>();
  const [saved, setSaved] = useState<Set<string>>(new Set());
  const [toast, setToast] = useState<string | undefined>();

  const query = { near: HERE, sort, text: q || undefined, sport: filters.sports.length === 1 ? filters.sports[0] : undefined };
  // The map wants every pin at once; the list is endless and loads page by page as you scroll (owner, 19 Dec 2026).
  const pins = { ...query, limit: 50 };
  const search = useQuery({ queryKey: keys.arenas(pins), queryFn: () => api().arenas.search(pins), placeholderData: keepPreviousData });
  const feed = useArenaFeed(query, view === "list");
  useLiveArenas();

  const all = search.data?.items;
  const items = useMemo(() => (all ? apply(all, filters) : undefined), [all, filters]);
  const listed = useMemo(() => (feed.items ? apply(feed.items, filters) : undefined), [feed.items, filters]);
  // One paid card in the list, third, only when it fits the filters and there's no search (docs/screens/sponsored.md).
  const rows = useMemo(() => withSponsored(listed ?? [], q ? undefined : sponsoredFor("explore.list", (l) => {
    const a = sponsoredArena(l);
    return !a || apply([a], filters).length > 0;
  }), 2), [listed, q, filters]);
  const feedCode = feed.error instanceof ApiError ? feed.error.code : feed.error ? "server_error" : undefined;
  const count = activeCount(filters);
  const code = search.error instanceof ApiError ? search.error.code : search.error ? "server_error" : undefined;
  const offline = (sc.has("offline") || code === "offline") && !!search.data;
  const now = useNow(60_000);
  const updatedAt = clock(new Date(search.dataUpdatedAt || now).toISOString());

  const top = insets.top + space[3] + CHROME_H;
  const bottom = padBottom + 56;
  // The zoom the map is at, in quarter-octave steps: clusters are merged by screen distance at it, so pinching in splits them.
  const [zoom, setZoom] = useState(1);
  const [away, setAway] = useState(false);
  const { markers, you, bounds } = useMarkers(items, HERE, width, height, top, bottom, zoom);
  const current = markers.find((m) => m.key === picked);
  // A pick whose marker is filtered away reads as no pick.
  const selected = current ? picked : undefined;
  // The card stays up while it leaves (its exit is its own); `shown` is what it is about, `current` what is picked now.
  const [shown, setShown] = useState<Marker | undefined>();
  useEffect(() => { if (current) setShown(current); }, [current]);
  const mapRef = useRef<MapHandle>(null);
  /** Put the card away. From the card's own controls, Escape and Back the focus goes back to the pin that opened it. */
  const closePeek = (refocus: boolean) => {
    if (selected && refocus) mapRef.current?.focusPin(selected);
    setSelected(undefined);
  };
  const peekOpen = selected !== undefined;
  // Escape on the web and the Back button on Android put the card away before they do anything else.
  useEffect(() => {
    if (!peekOpen || view !== "map") return;
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") closePeek(true); };
    if (Platform.OS === "web") document.addEventListener("keydown", key);
    const back = Platform.OS === "web" ? undefined : BackHandler.addEventListener("hardwareBackPress", () => { closePeek(true); return true; });
    return () => { if (Platform.OS === "web") document.removeEventListener("keydown", key); back?.remove(); };
    // closePeek reads the current pick; the effect re-binds whenever it changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [peekOpen, view, selected]);

  const open = (a: Arena) => router.push(`/arena/${a.id}`);
  const book = (a: Arena) => router.push(`/arena/${a.id}/times`);
  const save = (a: Arena) => {
    setSaved((s) => { const n = new Set(s); if (n.has(a.id)) n.delete(a.id); else n.add(a.id); return n; });
    if (!saved.has(a.id)) setToast(en.arena.saved);
  };

  const chrome = <TopChrome text={text} onText={setText} count={count} onFilters={() => setSheet(true)} filters={filters} onFilterChange={setFilters} />;

  const listEmpty = feed.isPending ? (
    <View style={{ gap: stack.group, paddingHorizontal: gutter }}><ArenaCardSkeleton /><ArenaCardSkeleton /></View>
  ) : feedCode && !feed.data ? (
    <EmptyState title={en.errors[feedCode]} action={en.actions.retry} onAction={() => void feed.refetch()} />
  ) : (
    <EmptyState title={q ? en.empty.search(q) : en.core.explore.noMatch} action={count ? en.core.explore.clearFilters : undefined} onAction={() => setFilters(EMPTY)} />
  );

  return (
    <Screen scroll={false} gutters={false} top={false} style={{ paddingBottom: 0 }}>
      {view === "map" ? (
        <>
          <NightMap ref={mapRef} onSize={(w, h) => setBox((b) => (b && b.w === w && b.h === h ? b : { w, h }))} markers={markers} you={you} bounds={bounds} onZoom={setZoom} onAway={setAway} selected={selected} liveOnly={!!filters.liveNow} loading={search.isPending}
            onSelect={(m) => { buzz("light"); if (m.key === selected) closePeek(false); else setSelected(m.key); }} onClear={() => closePeek(false)} />
          <View pointerEvents="box-none" style={{ position: "absolute", left: 0, right: 0, top: insets.top + space[3] }}>{chrome}</View>
          {!search.isPending && (items?.length === 0 || (code && !search.data)) && (
            <View pointerEvents="box-none" style={{ position: "absolute", left: 0, right: 0, top: top + space[12], alignItems: "center" }}>
              <Glass variant="card" style={{ padding: space[5], gap: space[4], alignItems: "center", marginHorizontal: gutter }}>
                <T v="bodyStrong" style={{ textAlign: "center" }}>{code && !search.data ? en.errors[code] : q ? en.empty.search(q) : en.core.explore.noMatch}</T>
                <Press onPress={() => (code && !search.data ? void search.refetch() : setFilters(EMPTY))} style={{ minHeight: 44, justifyContent: "center" }}>
                  <T v="label" tone="link">{code && !search.data ? en.actions.retry : en.core.explore.clearFilters}</T>
                </Press>
              </Glass>
            </View>
          )}
          <View pointerEvents="box-none" style={{ position: "absolute", left: 0, right: 0, bottom: layout.tabBarHeight + insets.bottom + space[3] + space[3], gap: space[3] }}>
            {/* box-none all the way down: only the controls and the card take taps; the empty map between them is the map (a tap there puts the card away). */}
            <Row pointerEvents="box-none" style={{ justifyContent: "space-between", alignItems: "flex-end", paddingHorizontal: space[3] }}>
              <View pointerEvents="box-none" style={{ gap: space[2], alignItems: "flex-start" }}>
                {offline && <Glass variant="control" style={{ height: 36, paddingHorizontal: space[3], justifyContent: "center" }}><T v="caption" tone="secondary">{en.core.explore.lastUpdated(updatedAt)}</T></Glass>}
                {/* Moved or zoomed away from the whole city: the way back. 44 pt, on glass like its neighbours. */}
                {away && (
                  <Animated.View entering={fadeIn(dur.change)} exiting={fadeOut(dur.feedback)}>
                    <Glass variant="control"><IconButton icon="location" label={en.core.explore.recentre} tone="plain" onPress={() => { buzz("light"); mapRef.current?.recentre(); }} /></Glass>
                  </Animated.View>
                )}
                <Glass variant="control">
                  <Press onPress={() => { buzz("light"); setFilters({ ...filters, liveNow: !filters.liveNow, availableNow: false }); }} accessibilityState={{ selected: !!filters.liveNow }}
                    style={{ height: 44, paddingHorizontal: space[4], borderRadius: radius.pill, flexDirection: "row", alignItems: "center", gap: space[2], backgroundColor: filters.liveNow ? c.surface.selected : "transparent" }}>
                    <StatusSymbol status="live" size={16} pulse={!!filters.liveNow} />
                    <T v="label">{en.core.explore.liveNow}</T>
                  </Press>
                </Glass>
              </View>
              <View accessibilityRole="radiogroup" accessibilityLabel={en.core.explore.view}>
                <Glass variant="control" style={{ flexDirection: "row", padding: space[0.5] }}>
                  <View style={{ borderRadius: radius.pill, backgroundColor: c.surface.selected }}><IconButton icon="map" label={en.core.explore.map} tone="plain" selected /></View>
                  <IconButton icon="list" label={en.core.explore.list} tone="plain" onPress={() => setView("list")} />
                </Glass>
              </View>
            </Row>
            {shown && <View pointerEvents="box-none" style={{ paddingHorizontal: space[3] }}><Peek key={shown.key} marker={shown} open={peekOpen && current?.key === shown.key} onOpen={open} onBook={book} onClose={() => closePeek(true)} onExited={() => setShown((m) => (m === shown ? undefined : m))} /></View>}
          </View>
        </>
      ) : (
        <>
          <FlashList
            style={{ flex: 1 }}
            data={rows}
            getItemType={(item) => (isSponsored(item) ? "sponsored" : "arena")}
            keyExtractor={itemKey}
            renderItem={({ item }) => (
              <View style={{ paddingHorizontal: gutter }}>
                {isSponsored(item) ? <SponsoredSlot listing={item.listing} shape="card" />
                  : <ArenaCard arena={item} saved={saved.has(item.id)} onSave={() => save(item)} onOpen={() => open(item)} />}
              </View>
            )}
            ItemSeparatorComponent={RowGap}
            ListFooterComponent={<FeedFooter feed={feed} inset={gutter} />}
            onEndReached={feed.more}
            onEndReachedThreshold={1.5}
            ListHeaderComponent={
              <Settle style={{ gap: stack.group, paddingBottom: stack.block }}>
                {chrome}
                {offline && <View style={{ paddingHorizontal: gutter }}><Banner tone="offline">{en.offline.banner(updatedAt)}</Banner></View>}
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: gutter, gap: space[2] }} accessibilityLabel={en.core.explore.sortLabel}>
                  {SORTS.map((s) => <Chip key={s} selected={sort === s} onPress={() => setSort(s)}>{en.core.explore.sort[s]}</Chip>)}
                </ScrollView>
              </Settle>
            }
            ListEmptyComponent={listEmpty}
            contentContainerStyle={{ paddingTop: insets.top + space[3], paddingBottom: padBottom }}
            onScroll={onScroll}
            scrollEventThrottle={32}
            showsVerticalScrollIndicator={false}
          />
          <View pointerEvents="box-none" style={{ position: "absolute", right: space[3], bottom: layout.tabBarHeight + insets.bottom + space[3] + space[3] }}>
            <View accessibilityRole="radiogroup" accessibilityLabel={en.core.explore.view}>
              <Glass variant="control" style={{ flexDirection: "row", padding: space[0.5] }}>
                <IconButton icon="map" label={en.core.explore.map} tone="plain" onPress={() => setView("map")} />
                <View style={{ borderRadius: radius.pill, backgroundColor: c.surface.selected }}><IconButton icon="list" label={en.core.explore.list} tone="plain" selected /></View>
              </Glass>
            </View>
          </View>
        </>
      )}
      {toast && (
        <Animated.View entering={fadeIn(dur.change)} style={{ position: "absolute", left: space[3], right: space[3], bottom: layout.tabBarHeight + insets.bottom + space[3] + space[3] + (view === "map" ? 56 : 0) }}>
          <Toast tone="success" onDismiss={() => setToast(undefined)}>{toast}</Toast>
        </Animated.View>
      )}
      <FiltersSheet open={sheet} onClose={() => setSheet(false)} value={filters} onChange={setFilters} count={items?.length ?? 0} />
    </Screen>
  );
}
