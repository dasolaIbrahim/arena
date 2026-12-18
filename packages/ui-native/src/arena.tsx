import type { ReactNode } from "react";
import { View } from "react-native";
import { Image } from "expo-image";
import type { Arena } from "@arena/api";
import { en, statusLine } from "@arena/copy";
import { arenaName, km, naira, rating } from "@arena/format";
import { StatusSymbol } from "@arena/brand/native";
import { c, dur, layout, radius, space, stack } from "./theme";
import { Icon, Press, Row, Skeleton, T } from "./primitives";
import { Button, IconButton } from "./buttons";
import { CourtLines, StatusBadge } from "./feedback";
import { Glass } from "./chrome";

let photoBase = "";
/** Mock photos are app-relative ("/tiles/…"). Native builds point this at the dev or CDN origin; the real API sends absolute URLs. */
export function setPhotoBase(base: string) { photoBase = base.replace(/\/$/, ""); }
export const photoUri = (url: string) => (url.startsWith("/") ? photoBase + url : url);

function Meta({ a }: { a: Arena }) {
  return (
    <T v="caption" tone="secondary" numberOfLines={1}>
      {a.area}
      {a.distanceKm !== undefined ? ` · ${km(a.distanceKm)}` : ""}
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

/**
 * The feed card: one arena per row at full width, like a photo feed (owner, 18 Dec). Photo 4:3.4 on radius 24,
 * a status pill only when it isn't plain "available", the save heart on glass, then name, rating and one meta line.
 */
export function ArenaCard({ arena: a, saved, onSave, onOpen }: { arena: Arena; saved?: boolean; onSave?: () => void; onOpen?: () => void }) {
  const name = arenaName(a);
  return (
    <View style={{ gap: space[5] }}>
      {/* The heart is a sibling laid over the photo, never inside the card's own pressable: no nested controls. */}
      <View>
        <Press onPress={onOpen} accessibilityLabel={`${name}, ${statusLine(a)}`} style={{ aspectRatio: 4 / 3.4, borderRadius: radius.lg, overflow: "hidden", backgroundColor: c.surface.base }}>
          {a.photo ? (
            <Image source={photoUri(a.photo.url)} accessibilityLabel={a.photo.alt} style={{ flex: 1 }} contentFit="cover" transition={dur.change} placeholder={a.photo.thumbhash ? { thumbhash: a.photo.thumbhash } : undefined} />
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
      <View style={{ gap: stack.pair, paddingHorizontal: space[1] }}>
        <Row style={{ justifyContent: "space-between", gap: space[4] }}>
          <T v="titleM" numberOfLines={1} style={{ flex: 1 }}>{name}</T>
          <Row style={{ gap: space[1] }} accessibilityLabel={en.arena.rating(rating(a.rating.avg), a.rating.count)}>
            <Icon name="star" size={16} />
            <T v="label">{rating(a.rating.avg)}</T>
          </Row>
        </Row>
        <Meta a={a} />
      </View>
    </View>
  );
}

export function ArenaCardSkeleton() {
  return (
    <View style={{ gap: space[5] }} aria-hidden>
      <Skeleton height="auto" radius={radius.lg} style={{ aspectRatio: 4 / 3.4 }} />
      <View style={{ gap: space[3], paddingHorizontal: space[1] }}>
        <Skeleton width="62%" height={22} />
        <Skeleton width="44%" height={14} />
      </View>
    </View>
  );
}

function Thumb({ a }: { a: Arena }) {
  return (
    <View style={{ width: 56, height: 56, borderRadius: radius.xs, overflow: "hidden", backgroundColor: c.surface.raised, alignItems: "center", justifyContent: "center" }}>
      {a.photo ? <Image source={photoUri(a.photo.url)} style={{ width: 56, height: 56 }} contentFit="cover" /> : <Icon name="pitch" size={24} color={c.text.secondary} />}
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
        <Meta a={a} />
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
