// Home's arena gallery in the Apple Music direction (owner, 19 Dec 2026, with three Apple Music Home screens: "use this as
// the arena gallery direction"). Shelves: a title with a chevron, then cards in a row that swipes, the next one peeking
// at the edge. Three card shapes: tall (live now, tournaments), square (near you, endless as you swipe), and one
// full-width feature (top rated), set like a brand poster. In every one the words sit under the photo on the card's own
// surface (owner, 22 Dec 2026: "no gradient layout anywhere please"; the posters put the headline under the picture).
import { useState, type ReactNode } from "react";
import { FlatList, View, type LayoutChangeEvent, type StyleProp, type ViewStyle } from "react-native";
import { Image } from "expo-image";
import type { Arena } from "@arena/api";
import { en, statusLine } from "@arena/copy";
import { arenaName, km, naira, rating } from "@arena/format";
import { STATUS_LABEL, StatusSymbol } from "@arena/brand/native";
import { c, Glass, gutter, Icon, imageFade, photoUri, Press, radius, Row, Skeleton, space, stack, T, useScreenPx } from "@arena/ui-native";

type Photo = { url: string; alt?: string; thumbhash?: string };
const FILL = { position: "absolute", top: 0, left: 0, right: 0, bottom: 0 } as const;

function Picture({ photo }: { photo?: Photo }) {
  const px = useScreenPx(0.7);
  if (!photo) return null;
  return <Image source={photoUri(photo.url, px)} accessibilityLabel={photo.alt} style={FILL} contentFit="cover" transition={imageFade()} placeholder={photo.thumbhash ? { thumbhash: photo.thumbhash } : undefined} />;
}

/** The width a shelf's content gets (the screen less its gutters), measured once it lays out. */
export function useShelfWidth() {
  const [w, setW] = useState(0);
  return [w, (e: LayoutChangeEvent) => setW(Math.round(e.nativeEvent.layout.width))] as const;
}
/** Tall cards show about one and a half; square cards about two and a bit. */
export const tallWidth = (w: number) => Math.round(w * 0.7);
/** The branded poster cards: wider than the photo cards, so their pills and headlines have room. */
export const posterWidth = (w: number) => Math.round(w * 0.76);
export const squareWidth = (w: number) => Math.round((w - space[3]) * 0.47);

/** A module-level separator: an inline one is a new component on every render. */
const ShelfGap = () => <View style={{ width: space[3] }} />;

/** A shelf's title, sentence case, with a chevron when it leads somewhere (Apple's "Recently Played ›"). */
export function ShelfTitle({ title, onMore, trailing }: { title: string; onMore?: () => void; trailing?: ReactNode }) {
  const text = <T v="titleM" accessibilityRole="header">{title}</T>;
  // `trailing` is for controls that belong to the shelf itself (the Sponsored board's dots and pause), at the far end.
  if (!onMore) return <Row style={{ minHeight: 44, justifyContent: "space-between" }}>{text}{trailing}</Row>;
  return (
    <Press onPress={onMore} accessibilityRole="link" accessibilityLabel={`${title}, ${en.home.seeAll}`} style={{ flexDirection: "row", alignItems: "center", alignSelf: "flex-start", gap: space[1], minHeight: 44 }}>
      {text}
      <Icon name="chevron" size={20} color={c.text.secondary} />
    </Press>
  );
}

/** A row of cards that swipes and settles on a card; it bleeds to the screen edges so the next card peeks. */
export function Shelf<I>({ data, keyOf, itemWidth, render, onEndReached, footer }: {
  data: readonly I[]; keyOf: (i: I) => string; itemWidth: number; render: (i: I) => ReactNode; onEndReached?: () => void; footer?: ReactNode;
}) {
  return (
    <FlatList
      horizontal
      data={data as I[]}
      keyExtractor={keyOf}
      renderItem={({ item }) => <View style={{ width: itemWidth }}>{render(item)}</View>}
      ItemSeparatorComponent={ShelfGap}
      ListFooterComponent={footer ? <View style={{ paddingLeft: space[3] }}>{footer}</View> : undefined}
      snapToInterval={itemWidth + space[3]}
      decelerationRate="fast"
      showsHorizontalScrollIndicator={false}
      onEndReached={onEndReached}
      onEndReachedThreshold={1}
      style={{ marginHorizontal: -gutter }}
      contentContainerStyle={{ paddingHorizontal: gutter }}
    />
  );
}

/** A status on a photo: its symbol and words on glass (only when it changes the plan: live, full, ask, closed). */
function PhotoStatus({ arena: a, short }: { arena: Arena; short?: boolean }) {
  if (a.status === "available") return null;
  return (
    <Glass variant="control" style={{ flexDirection: "row", alignItems: "center", gap: space[2], height: 32, paddingLeft: space[2], paddingRight: space[3], alignSelf: "flex-start" }}>
      <StatusSymbol status={a.status} size={16} pulse={a.status === "live"} />
      {/* On a small square, the one word ("Live", "Full"); the full line ("Live · 8 playing") where there's room. */}
      <T v="label" numberOfLines={1}>{short ? STATUS_LABEL[a.status] : statusLine(a)}</T>
    </Glass>
  );
}

/**
 * Tall card (Apple's "Top Picks"): a status or a pill on the photo, then under it, on the card's own surface, a small
 * line, the name and one line of detail. 2:3 like the poster cards; the photo takes what the words leave, about two
 * thirds. No scrim (owner, 22 Dec 2026): the words never sit on the picture.
 */
export function TallCard({ photo, top, kicker, title, detail, trailing, label, onPress }: {
  photo?: Photo; top?: ReactNode; kicker?: string; title: string; detail?: string; trailing?: string; label: string; onPress: () => void;
}) {
  return (
    <Press onPress={onPress} accessibilityLabel={label} style={{ aspectRatio: 2 / 3, borderRadius: radius.lg, borderCurve: "continuous", overflow: "hidden", backgroundColor: c.surface.raised }}>
      <View style={{ flex: 1, backgroundColor: c.surface.base }}>
        <Picture photo={photo} />
        {top && <View style={{ position: "absolute", top: space[4], left: space[4], right: space[4] }}>{top}</View>}
      </View>
      <Row style={{ padding: space[4], alignItems: "flex-end", gap: space[3] }}>
        <View style={{ flex: 1, gap: stack.pair }}>
          {kicker && <T v="caption" tone="secondary" numberOfLines={1}>{kicker}</T>}
          <T v="bodyStrong" numberOfLines={2}>{title}</T>
          {detail && <T v="caption" tone="secondary" numberOfLines={1}>{detail}</T>}
        </View>
        {trailing && <T v="bodyStrong" style={{ fontVariant: ["tabular-nums"] }}>{trailing}</T>}
      </Row>
    </Press>
  );
}

const venue = (a: Arena) => a.venueName ?? a.name;
const pitchAndArea = (a: Arena) => [a.venueName ? a.name : undefined, a.area, a.distanceKm !== undefined ? km(a.distanceKm) : undefined].filter(Boolean).join(" · ");

/** An arena as a tall card: live status on top, the venue big, the pitch, area and distance under it. */
export function TallArenaCard({ arena: a, onOpen }: { arena: Arena; onOpen: () => void }) {
  return (
    <TallCard photo={a.photo} top={<PhotoStatus arena={a} />} title={venue(a)} detail={pitchAndArea(a)}
      label={`${arenaName(a)}, ${statusLine(a)}`} onPress={onOpen} />
  );
}

/**
 * Square card, the words below (Apple's "Recently Played"), in the quiet container every arena sits in (owner, 19 Dec
 * 07:57): the photo, the name, the distance, then the price on its own line.
 */
export function SquareArenaCard({ arena: a, onOpen }: { arena: Arena; onOpen: () => void }) {
  return (
    <Press onPress={onOpen} accessibilityLabel={`${arenaName(a)}, ${statusLine(a)}`} style={{ padding: space[2], gap: space[3], borderRadius: radius.lg, borderCurve: "continuous", backgroundColor: c.surface.base }}>
      <View style={{ aspectRatio: 1, borderRadius: radius.md, borderCurve: "continuous", overflow: "hidden", backgroundColor: c.surface.raised }}>
        <Picture photo={a.photo} />
        <View style={{ position: "absolute", top: space[2], left: space[2], right: space[2] }}><PhotoStatus arena={a} short /></View>
      </View>
      <View style={{ gap: space[1], paddingHorizontal: space[1], paddingBottom: space[1] }}>
        <T v="label" numberOfLines={1}>{arenaName(a)}</T>
        {/* The price has its own line and is never clamped (QA 22 Dec 2026); the distance sits above it. */}
        {a.distanceKm !== undefined && <T v="caption" tone="secondary" numberOfLines={1}>{km(a.distanceKm)}</T>}
        <T v="caption" tone="primary" style={{ fontVariant: ["tabular-nums"] }}>{naira(a.priceFrom.amount)}<T v="caption" tone="secondary">{en.arena.perHour}</T></T>
      </View>
    </Press>
  );
}

export function SquareSkeleton() {
  return (
    <View style={{ padding: space[2], gap: space[3], borderRadius: radius.lg, backgroundColor: c.surface.base }}>
      <View style={{ aspectRatio: 1 }}><Skeleton height="100%" radius={radius.md} /></View>
      <View style={{ gap: space[2], paddingHorizontal: space[1], paddingBottom: space[1] }}>
        <Skeleton height={14} width="80%" />
        <Skeleton height={12} width="40%" />
        <Skeleton height={12} width="55%" />
      </View>
    </View>
  );
}

/** The paid line on a feature card: the business's own offer and its one action (docs/screens/sponsored.md). */
export interface FeatureSponsor { offer: string; action: string }

/**
 * The inside of the feature: the photo (4:3) with its status, then its name in display capitals at 40 under the picture
 * on the card's own surface, rating and where under that (owner, 22 Dec 2026: no scrim, no gradient anywhere). A paid
 * arena (the Sponsored board, owner 23 Dec 2026) is the same card with "Sponsored" leading the line under the name and
 * the business's offer and action on a line of their own. No frame and no press of its own, so the board can slide
 * several inside one window; `FeatureArenaCard` frames and presses one.
 */
export function FeatureArenaFace({ arena: a, sponsor, style, onLayout }: { arena: Arena; sponsor?: FeatureSponsor; style?: StyleProp<ViewStyle>; onLayout?: (e: LayoutChangeEvent) => void }) {
  const where = [a.area, a.distanceKm !== undefined ? km(a.distanceKm) : undefined].filter(Boolean).join(" · ");
  return (
    <View onLayout={onLayout} style={[{ backgroundColor: c.surface.raised }, style]}>
      <View style={{ aspectRatio: 4 / 3, backgroundColor: c.surface.base }}>
        <Picture photo={a.photo} />
        <View style={{ position: "absolute", top: space[4], left: space[4] }}><PhotoStatus arena={a} /></View>
      </View>
      <View style={{ flexGrow: 1, padding: space[5], gap: stack.pair }}>
        <T v="displayL" numberOfLines={2}>{venue(a)}</T>
        <Row style={{ gap: space[2] }}>
          {/* The label comes first on the line under the name, in the same quiet words as every paid card. */}
          {sponsor && <T v="label" tone="secondary">{en.sponsored.label}</T>}
          {sponsor && <T v="caption" tone="secondary">·</T>}
          <Icon name="star" size={16} />
          <T v="label">{rating(a.rating.avg)}</T>
          <T v="caption" tone="secondary" numberOfLines={1} style={{ flexShrink: 1 }}>{`· ${sponsor ? where : pitchAndArea(a)}`}</T>
        </Row>
        {sponsor && (
          <Row style={{ gap: space[4], justifyContent: "space-between", paddingTop: space[2] }}>
            <T v="body" numberOfLines={2} style={{ flex: 1 }}>{sponsor.offer}</T>
            <Row style={{ gap: space[1] }}>
              <T v="label">{sponsor.action}</T>
              <Icon name="chevron" size={16} color={c.text.secondary} />
            </Row>
          </Row>
        )}
      </View>
    </View>
  );
}

/** The feature (Apple's "Best of"): one arena at full width, set like a brand poster (see `FeatureArenaFace`). */
export function FeatureArenaCard({ arena: a, onOpen }: { arena: Arena; onOpen: () => void }) {
  return (
    <Press onPress={onOpen} accessibilityLabel={`${arenaName(a)}, ${en.arena.rating(rating(a.rating.avg), a.rating.count)}`}
      style={{ borderRadius: radius.lg, borderCurve: "continuous", overflow: "hidden", backgroundColor: c.surface.raised }}>
      <FeatureArenaFace arena={a} />
    </Press>
  );
}

export function ShelfSkeleton({ width, tall }: { width: number; tall?: boolean }) {
  return (
    <View style={{ gap: stack.item }} aria-busy>
      <Skeleton height={24} width={160} />
      <Row style={{ gap: space[3], overflow: "hidden" }}>
        {[0, 1, 2].map((i) => tall
          ? <View key={i} style={{ width: tallWidth(width) }}><Skeleton height={Math.round(tallWidth(width) * 3 / 2)} radius={radius.lg} /></View>
          : <View key={i} style={{ width: squareWidth(width) }}><SquareSkeleton /></View>)}
      </Row>
    </View>
  );
}
