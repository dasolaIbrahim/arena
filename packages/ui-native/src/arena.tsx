import type { ReactNode } from "react";
import { PixelRatio, View, useWindowDimensions } from "react-native";
import { Image } from "expo-image";
import type { Arena } from "@arena/api";
import { en, statusLine } from "@arena/copy";
import { arenaName, km, naira, rating } from "@arena/format";
import { StatusSymbol } from "@arena/brand/native";
import { c, imageFade, layout, radius, space, stack } from "./theme";
import { Icon, Press, Row, Skeleton, T } from "./primitives";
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
export function Cluster({ count, live, onExpand }: { count: number; live: number; onExpand?: () => void }) {
  return (
    <Press onPress={onExpand} accessibilityLabel={en.arena.clusterLabel(count, live)}>
      <Glass variant="control" style={{ minHeight: 44, paddingHorizontal: space[4], flexDirection: "row", alignItems: "center", gap: space[2] }}>
        {live > 0 && <StatusSymbol status="live" size={16} pulse />}
        <T v="label">{en.arena.cluster(count, live)}</T>
      </Glass>
    </Press>
  );
}

/** The card that rises over the map when a pin is tapped: name, status, next free slot, and Book. */
export function MapPeekCard({ arena: a, nextFree, onBook, onOpen }: { arena: Arena; nextFree?: string; onBook?: () => void; onOpen?: () => void }) {
  return (
    <Glass variant="card" style={{ padding: space[5], gap: space[5] }}>
      <Press onPress={onOpen} style={{ flexDirection: "row", alignItems: "center", gap: space[4] }}>
        <Thumb a={a} />
        <View style={{ flex: 1, gap: stack.pair }}>
          <T v="bodyStrong" numberOfLines={1}>{arenaName(a)}</T>
          <StatusBadge status={a.status}>{statusLine(a)}</StatusBadge>
          <T v="caption" tone="secondary">{nextFree ? en.arena.nextFree(nextFree) : en.arena.noneFreeToday}</T>
        </View>
      </Press>
      {onBook && nextFree && <Button variant="go" size="m" onPress={onBook}>{en.book.book}</Button>}
    </Glass>
  );
}
