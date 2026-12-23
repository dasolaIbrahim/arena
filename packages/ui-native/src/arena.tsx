import { useEffect, useRef, type ReactNode, type Ref } from "react";
import { PixelRatio, View, useWindowDimensions, type LayoutChangeEvent } from "react-native";
import { Image } from "expo-image";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Animated, { runOnJS, useAnimatedStyle, useReducedMotion, useSharedValue, withSpring, withTiming } from "react-native-reanimated";
import type { Arena } from "@arena/api";
import { en, statusLine } from "@arena/copy";
import { arenaName, km, naira, rating } from "@arena/format";
import { StatusSymbol } from "@arena/brand/native";
import { c, dur, ease, fadeOut, imageFade, layout, radius, space, spring, stack } from "./theme";
import { Icon, Press, Row, Rows, Skeleton, T } from "./primitives";
import { Rise } from "./rise";
import { Button, IconButton } from "./buttons";
import { CourtLines, StatusBadge } from "./feedback";
import { Glass } from "./chrome";

let photoBase = "";
/** Mock photos are app-relative ("/tiles/…"). Native builds point this at the dev or CDN origin; the real API sends absolute URLs. */
export function setPhotoBase(base: string) { photoBase = base.replace(/\/$/, ""); }
/** The sizes written beside every /tiles photo at build time (scripts/build-photo-variants.mjs): <name>-480.webp and -960.webp. */
const PHOTO_SIZES = [480, 960] as const;
const TILE = /^\/tiles\/([\w-]+)\.jpg$/;
/**
 * A photo's address. Give `px`, the width it is laid out at, and a mock tile comes in the smallest size that is sharp on this
 * screen (480 or 960 px WebP instead of the 1600 px original: Home was loading ten of those, 3 MB, for 170 px cards). The
 * thumbhash still shows first. Without `px`, or for any other address (the real API's absolute URLs), it is unchanged.
 */
export function photoUri(url: string, px?: number) {
  const tile = px ? TILE.exec(url) : null;
  if (tile && px) {
    const need = PixelRatio.getPixelSizeForLayoutSize(px) * 0.85;
    const size = PHOTO_SIZES.find((s) => s >= need);
    if (size) url = `/tiles/${tile[1]}-${size}.webp`;
  }
  return url.startsWith("/") ? photoBase + url : url;
}
/** The layout width of a card that is `fraction` of the screen wide, for photoUri. */
export const useScreenPx = (fraction = 1) => Math.round(useWindowDimensions().width * fraction);

/**
 * Area, distance and the price. Money is never clamped (QA 22 Dec 2026: "₦12,500…" lost its "/hr"): on the full-width
 * card it is one line that may wrap; in a row, where the thumb and status take room, the price gets its own line.
 */
function Meta({ a, stacked }: { a: Arena; stacked?: boolean }) {
  const where = `${a.area}${a.distanceKm !== undefined ? ` · ${km(a.distanceKm)}` : ""}`;
  const price = <T v="caption" tone="primary">{naira(a.priceFrom.amount)}<T v="caption" tone="secondary">{en.arena.perHour}</T></T>;
  if (stacked) {
    return (
      <View style={{ gap: space[0.5] }}>
        <T v="caption" tone="secondary" numberOfLines={1}>{where}</T>
        {price}
      </View>
    );
  }
  return (
    <T v="caption" tone="secondary">
      {where}
      {" · "}
      <T v="caption" tone="primary">{naira(a.priceFrom.amount)}</T>
      {en.arena.perHour}
    </T>
  );
}

function NoPhoto() {
  return (
    <View style={{ flex: 1, alignItems: "center", justifyContent: "center", gap: space[3] }}>
      <CourtLines width={120} />
      <T v="caption" tone="secondary">{en.arena.noPhotos}</T>
    </View>
  );
}

const CARD = { gap: space[4], padding: space[2], borderRadius: radius.lg, backgroundColor: c.surface.base } as const;

/**
 * The feed card: one arena per row at full width, like a photo feed (owner, 18 Dec), in a quiet container one tone up
 * from the canvas (19 Dec). Photo 4:3.4 inset 8 on radius 16, a status pill only when it isn't plain "available", the
 * save heart on glass, then name, rating and one meta line.
 */
export function ArenaCard({ arena: a, saved, onSave, onOpen }: { arena: Arena; saved?: boolean; onSave?: () => void; onOpen?: () => void }) {
  const name = arenaName(a);
  const cardPx = useScreenPx();
  return (
    // A very quiet container, one tone up from the canvas (owner, 19 Dec 2026: "a visible container ... very very
    // subtly"). The photo sits inside it with a concentric corner: outer 24 less the 8 inset = 16.
    <View style={CARD}>
      {/* The heart is a sibling laid over the photo, never inside the card's own pressable: no nested controls. */}
      <View>
        <Press onPress={onOpen} accessibilityLabel={`${name}, ${statusLine(a)}`} style={{ aspectRatio: 4 / 3.4, borderRadius: radius.md, overflow: "hidden", backgroundColor: c.surface.raised }}>
          {a.photo ? (
            <Image source={photoUri(a.photo.url, cardPx)} accessibilityLabel={a.photo.alt} style={{ flex: 1 }} contentFit="cover" transition={imageFade()} placeholder={a.photo.thumbhash ? { thumbhash: a.photo.thumbhash } : undefined} />
          ) : <NoPhoto />}
          {a.status !== "available" && (
            <View style={{ position: "absolute", left: space[4], top: space[4] }}>
              <StatusBadge status={a.status} size="full" tone="inverse">{statusLine(a)}</StatusBadge>
            </View>
          )}
        </Press>
        {onSave && (
          <View style={{ position: "absolute", top: space[3], right: space[3] }}>
            <Glass variant="control">
              <IconButton icon="heart" label={saved ? en.arena.saved : en.arena.save} tone="plain" selected={saved} onPress={onSave} color={saved ? c.status.live.fg : c.text.primary} />
            </Glass>
          </View>
        )}
      </View>
      <View style={{ gap: stack.pair, paddingHorizontal: space[2], paddingBottom: space[2] }}>
        <Row style={{ justifyContent: "space-between", gap: space[4] }}>
          <T v="titleM" numberOfLines={1} style={{ flex: 1 }}>{name}</T>
          {/* No reviews yet (a new arena, the owner's Review step): no stars rather than "0.0". */}
          {a.rating.count > 0 && (
            <Row accessibilityRole="image" style={{ gap: space[1] }} accessibilityLabel={en.arena.rating(rating(a.rating.avg), a.rating.count)}>
              <Icon name="star" size={16} />
              <T v="label">{rating(a.rating.avg)}</T>
            </Row>
          )}
        </Row>
        <Meta a={a} />
      </View>
    </View>
  );
}

export function ArenaCardSkeleton() {
  return (
    <View style={CARD} aria-hidden>
      <Skeleton height="auto" radius={radius.md} style={{ aspectRatio: 4 / 3.4 }} />
      <View style={{ gap: space[3], paddingHorizontal: space[2], paddingBottom: space[2] }}>
        <Skeleton width="62%" height={22} />
        <Skeleton width="44%" height={14} />
      </View>
    </View>
  );
}

function Thumb({ a }: { a: Arena }) {
  return (
    <View style={{ width: 56, height: 56, borderRadius: radius.xs, overflow: "hidden", backgroundColor: c.surface.raised, alignItems: "center", justifyContent: "center" }}>
      {a.photo ? <Image source={photoUri(a.photo.url, 56)} alt={a.photo.alt ?? ""} style={{ width: 56, height: 56 }} contentFit="cover" /> : <Icon name="pitch" size={24} color={c.text.secondary} />}
    </View>
  );
}

/** A row for lists, search results and the map list. Put rows in <Rows inset={ROW_INSET}> for the quiet dividers. */
/** Where a row's text starts (thumb 56 + gap 16): the divider inset. */
export const ROW_INSET = 56 + space[4];

export function ArenaRow({ arena: a, onOpen, trailing }: { arena: Arena; onOpen?: () => void; trailing?: ReactNode }) {
  return (
    <Press onPress={onOpen} accessibilityLabel={`${arenaName(a)}, ${statusLine(a)}`} style={{ flexDirection: "row", alignItems: "center", gap: space[4], minHeight: layout.rowMinHeight, paddingVertical: layout.rowPaddingY }}>
      <Thumb a={a} />
      <View style={{ flex: 1, gap: stack.pair }}>
        <T v="bodyStrong" numberOfLines={1}>{arenaName(a)}</T>
        <Meta a={a} stacked />
      </View>
      {trailing ?? <StatusBadge status={a.status} size="dot">{statusLine(a)}</StatusBadge>}
    </Press>
  );
}

/** A group of pins on the map: the count, and a live symbol when any of them are playing now. */
export function Cluster({ count, live, onExpand, focusRef }: { count: number; live: number; onExpand?: () => void; /** The pressable itself, so focus can return to it when its card is put away. */ focusRef?: Ref<View> }) {
  return (
    <Press onPress={onExpand} accessibilityLabel={en.arena.clusterLabel(count, live)} {...{ ref: focusRef }}>
      <Glass variant="control" style={{ minHeight: 44, paddingHorizontal: space[4], flexDirection: "row", alignItems: "center", gap: space[2] }}>
        {live > 0 && <StatusSymbol status="live" size={16} pulse />}
        <T v="label">{en.arena.cluster(count, live)}</T>
      </Glass>
    </Press>
  );
}

/** Past this far down (pt) a released card leaves; a flick faster than PEEK_FLICK (pt/s) sends it too. */
const PEEK_AWAY = 64;
const PEEK_FLICK = 600;
/** The most a card can be pulled up past its rest point (pt): it slows to a stop there. */
const PEEK_REACH = 20;

/** The drag's rest point resists: down follows the finger one to one, up slows toward PEEK_REACH and stops. */
function pull(dy: number) {
  "worklet";
  return dy >= 0 ? dy : -PEEK_REACH * (1 - 1 / (1 + -dy / PEEK_REACH));
}

/**
 * The floating card over the map (one arena or a cluster of them): glass, a grabber on top, whatever it is about below.
 * Three ways to put it away, all ending in `onClose`: swipe down by the grabber (follows the finger, resists when pulled
 * up, leaves past PEEK_AWAY or on a flick, else springs back on the critically damped drag spring carrying the release
 * velocity), the close button in the content's title row, or the parent setting `open` to false (map tap, Escape,
 * Android back). It rises the way Rise does and leaves the way it came: a slide of space[6] and a fade over 250 ms,
 * or just a 150 ms fade under reduce motion. `onExited` says it is gone and can be unmounted.
 * Opacity and transform only, on the UI thread.
 */
export function PeekCard({ open = true, onClose, onExited, children }: { open?: boolean; onClose?: () => void; onExited?: () => void; children: ReactNode }) {
  const still = useReducedMotion();
  const y = useSharedValue(0);
  const out = useSharedValue(0);
  const away = useSharedValue(400);
  const left = useRef(false);
  const exited = useRef(onExited);
  exited.current = onExited;

  useEffect(() => {
    if (open) {
      // Opened again while it was still leaving: come back the way it went.
      left.current = false;
      if (out.value > 0) out.value = withTiming(0, { duration: dur.change, easing: ease });
      return;
    }
    if (left.current) { exited.current?.(); return; }
    out.value = withTiming(1, { duration: still ? dur.feedback : dur.change, easing: ease }, (ok) => { if (ok) runOnJS(finish)(); });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);
  function finish() { exited.current?.(); }
  function dismissed() { left.current = true; onClose?.(); }

  const pan = Gesture.Pan()
    .enabled(!!onClose)
    .onChange((e) => { y.value = pull(e.translationY); })
    .onEnd((e) => {
      if (y.value > PEEK_AWAY || e.velocityY > PEEK_FLICK) {
        // Under reduce motion it does not slide off: the card stays and fades in 150 ms.
        if (still) out.value = withTiming(1, { duration: dur.feedback, easing: ease }, (ok) => { if (ok) runOnJS(dismissed)(); });
        else y.value = withSpring(away.value, spring(e.velocityY), (ok) => { if (ok) runOnJS(dismissed)(); });
      } else {
        y.value = withSpring(0, spring(e.velocityY));
      }
    });

  const look = useAnimatedStyle(() => ({
    opacity: (1 - out.value) * (1 - Math.min(1, Math.max(0, y.value) / away.value)),
    transform: [{ translateY: y.value + (still ? 0 : out.value * space[6]) }],
  }));
  const measure = (e: LayoutChangeEvent) => { away.value = e.nativeEvent.layout.height + layout.tabBarHeight + space[10]; };

  return (
    // A card swapped for another (a different pin tapped) fades out in 150 ms; the plain wrapper keeps that clear of the styles below.
    <Animated.View exiting={fadeOut(dur.feedback)}>
    <Rise from={space[6]}>
      <Animated.View onLayout={measure} style={look}>
        <Glass variant="card">
          {onClose && (
            <GestureDetector gesture={pan}>
              <View accessible={false} importantForAccessibility="no-hide-descendants" style={{ height: space[8], alignItems: "center", justifyContent: "center" }}>
                <View style={{ width: space[10], height: space[1], borderRadius: radius.pill, backgroundColor: c.line.strong }} />
              </View>
            </GestureDetector>
          )}
          {children}
        </Glass>
      </Animated.View>
    </Rise>
    </Animated.View>
  );
}

/** The close button for a map card's title row: 44 × 44, tucked into the card's corner so the row stays as tall as its title. */
function PeekClose({ onClose }: { onClose: () => void }) {
  return (
    <View style={{ marginVertical: -space[3], marginRight: -space[3] }}>
      <IconButton icon="close" label={en.core.explore.closeCard} tone="plain" onPress={onClose} />
    </View>
  );
}

/**
 * The card that rises over the map when a pin is tapped: name, status, next free slot, and Book. Give it `onClose` and it
 * gets a grabber to swipe down and a close button (see PeekCard); `open` and `onExited` are PeekCard's.
 */
export function MapPeekCard({ arena: a, nextFree, onBook, onOpen, onClose, open, onExited }: { arena: Arena; nextFree?: string; onBook?: () => void; onOpen?: () => void; onClose?: () => void; open?: boolean; onExited?: () => void }) {
  return (
    <PeekCard open={open} onClose={onClose} onExited={onExited}>
      <View style={{ padding: space[5], paddingTop: onClose ? space[1] : space[5], gap: space[5] }}>
        <Row style={{ alignItems: "flex-start", gap: space[2] }}>
          <Press onPress={onOpen} style={{ flex: 1, flexDirection: "row", alignItems: "center", gap: space[4] }}>
            <Thumb a={a} />
            <View style={{ flex: 1, gap: stack.pair }}>
              <T v="bodyStrong" numberOfLines={1}>{arenaName(a)}</T>
              <StatusBadge status={a.status}>{statusLine(a)}</StatusBadge>
              <T v="caption" tone="secondary">{nextFree ? en.arena.nextFree(nextFree) : en.arena.noneFreeToday}</T>
            </View>
          </Press>
          {onClose && <PeekClose onClose={onClose} />}
        </Row>
        {onBook && nextFree && <Button variant="go" size="m" onPress={onBook}>{en.book.book}</Button>}
      </View>
    </PeekCard>
  );
}

/** The card for a cluster: the venue's name and how many arenas, then up to three of them as rows. Put away like MapPeekCard. */
export function MapClusterCard({ arenas, venue, onOpen, onClose, open, onExited }: { arenas: readonly Arena[]; venue?: string; onOpen: (a: Arena) => void; onClose?: () => void; open?: boolean; onExited?: () => void }) {
  return (
    <PeekCard open={open} onClose={onClose} onExited={onExited}>
      <View style={{ paddingHorizontal: space[5], paddingTop: onClose ? space[1] : space[3], paddingBottom: space[3] }}>
        <Row style={{ alignItems: "flex-start", gap: space[2] }}>
          <View style={{ flex: 1, gap: stack.pair, paddingTop: onClose ? space[2] : space[2] }}>
            <T v="bodyStrong">{venue ?? en.core.explore.venue(arenas.length)}</T>
            {venue && <T v="caption" tone="secondary">{en.core.explore.venue(arenas.length)}</T>}
          </View>
          {onClose && <PeekClose onClose={onClose} />}
        </Row>
        <Rows inset={ROW_INSET}>
          {arenas.slice(0, 3).map((a) => <ArenaRow key={a.id} arena={a} onOpen={() => onOpen(a)} />)}
        </Rows>
      </View>
    </PeekCard>
  );
}
