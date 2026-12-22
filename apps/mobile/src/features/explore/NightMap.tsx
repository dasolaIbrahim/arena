// The night map (tile C, after poster 02): a Black ground (owner, 19 Dec 2026: "yes black"), quiet grey streets, no tiles and no labels. One pin per
// venue, where it is relative to you; venues that would sit on top of each other merge into one cluster pill. Live pins
// pulse; the rest fade when Live now is on.
import { useMemo, useState } from "react";
import { Pressable, StyleSheet, View, type LayoutChangeEvent } from "react-native";
import Svg, { G, Path } from "react-native-svg";
import Animated, { FadeInDown, ReduceMotion, useAnimatedStyle, withTiming } from "react-native-reanimated";
import { MARK_BOX } from "@arena/brand";
import { MapPin, svgA11y } from "@arena/brand/native";
import type { Arena } from "@arena/api";
import { en, statusLine } from "@arena/copy";
import { arenaName } from "@arena/format";
import { Cluster, Press, Skeleton, c, dur, ease, space } from "@arena/ui-native";

/** Where the pin's tip sits inside its own box, as a fraction of the width. */
const TIP_X = (24 - MARK_BOX.x) / MARK_BOX.w;
const PAD = 48;
const LAT_SCALE = Math.cos((6.5 * Math.PI) / 180);
/** The map fits the nearest venues; the rest fall off the edge (the list has them all). */
const FIT_VENUES = 9;
/** Two venue pins closer than this merge into one cluster. */
const MERGE_PX = 44;

export interface Marker { key: string; x: number; y: number; arenas: Arena[]; live: number; rank: number; venue?: string }

/** Streets as in tile C: three heavier curves and six lighter ones, two weights of the same green. */
function Streets() {
  return (
    <Svg style={StyleSheet.absoluteFill} viewBox="0 0 390 844" preserveAspectRatio="xMidYMid slice" {...svgA11y()}>
      <G fill="none" stroke={c.line.default} strokeLinecap="round">
        <G strokeWidth={6}>
          <Path d="M-20 300C120 280 260 330 420 290" />
          <Path d="M132-20C112 200 162 500 122 880" />
          <Path d="M-20 560C100 540 240 600 420 560" />
        </G>
        <G strokeWidth={3} opacity={0.7}>
          <Path d="M262-20C252 250 302 600 272 880" />
          <Path d="M-20 178C140 168 250 198 420 158" />
          <Path d="M40-20C60 300 20 600 50 880" />
          <Path d="M-20 700C160 690 300 730 420 700" />
          <Path d="M342-20C332 300 362 500 352 880" />
          <Path d="M-20 430C120 420 260 450 420 420" />
        </G>
      </G>
    </Svg>
  );
}

/** Projects venues and you into the w × h box (between the top chrome and the bottom controls), nearest first. */
export function useMarkers(arenas: readonly Arena[] | undefined, here: { lat: number; lng: number }, w: number, h: number, top: number, bottom: number) {
  return useMemo(() => {
    const you = { x: w / 2, y: (top + (h - bottom)) / 2 };
    if (!arenas?.length || !w || !h) return { markers: [] as Marker[], you };
    const groups = new Map<string, Arena[]>();
    for (const a of arenas) {
      const k = a.venueName ? a.owner.id : a.id;
      groups.set(k, [...(groups.get(k) ?? []), a]);
    }
    const venues = [...groups.entries()]
      .map(([key, list]) => ({ key, list, lat: list.reduce((s, a) => s + a.location.lat, 0) / list.length, lng: list.reduce((s, a) => s + a.location.lng, 0) / list.length, d: Math.min(...list.map((a) => a.distanceKm ?? 99)) }))
      .sort((p, q) => p.d - q.d);
    const fit = venues.slice(0, FIT_VENUES);
    const lats = [...fit.map((p) => p.lat), here.lat];
    const lngs = [...fit.map((p) => p.lng), here.lng];
    const minLat = Math.min(...lats), maxLat = Math.max(...lats), minLng = Math.min(...lngs), maxLng = Math.max(...lngs);
    const spanX = Math.max(0.004, (maxLng - minLng) * LAT_SCALE);
    const spanY = Math.max(0.004, maxLat - minLat);
    const usableH = h - top - bottom - PAD * 2;
    const k = Math.min((w - PAD * 2) / spanX, usableH / spanY);
    const cx = w / 2, cy = top + PAD + usableH / 2;
    const midLng = (minLng + maxLng) / 2, midLat = (minLat + maxLat) / 2;
    const px = (lng: number) => cx + (lng - midLng) * LAT_SCALE * k;
    const py = (lat: number) => cy - (lat - midLat) * k;
    const markers: Marker[] = [];
    venues.forEach((v) => {
      const x = px(v.lng), y = py(v.lat);
      if (x < PAD / 2 || x > w - PAD / 2 || y < top + PAD / 2 || y > h - bottom) return;
      const near = markers.find((m) => Math.hypot(m.x - x, m.y - y) < MERGE_PX);
      const live = v.list.filter((a) => a.status === "live").length;
      if (near) { near.arenas = [...near.arenas, ...v.list]; near.live += live; near.venue = undefined; return; }
      markers.push({ key: v.key, x, y, arenas: v.list, live, rank: markers.length, venue: v.list[0]!.venueName });
    });
    return { markers, you: { x: px(here.lng), y: py(here.lat) } };
  }, [arenas, here.lat, here.lng, w, h, top, bottom]);
}

function PinMarker({ m, selected, dim, onPress }: { m: Marker; selected: boolean; dim: boolean; onPress: () => void }) {
  const lead = m.arenas.find((a) => a.status === "live") ?? m.arenas[0]!;
  const status = m.live ? "live" : lead.status;
  const size = status === "live" || selected ? 48 : 36;
  const w = (size * MARK_BOX.w) / MARK_BOX.h;
  // The press box is at least 44 × 44 (QA 22 Dec 2026: 31 × 36 pins); the pin sits at its foot so the tip stays on the spot.
  const boxW = Math.max(44, w), boxH = Math.max(44, size);
  const fade = useAnimatedStyle(() => ({ opacity: withTiming(dim ? 0.24 : 1, { duration: dur.change, easing: ease }), transform: [{ scale: withTiming(selected ? 1.15 : 1, { duration: dur.change, easing: ease }) }] }), [dim, selected]);
  const cluster = !m.venue && m.arenas.length > 1;
  const label = m.venue ? `${m.venue}, ${en.core.explore.venue(m.arenas.length)}` : `${arenaName(lead)}, ${statusLine(lead)}`;
  return (
    <Animated.View
      entering={FadeInDown.delay(Math.min(m.rank, 12) * 20).duration(dur.enter).easing(ease).withInitialValues({ opacity: 0, transform: [{ translateY: -space[2] }] }).reduceMotion(ReduceMotion.System)}
      style={[{ position: "absolute", left: cluster ? m.x - 90 : m.x - (boxW - w) / 2 - w * TIP_X, top: cluster ? m.y - 22 : m.y - boxH }, fade]}
    >
      {cluster ? (
        <View style={{ alignItems: "center", width: 180 }}>
          <Cluster count={m.arenas.length} live={m.live} onExpand={onPress} />
        </View>
      ) : (
        <Press onPress={onPress} accessibilityLabel={label} accessibilityState={{ selected }} hitSlop={8} style={{ width: boxW, height: boxH, alignItems: "center", justifyContent: "flex-end" }}>
          <MapPin sport={lead.sport} status={status} size={size} pulse={status === "live"} selected={selected} />
        </Press>
      )}
    </Animated.View>
  );
}

export function NightMap({ markers, you, selected, liveOnly, loading, onSelect, onClear, onSize }: {
  markers: Marker[]; you: { x: number; y: number }; selected?: string; liveOnly: boolean; loading: boolean; onSelect: (m: Marker) => void; onClear: () => void;
  /** The map's own size: pins are placed from it, never from the window. */
  onSize?: (width: number, height: number) => void;
}) {
  const [width, setWidth] = useState(0);
  const onLayout = (e: LayoutChangeEvent) => { const { width: w, height: h } = e.nativeEvent.layout; setWidth(w); onSize?.(w, h); };
  return (
    <View onLayout={onLayout} style={[StyleSheet.absoluteFill, { backgroundColor: c.surface.canvas }]}>
      <Streets />
      <Pressable style={StyleSheet.absoluteFill} onPress={onClear} accessibilityLabel={en.menu.close} />
      {loading && [0.3, 0.55, 0.7, 0.42, 0.62].map((f, i) => (
        <Skeleton key={i} width={12} height={12} radius={6} style={{ position: "absolute", left: f * width, top: 260 + ((i * 97) % 300) }} />
      ))}
      <View accessibilityRole="image" pointerEvents="none" accessibilityLabel={en.core.explore.you} style={{ position: "absolute", left: you.x - 12, top: you.y - 12, width: 24, height: 24, borderRadius: 12, backgroundColor: c.surface.selected, alignItems: "center", justifyContent: "center" }}>
        <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: c.text.primary }} />
      </View>
      {markers.map((m) => (
        <PinMarker key={m.key} m={m} selected={selected === m.key} dim={liveOnly && m.live === 0} onPress={() => onSelect(m)} />
      ))}
    </View>
  );
}
