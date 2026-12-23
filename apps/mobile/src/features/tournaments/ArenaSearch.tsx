// Search for any arena, inside Create a tournament (owner, 23 Dec 2026, 01:36: "add a way to search for new arena if either
// they have never booked an arena or they dont want to use any of the arena on their list"). Three parts, all built from
// the app's own components:
//   ArenaRow         the one arena row (photo, name, area and price), in the booked list and in the results alike
//   FindArenaRow     "Find another arena": opens the search in a BottomSheet
//   ArenaSearch      the field and its results, on the step itself for a player who has never booked (ArenaFinder is the
//                    same thing without the data, which the design-system kit shows)
// Searching reuses the Explore query (`api().arenas.search`): arena name, venue and area, one sport, nearest first.
// Motion: the one easing, 150 / 250 / 400 ms, no bounce; rows fade in, leave and slide into place, and all of it stands
// still under reduced motion (ReduceMotion.System).
import { useEffect, useState } from "react";
import { ScrollView, View } from "react-native";
import { Image } from "expo-image";
import Animated, { FadeIn, FadeOut, LinearTransition, ReduceMotion } from "react-native-reanimated";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { ApiError, type Arena, type Sport } from "@arena/api";
import { en } from "@arena/copy";
import { arenaName, perHour } from "@arena/format";
import { SPORT_ICON } from "@arena/icons";
import { ARENAS, HERE, ME, PLAYER_SPORTS, is } from "@arena/mocks";
import { Banner, BottomSheet, ChoiceRow, Icon, IconButton, Input, Press, T, buzz, c, dur, ease, photoUri, radius, space, stack } from "@arena/ui-native";
import { api } from "@/lib/api";
import { keys } from "@/lib/query";
import { RowsSkeleton } from "@/features/bookings/lib";
import { net } from "./data";

const C = en.tournaments.create;
const F = C.find;

/** Arenas the player has booked for this sport, their own area first, four at most. TODO(api): GET /me/arenas?sport. The demo
 *  player has played the sports in PLAYER_SPORTS; a new player, or a sport they haven't played, has none (so the search leads). */
export const bookedFor = (sport: Sport): Promise<Arena[]> =>
  net(() => (is("new_user") || is("empty_everything") || !PLAYER_SPORTS.includes(sport)
    ? []
    : ARENAS.filter((a) => a.sport === sport).sort((x, y) => Number(y.area === ME.area) - Number(x.area === ME.area)).slice(0, 4)));

export function useDebounced(v: string, ms: number) {
  const [d, setD] = useState(v);
  useEffect(() => { const t = setTimeout(() => setD(v), ms); return () => clearTimeout(t); }, [v, ms]);
  return d;
}

const settle = LinearTransition.duration(dur.change).easing(ease).reduceMotion(ReduceMotion.System);
const fadeIn = FadeIn.duration(dur.enter).easing(ease).reduceMotion(ReduceMotion.System);
const fadeOut = FadeOut.duration(dur.feedback).easing(ease).reduceMotion(ReduceMotion.System);

/** A row that fades in, fades out and lets its neighbours slide into the gap. */
export function Settled({ children }: { children: React.ReactNode }) {
  return <Animated.View entering={fadeIn} exiting={fadeOut} layout={settle}>{children}</Animated.View>;
}

const thumb = (a: Arena) => a.photo ? (
  <Image source={photoUri(a.photo.url)} accessibilityLabel={a.photo.alt} placeholder={a.photo.thumbhash ? { thumbhash: a.photo.thumbhash } : undefined} style={{ width: 48, height: 48, borderRadius: radius.xs }} contentFit="cover" />
) : (
  <View style={{ width: 48, height: 48, borderRadius: radius.xs, backgroundColor: c.surface.raised, alignItems: "center", justifyContent: "center" }}>
    <Icon name={SPORT_ICON[a.sport]} size={24} color={c.text.secondary} />
  </View>
);

/** One arena, the same row everywhere: the booked list, the extra arena you found, and the search results. */
export function ArenaRow({ a, selected, onPress, ground }: { a: Arena; selected: boolean; onPress: () => void; ground?: "base" | "raised" }) {
  return <ChoiceRow label={arenaName(a)} note={`${a.area} · ${perHour(a.priceWeekday.amount)}`} selected={selected} onPress={onPress} leading={thumb(a)} ground={ground} />;
}

/** "Find another arena": a row of the list's own size and tone, with the search icon where the photo sits. It acts, so it has no tick. */
export function FindArenaRow({ sport, onPress }: { sport: Sport; onPress: () => void }) {
  const note = C.findAnotherNote(en.sport[sport].toLowerCase());
  return (
    <Press onPress={() => { buzz("light"); onPress(); }} accessibilityRole="button" accessibilityLabel={`${C.findAnother}, ${note}`}
      style={{ minHeight: 64, paddingVertical: space[3], paddingLeft: space[3], paddingRight: space[4], borderRadius: radius.md, flexDirection: "row", alignItems: "center", gap: space[4], backgroundColor: c.surface.base }}>
      <View style={{ width: 48, height: 48, alignItems: "center", justifyContent: "center" }}>
        <Icon name="search" size={24} />
      </View>
      <View style={{ flex: 1, gap: space[1] }}>
        <T v="bodyStrong">{C.findAnother}</T>
        <T v="caption" tone="secondary">{note}</T>
      </View>
      <Icon name="chevron" size={20} color={c.text.secondary} />
    </Press>
  );
}

/** What the search shows under the field. */
export type Found =
  | { kind: "loading" }
  | { kind: "results"; items: readonly Arena[]; busy?: boolean }
  /** Typed something and nothing matches. */
  | { kind: "none"; q: string }
  /** No arenas of this sport at all. */
  | { kind: "empty" }
  | { kind: "offline" }
  | { kind: "failed" };

/** The field and what's under it. Pure: the data comes in as `found`, so the kit can show every state. */
export function ArenaFinder({ sport, text, onText, found, selected, onPick, onRetry, autoFocus, ground }: {
  sport: Sport; text: string; onText: (t: string) => void; found: Found; selected?: string; onPick: (a: Arena) => void; onRetry?: () => void; autoFocus?: boolean;
  /** "raised" inside the sheet, whose ground is the base tone. */
  ground?: "base" | "raised";
}) {
  const word = en.sport[sport].toLowerCase();
  return (
    <View style={{ gap: stack.group }}>
      <Input label={F.label} placeholder={F.placeholder} value={text} onChangeText={onText} autoFocus={autoFocus} autoCapitalize="words" autoCorrect={false} returnKeyType="search" maxLength={40}
        trailing={text ? <IconButton icon="close" label={F.clear} tone="plain" onPress={() => onText("")} /> : <Icon name="search" size={20} color={c.text.tertiary} />} />
      {found.kind === "loading" && <RowsSkeleton rows={3} height={72} />}
      {found.kind === "results" && (
        <View style={{ gap: stack.item }}>
          <T v="caption" tone="secondary">{F.nearest}</T>
          <Animated.View style={{ gap: space[2], opacity: found.busy ? 0.6 : 1 }}>
            {found.items.map((a) => <Settled key={a.id}><ArenaRow a={a} selected={selected === a.id} onPress={() => onPick(a)} ground={ground} /></Settled>)}
          </Animated.View>
        </View>
      )}
      {found.kind === "none" && (
        <Animated.View entering={fadeIn} style={{ gap: space[2], paddingVertical: space[4] }} accessibilityLiveRegion="polite">
          <T v="bodyStrong">{F.noneTitle(found.q)}</T>
          <T v="body" tone="secondary">{F.noneBody(word)}</T>
        </Animated.View>
      )}
      {found.kind === "empty" && (
        <Animated.View entering={fadeIn} style={{ paddingVertical: space[4] }}><T v="body" tone="secondary">{C.noArenas(en.sport[sport])}</T></Animated.View>
      )}
      {(found.kind === "offline" || found.kind === "failed") && (
        <Banner tone={found.kind === "offline" ? "offline" : "warning"} action={en.actions.retry} onAction={onRetry}>{found.kind === "offline" ? en.common.offlineTitle : C.arenasFailed}</Banner>
      )}
    </View>
  );
}

/** The search itself: the Explore query for this sport, typed text matched on name, venue and area, nearest first. */
export function ArenaSearch({ sport, selected, onPick, autoFocus, ground }: { sport: Sport; selected?: string; onPick: (a: Arena) => void; autoFocus?: boolean; ground?: "base" | "raised" }) {
  const [text, setText] = useState("");
  const q = useDebounced(text.trim(), 250);
  const query = { near: HERE, sort: "distance" as const, sport, text: q || undefined, limit: 12 };
  const res = useQuery({ queryKey: keys.arenas(query), queryFn: () => api().arenas.search(query), placeholderData: keepPreviousData });
  const code = res.error instanceof ApiError ? res.error.code : "server_error";
  const found: Found =
    res.isPending ? { kind: "loading" }
    : !res.data ? { kind: code === "offline" ? "offline" : "failed" }
    : res.data.items.length === 0 ? (q ? { kind: "none", q } : { kind: "empty" })
    : { kind: "results", items: res.data.items, busy: res.isPlaceholderData };
  return <ArenaFinder sport={sport} text={text} onText={setText} found={found} selected={selected} onPick={onPick} onRetry={() => void res.refetch()} autoFocus={autoFocus} ground={ground} />;
}

/** The sheet "Find another arena" opens. Full height, so the field stays under the title and the results scroll beneath it. */
export function ArenaSearchSheet({ open, onClose, sport, selected, onPick }: { open: boolean; onClose: () => void; sport: Sport; selected?: string; onPick: (a: Arena) => void }) {
  return (
    <BottomSheet open={open} onClose={onClose} title={F.title} closeLabel={en.menu.close} full>
      <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: space[6], paddingTop: space[2], paddingBottom: space[10] }}>
        <ArenaSearch sport={sport} selected={selected} onPick={onPick} ground="raised" />
      </ScrollView>
    </BottomSheet>
  );
}
