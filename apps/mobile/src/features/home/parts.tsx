// The top of Home (owner, 19 Dec 2026, with a reference screen: "add these to the homepage"; and "there should be a
// module for tournaments"). Built in Floodlight, not in the reference's colours: Signal stays a dot and a button, never a
// tile; one surface step for every container; display type only on the one number each block is about.
import { ScrollView, View } from "react-native";
import { Image } from "expo-image";
import Animated, { ReduceMotion, useAnimatedStyle, withTiming } from "react-native-reanimated";
import Svg, { Path } from "react-native-svg";
import type { Arena, Booking, Sport } from "@arena/api";
import { en } from "@arena/copy";
import { arenaName, clock, dayMonth, when } from "@arena/format";
import { SPORT_ICON } from "@arena/icons";
import { StatusSymbol } from "@arena/brand/native";
import type { Tournament } from "@arena/mocks";
import { palette } from "@arena/tokens";
import { Avatar, c, dur, ease, Glass, gutter, Icon, IconButton, imageFade, photoUri, Press, radius, Row, space, stack, T, useScreenPx } from "@arena/ui-native";

const FILL = { position: "absolute", top: 0, left: 0, right: 0, bottom: 0 } as const;

const fade = (on: boolean) => {
  "worklet";
  return withTiming(on ? 1 : 0, { duration: dur.change, easing: ease, reduceMotion: ReduceMotion.System });
};

/** Avatar, a greeting by the hour and the player's first name; the bell (with a dot for anything unread) and the menu. */
export function Greeting({ name, avatarUrl, hour, unread, onProfile, onBell, onMenu }: { name?: string; avatarUrl?: string; hour: number; unread: number; onProfile: () => void; onBell: () => void; onMenu: () => void }) {
  const first = name?.split(" ")[0];
  return (
    <Row style={{ gap: space[3], minHeight: 48 }}>
      <Press onPress={onProfile} accessibilityLabel={name ? `${en.home.greeting(hour)} ${first}, ${en.menu.profile}` : en.core.menu.signIn}
        style={{ flex: 1, flexDirection: "row", alignItems: "center", gap: space[3] }}>
        {/* The face, whole and clear (owner, 09:01: "the avatar and its container is too ugly"), in a quiet green ring
            with a hair of canvas between (09:12: "put an outline green toned down around the avatar"). */}
        {name ? (
          <View style={{ padding: 2, borderRadius: 26, borderWidth: 2, borderColor: palette.green[600] }}>
            <Avatar name={name} src={avatarUrl ? photoUri(avatarUrl) : undefined} size={44} />
          </View>
        ) : (
          <View style={{ width: 48, height: 48, borderRadius: 24, backgroundColor: c.surface.raised, alignItems: "center", justifyContent: "center" }}>
            <Icon name="profile" size={20} color={c.text.secondary} />
          </View>
        )}
        <View style={{ flex: 1 }}>
          <T v="caption" tone="secondary">{en.home.greeting(hour)}</T>
          <T v="titleM" numberOfLines={1}>{first ?? en.core.menu.signIn}</T>
        </View>
      </Press>
      <View>
        <IconButton icon="notifications" label={en.home.notifications(unread)} tone="plain" onPress={onBell} />
        {unread > 0 && <View pointerEvents="none" style={{ position: "absolute", top: 10, right: 11, width: 8, height: 8, borderRadius: 4, backgroundColor: c.status.live.dot }} />}
      </View>
      <IconButton icon="menu" label={en.home.menu} tone="plain" onPress={onMenu} />
    </Row>
  );
}

/** A small glass pill over a photo: an icon or a dot, then a few words. */
export function PhotoPill({ icon, dot, children }: { icon?: "team"; dot?: string; children: string }) {
  return (
    <Glass variant="control" style={{ flexDirection: "row", alignItems: "center", gap: space[2], height: 32, paddingHorizontal: space[3] }}>
      {icon && <Icon name={icon} size={16} />}
      {dot && <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: dot }} />}
      <T v="label">{children}</T>
    </Glass>
  );
}

/**
 * Your next game as the one photo on the page: the photo on top (16:10) with when on a pill and the open control; under
 * it, on the card's own surface, the time at 40, the arena and until when. No scrim (owner, 22 Dec 2026: "no gradient
 * layout anywhere please"): the words sit under the picture, as the brand's posters set them.
 */
export function NextGameCard({ booking: b, now, onOpen }: { booking: Booking; now: number; onOpen: () => void }) {
  const px = useScreenPx();
  const name = arenaName(b.arena);
  const whenLabel = b.status === "live" ? en.status.live() : when(b.start, new Date(now));
  return (
    <Press onPress={onOpen} accessibilityLabel={`${en.home.nextGame}: ${whenLabel}, ${clock(b.start)}, ${name}. ${en.home.openGame}`}
      style={{ borderRadius: radius.lg, borderCurve: "continuous", overflow: "hidden", backgroundColor: c.surface.raised }}>
      <View style={{ aspectRatio: 16 / 10, backgroundColor: c.surface.base }}>
        {b.arena.photo && (
          <Image source={photoUri(b.arena.photo.url, px)} accessibilityIgnoresInvertColors style={FILL} contentFit="cover" transition={imageFade()}
            placeholder={b.arena.photo.thumbhash ? { thumbhash: b.arena.photo.thumbhash } : undefined} />
        )}
        <Row style={{ position: "absolute", top: space[4], left: space[4], right: space[4], justifyContent: "space-between" }}>
          <PhotoPill dot={b.status === "live" ? c.status.live.dot : undefined}>{whenLabel}</PhotoPill>
          <Glass variant="control" style={{ width: 40, height: 40, alignItems: "center", justifyContent: "center" }}>
            <Icon name="open" size={20} />
          </Glass>
        </Row>
      </View>
      <View style={{ padding: space[5], gap: stack.pair }}>
        <T v="scoreL">{clock(b.start)}</T>
        <T v="bodyStrong" numberOfLines={1}>{name}</T>
        <T v="caption" tone="secondary" numberOfLines={1}>{`${en.home.until(clock(b.end))} · ${b.arena.area}`}</T>
      </View>
    </Press>
  );
}

const TILE = { flex: 1, minHeight: 152, padding: space[5], borderRadius: radius.lg, backgroundColor: c.surface.base, justifyContent: "space-between" } as const;

/** A count near you: a status dot and its words, the number, what it counts (free now; live now for guests). */
export function CountTile({ dot, label, count, caption, onPress }: { dot: string; label: string; count?: number; caption: string; /** Unused: the name is the visible words, in order (WCAG 2.5.3). */ a11y?: string; onPress: () => void }) {
  return (
    <Press onPress={onPress} accessibilityLabel={count === undefined ? `${label}, ${caption}` : `${label}, ${count}, ${caption}`} style={TILE}>
      <Row style={{ gap: space[2] }}>
        <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: dot }} />
        <T v="label" style={{ flex: 1 }}>{label}</T>
        <Icon name="open" size={16} color={c.text.secondary} />
      </Row>
      <View style={{ gap: space[1] }}>
        <T v="scoreL">{count === undefined ? "–" : String(count)}</T>
        <T v="caption" tone="secondary">{caption}</T>
      </View>
    </Press>
  );
}

/** Two arcs, one per strike; the ones you have in the warning colour. */
function StrikeRing({ n, size = 48, number = true }: { n: number; size?: number; number?: boolean }) {
  const w = size >= 40 ? 4 : 2.5, r = (size - w) / 2, cx = size / 2;
  // Each arc runs 150° with a 30° gap either side, starting at the top.
  const arc = (from: number, to: number) => {
    const p = (deg: number) => [cx + r * Math.sin((deg * Math.PI) / 180), cx - r * Math.cos((deg * Math.PI) / 180)];
    const [x1, y1] = p(from), [x2, y2] = p(to);
    return `M${x1} ${y1}A${r} ${r} 0 0 1 ${x2} ${y2}`;
  };
  return (
    <View style={{ width: size, height: size, alignItems: "center", justifyContent: "center" }}>
      <Svg width={size} height={size} style={{ position: "absolute" }}>
        <Path d={arc(15, 165)} stroke={n >= 1 ? c.feedback.warning : c.line.strong} strokeWidth={w} strokeLinecap="round" fill="none" />
        <Path d={arc(195, 345)} stroke={n >= 2 ? c.feedback.warning : c.line.strong} strokeWidth={w} strokeLinecap="round" fill="none" />
      </Svg>
      {number && <T v="label">{String(n)}</T>}
    </View>
  );
}

/** Where the player stands: how many strikes, when the oldest clears, or that they pay online for now. */
export function StrikesTile({ n, clearsOn, prepayUntil, onPress }: { n: number; clearsOn?: string; prepayUntil?: string; onPress: () => void }) {
  const line = prepayUntil ? en.home.payOnlineUntil(dayMonth(prepayUntil)) : n && clearsOn ? en.home.strikesClear(dayMonth(clearsOn)) : en.home.strikesNone;
  return (
    <Press onPress={onPress} accessibilityLabel={`${en.home.strikes(n)}. ${line}`} style={TILE}>
      <Row style={{ gap: space[2] }}>
        <T v="label" style={{ flex: 1 }}>{en.home.strikesTitle}</T>
        <Icon name={n ? "alert" : "check"} size={16} color={n ? c.feedback.warning : c.text.secondary} />
      </Row>
      <View style={{ gap: space[1] }}>
        <StrikeRing n={n} />
        <T v="caption" tone="secondary">{line}</T>
      </View>
    </Press>
  );
}

/** Open, the block ends its top with "Show less", the way an iPhone notification group folds back. */
export function ShowLess({ onPress }: { onPress: () => void }) {
  return (
    <Row style={{ justifyContent: "flex-end", marginBottom: -space[3] }}>
      <Press onPress={onPress} accessibilityLabel={en.home.showLess} accessibilityState={{ expanded: true }}
        style={{ flexDirection: "row", alignItems: "center", gap: space[1], minHeight: 32, paddingLeft: space[3], paddingRight: space[2], borderRadius: radius.pill, backgroundColor: c.surface.raised }}>
        <T v="label" tone="secondary">{en.home.showLess}</T>
        <View style={{ transform: [{ rotate: "180deg" }] }}><Icon name="down" size={16} color={c.text.secondary} /></View>
      </Press>
    </Row>
  );
}

/**
 * Folded, the block is one card (owner, 19 Dec 2026: "the colapsed state should be designed like an iphone widget",
 * then "take inspiration from the cards in the second image"): a small status line, the time large, one quiet line of
 * where and until, and the arena's photo in the brand's Arch, the window for places (book §6), with its status symbol on
 * it. Two edges tucked under it, as an iPhone stack shows there is more; a tap opens the block.
 */
export function GlanceWidget({ next, now, km: radiusKm, freeNow, fallback, onOpen }: {
  next?: Booking; now: number; km: number; freeNow?: number; fallback?: Arena; onOpen: () => void;
}) {
  const live = next?.status === "live";
  const photo = next?.arena.photo ?? fallback?.photo;
  const status = next ? (live ? "live" : "booked") : "available";
  const statusLabel = next ? (live ? en.status.live() : when(next.start, new Date(now))) : en.home.freeNow;
  const big = next ? clock(next.start) : freeNow === undefined ? "–" : String(freeNow);
  // Beside the time, quieter: until when, or how far. Under it, one line of where.
  const aside = next ? en.home.until(clock(next.end)) : en.home.freeNowNear(radiusKm);
  const where = next ? [next.arena.venueName ?? next.arena.name, next.arena.area].join(" · ") : fallback?.area;
  const label = next ? `${en.home.nextGame}: ${statusLabel}, ${big}, ${arenaName(next.arena)}, ${en.home.until(clock(next.end))}` : en.home.freeNowLabel(freeNow, radiusKm);
  return (
    <View style={{ paddingBottom: space[4] }}>
      {/* The stack: two edges under the card, each a step narrower and quieter. */}
      <View pointerEvents="none" style={{ position: "absolute", left: space[6], right: space[6], bottom: 0, height: 40, borderRadius: radius.lg, backgroundColor: c.surface.base, opacity: 0.6 }} />
      <View pointerEvents="none" style={{ position: "absolute", left: space[3], right: space[3], bottom: space[2], height: 40, borderRadius: radius.lg, backgroundColor: c.surface.base }} />
      <Press onPress={onOpen} accessibilityLabel={label} accessibilityHint={en.home.showMore} accessibilityState={{ expanded: false }}
        style={{ flexDirection: "row", alignItems: "stretch", gap: space[4], minHeight: 112, padding: space[3], paddingLeft: space[5], borderRadius: radius.lg, borderCurve: "continuous", backgroundColor: c.surface.raised }}>
        <View style={{ flex: 1, justifyContent: "center", gap: space[2] }}>
          <Row style={{ gap: space[2] }}>
            {next && !live ? <Icon name="calendar" size={16} color={c.text.secondary} /> : dotOf(live ? c.status.live.dot : c.status.available.dot)}
            <T v="label" tone="secondary" numberOfLines={1}>{statusLabel}</T>
          </Row>
          {/* Owner, 08:41: "the 7pm text is too huge". The time is a 24 figure, only as big as its job. */}
          <Row style={{ gap: space[2], alignItems: "baseline" }}>
            <T v="scoreM">{big}</T>
            <T v="caption" tone="secondary" numberOfLines={1} style={{ flexShrink: 1 }}>{aside}</T>
          </Row>
          {where && <T v="caption" tone="tertiary" numberOfLines={1}>{where}</T>}
        </View>
        {/* The Arch: the pin's head as a window, for places. */}
        <View style={{ width: 88, borderTopLeftRadius: 44, borderTopRightRadius: 44, borderBottomLeftRadius: radius.md, borderBottomRightRadius: radius.md, overflow: "hidden", backgroundColor: c.surface.base, alignItems: "center", justifyContent: "center" }}>
          {photo && <Image source={photoUri(photo.url, 88)} alt={photo.alt ?? ""} style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0 }} contentFit="cover" transition={imageFade()} placeholder={photo.thumbhash ? { thumbhash: photo.thumbhash } : undefined} />}
          <View style={{ marginTop: space[4] }}><StatusSymbol status={status} size={28} pulse={live} /></View>
        </View>
      </Press>
    </View>
  );
}

const dotOf = (color: string) => <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: color }} />;

/** Five sports as circles; pick one to narrow the arenas below, pick it again to see them all. */
export const HOME_SPORTS: readonly Sport[] = ["football5", "football11", "basketball", "padel", "tennis"];
function SportCircle({ sport, selected, onPress }: { sport: Sport; selected: boolean; onPress: () => void }) {
  const on = useAnimatedStyle(() => ({ opacity: fade(selected) }), [selected]);
  return (
    <Press onPress={onPress} accessibilityLabel={en.sport[sport]} accessibilityState={{ selected }} style={{ width: 80, alignItems: "center", gap: space[2] }}>
      <View style={{ width: 64, height: 64, borderRadius: 32, backgroundColor: c.surface.base, alignItems: "center", justifyContent: "center" }}>
        <Animated.View pointerEvents="none" style={[{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0, borderRadius: 32, backgroundColor: c.surface.raised, borderWidth: 1.5, borderColor: c.line.strong }, on]} />
        {/* In its own view so it paints above the highlight on the web too (a positioned layer otherwise wins). */}
        <View><Icon name={SPORT_ICON[sport]} size={24} color={selected ? c.text.primary : c.text.secondary} /></View>
      </View>
      <T v={selected ? "label" : "caption"} tone={selected ? "primary" : "secondary"} numberOfLines={1}>{en.sport[sport]}</T>
    </Press>
  );
}
export function SportRow({ value, onChange }: { value?: Sport; onChange: (s?: Sport) => void }) {
  return (
    // Five circles are wider than the screen once the names have room (Basketball needs about 76), so the row scrolls,
    // with the fifth peeking in (owner, 23 Dec 2026: 11-a-side joins after 5-a-side).
    <ScrollView horizontal showsHorizontalScrollIndicator={false} accessibilityRole="radiogroup" accessibilityLabel={en.home.sports}
      style={{ marginHorizontal: -gutter }} contentContainerStyle={{ paddingHorizontal: gutter, gap: space[1], alignItems: "flex-start" }}>
      {HOME_SPORTS.map((s) => <SportCircle key={s} sport={s} selected={value === s} onPress={() => onChange(value === s ? undefined : s)} />)}
    </ScrollView>
  );
}

/** A section's title with "See all" across from it. */
export function SectionHead({ title, display, onSeeAll }: { title: string; display?: boolean; onSeeAll?: () => void }) {
  return (
    <Row style={{ justifyContent: "space-between", gap: space[3], minHeight: 44 }}>
      <T v={display ? "displayM" : "titleM"} accessibilityRole="header" style={{ flex: 1 }}>{title}</T>
      {onSeeAll && (
        <Press onPress={onSeeAll} accessibilityRole="link" style={{ minHeight: 44, justifyContent: "center" }}>
          <T v="label" tone="secondary">{en.home.seeAll}</T>
        </Press>
      )}
    </Row>
  );
}

export interface HomeTournament { t: Tournament; arena: string; photo?: { url: string; thumbhash?: string }; spots: string }
