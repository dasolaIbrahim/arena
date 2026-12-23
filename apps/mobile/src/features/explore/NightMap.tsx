// The night map (tile C, after poster 02): a Black ground (owner, 19 Dec 2026: "yes black"), quiet grey streets, no tiles and no labels. One pin per
// venue, where it is relative to you; venues that would sit on top of each other (on screen, at the current zoom) merge into one cluster pill. Live
// pins pulse; the rest fade when Live now is on.
// You can move it (owner, 23 Dec 2026: "swipe, pinch, and expand the map"): drag to pan with momentum, pinch to zoom about the fingers, double-tap to
// zoom in a step toward the tap, two-finger tap to zoom out; on the web the wheel and the trackpad pinch zoom. Pins, chips and the "you" dot keep
// their screen size: only their places move. Zooming in splits clusters into pins, zooming out merges them back.
import { useCallback, useEffect, useImperativeHandle, useMemo, useRef, useState, type Ref } from "react";
import { AccessibilityInfo, Platform, Pressable, StyleSheet, View, findNodeHandle, type LayoutChangeEvent } from "react-native";
import Svg, { G, Path } from "react-native-svg";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Animated, { FadeIn, FadeOut, Keyframe, ReduceMotion, cancelAnimation, runOnJS, useAnimatedReaction, useAnimatedStyle, useReducedMotion, useSharedValue, withDecay, withSpring, withTiming, type SharedValue } from "react-native-reanimated";
import { MARK_BOX } from "@arena/brand";
import { MapPin, svgA11y } from "@arena/brand/native";
import type { Arena } from "@arena/api";
import { en, statusLine } from "@arena/copy";
import { arenaName } from "@arena/format";
import { Cluster, Press, Skeleton, c, dur, ease, space, spring } from "@arena/ui-native";

/** Where the pin's tip sits inside its own box, as a fraction of the width. */
const TIP_X = (24 - MARK_BOX.x) / MARK_BOX.w;
const PAD = 48;
const LAT_SCALE = Math.cos((6.5 * Math.PI) / 180);
/** The map fits the nearest venues; the rest fall off the edge (the list has them all). */
const FIT_VENUES = 9;
/** Two venue pins closer than this many screen points, at the current zoom, merge into one cluster. */
const MERGE_PX = 44;
/** How far in the map zooms (1 is the whole city fitted to the screen). The zoom-out limit is the whole city, never smaller than half. */
const MAX_ZOOM = 3;
const MIN_ZOOM_FLOOR = 0.5;
/** Pinched past a zoom limit it gives only this fraction of the finger's change, then springs back on release. */
const ZOOM_RESIST = 0.3;
/** Dragged past the city's edge it follows this fraction of the finger, and at most EDGE_GIVE points out. */
const EDGE_RESIST = 0.3;
const EDGE_GIVE = 60;
/** Cluster merges are re-worked every quarter of an octave of zoom (about 19%), live while pinching. */
const BUCKETS_PER_OCTAVE = 4;

/** What the screen can ask of the map: put the keyboard or screen-reader focus back on a pin (when its card is put away), or the whole city back. */
export interface MapHandle { focusPin: (key: string) => void; recentre: () => void }

/** `venues` is how many venues the marker stands for (a cluster of venues, or one). */
export interface Marker { key: string; x: number; y: number; arenas: Arena[]; live: number; rank: number; venue?: string; venues: number }
/** The city's edges in the map's own (zoom 1) coordinates: every venue and you, a margin round them, and at least the screen. */
export interface Bounds { x0: number; y0: number; x1: number; y1: number }

/**
 * Streets as in tile C: three heavier curves and six lighter ones, two weights of the same green. Tiled 3 × 3 so there are
 * streets wherever the map is moved or zoomed out to. The layer scales with the camera, so the strokes are drawn at 1 / zoom
 * (zoom being the camera's last quarter-octave step): the roads stay as thin on screen as at the start, within a tenth.
 */
function Streets({ w, h, zoom }: { w: number; h: number; zoom: number }) {
  const tiles = [-1, 0, 1].flatMap((i) => [-1, 0, 1].map((j) => [i, j] as const));
  return (
    <Svg style={{ position: "absolute", left: -w, top: -h, width: 3 * w, height: 3 * h }} viewBox="-390 -844 1170 2532" preserveAspectRatio="xMidYMid slice" {...svgA11y()}>
      <G fill="none" stroke={c.line.default} strokeLinecap="round">
        {tiles.map(([i, j]) => (
          <G key={`${i}${j}`} transform={`translate(${i * 390} ${j * 844})`}>
            <G strokeWidth={6 / zoom}>
              <Path d="M-20 300C120 280 260 330 420 290" />
              <Path d="M132-20C112 200 162 500 122 880" />
              <Path d="M-20 560C100 540 240 600 420 560" />
            </G>
            <G strokeWidth={3 / zoom} opacity={0.7}>
              <Path d="M262-20C252 250 302 600 272 880" />
              <Path d="M-20 178C140 168 250 198 420 158" />
              <Path d="M40-20C60 300 20 600 50 880" />
              <Path d="M-20 700C160 690 300 730 420 700" />
              <Path d="M342-20C332 300 362 500 352 880" />
              <Path d="M-20 430C120 420 260 450 420 420" />
            </G>
          </G>
        ))}
      </G>
    </Svg>
  );
}

/**
 * Projects venues and you into the w × h box (between the top chrome and the bottom controls), nearest first, and merges venues that
 * would sit within MERGE_PX of each other *on screen* at this zoom: a cluster's place is the middle of its venues and its key is theirs
 * joined, so zooming in or out gives the pins that appear and leave a key of their own. Venues past the first screen are kept: pan to them.
 */
export function useMarkers(arenas: readonly Arena[] | undefined, here: { lat: number; lng: number }, w: number, h: number, top: number, bottom: number, zoom = 1) {
  // The projection and the city's edges do not depend on the zoom, so pinching never changes them (and never re-settles the camera).
  const world = useMemo(() => {
    const you = { x: w / 2, y: (top + (h - bottom)) / 2 };
    const home: Bounds = { x0: 0, y0: 0, x1: w, y1: h };
    if (!arenas?.length || !w || !h) return { venues: [] as Venue[], you, bounds: home };
    const groups = new Map<string, Arena[]>();
    for (const a of arenas) {
      const k = a.venueName ? a.owner.id : a.id;
      groups.set(k, [...(groups.get(k) ?? []), a]);
    }
    const sorted = [...groups.entries()]
      .map(([key, list]) => ({ key, list, lat: list.reduce((s, a) => s + a.location.lat, 0) / list.length, lng: list.reduce((s, a) => s + a.location.lng, 0) / list.length, d: Math.min(...list.map((a) => a.distanceKm ?? 99)) }))
      .sort((p, q) => p.d - q.d);
    const fit = sorted.slice(0, FIT_VENUES);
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
    const bounds: Bounds = { ...home };
    const grow = (x: number, y: number) => {
      bounds.x0 = Math.min(bounds.x0, x - PAD); bounds.x1 = Math.max(bounds.x1, x + PAD);
      bounds.y0 = Math.min(bounds.y0, y - PAD); bounds.y1 = Math.max(bounds.y1, y + PAD);
    };
    const youAt = { x: px(here.lng), y: py(here.lat) };
    grow(youAt.x, youAt.y);
    const venues = sorted.map((v): Venue => { const x = px(v.lng), y = py(v.lat); grow(x, y); return { key: v.key, x, y, list: v.list, live: v.list.filter((a) => a.status === "live").length }; });
    return { venues, you: youAt, bounds };
  }, [arenas, here.lat, here.lng, w, h, top, bottom]);

  // Venues that would sit within MERGE_PX of each other on screen at this zoom merge: a cluster's place is the middle of its venues and its
  // key is theirs joined, so the pins that appear and leave as you zoom each have a key of their own.
  const markers = useMemo(() => {
    const out: Marker[] = [];
    const reach = MERGE_PX / zoom;
    for (const v of world.venues) {
      const near = out.find((m) => Math.hypot(m.x - v.x, m.y - v.y) < reach);
      if (near) {
        near.x = (near.x * near.venues + v.x) / (near.venues + 1);
        near.y = (near.y * near.venues + v.y) / (near.venues + 1);
        near.venues += 1; near.key = `${near.key}+${v.key}`; near.arenas = [...near.arenas, ...v.list]; near.live += v.live; near.venue = undefined;
        continue;
      }
      out.push({ key: v.key, x: v.x, y: v.y, arenas: v.list, live: v.live, rank: out.length, venue: v.list[0]!.venueName, venues: 1 });
    }
    return out;
  }, [world.venues, zoom]);

  return { markers, you: world.you, bounds: world.bounds };
}
interface Venue { key: string; x: number; y: number; list: Arena[]; live: number }

// ── The camera ───────────────────────────────────────────────────────────────────────────────────────────────────────
// A point of the map at (x, y) is on screen at c + (x − c)·k + t, c being the middle of the box: `k` the zoom, `t` the
// shift. Three shared values, moved on the UI thread by the gestures; every pin, the "you" dot and the streets read them.

function clampTo(v: number, lo: number, hi: number) {
  "worklet";
  return Math.min(hi, Math.max(lo, v));
}
/** The shifts that keep the city's edges [lo, hi] (map coordinates) on or outside the screen edges at zoom k; a city smaller than the screen sits centred. */
function reach(lo: number, hi: number, size: number, k: number) {
  "worklet";
  const mid = size / 2;
  const a = mid - k * (hi - mid);
  const b = k * (mid - lo) - mid;
  return a > b ? { lo: (a + b) / 2, hi: (a + b) / 2 } : { lo: a, hi: b };
}
/** The shift that keeps the map point under the finger at `f` still while the zoom goes from k0 to k1. */
function anchored(k0: number, t0: number, f: number, size: number, k1: number) {
  "worklet";
  return (f - size / 2) - (f - size / 2 - t0) * (k1 / k0);
}
/** Dragging past an edge follows only part of the finger, and gives at most EDGE_GIVE. */
function rubber(t: number, d: number, lo: number, hi: number) {
  "worklet";
  const step = (t + d < lo && d < 0) || (t + d > hi && d > 0) ? d * EDGE_RESIST : d;
  return clampTo(t + step, lo - EDGE_GIVE, hi + EDGE_GIVE);
}

interface Camera { k: SharedValue<number>; tx: SharedValue<number>; ty: SharedValue<number>; w: number; h: number }

/** The gestures, the wheel, and what the screen needs to know of the camera (the zoom step, whether the map is away from home). */
function useCamera(w: number, h: number, bounds: Bounds, onBucket: (b: number) => void, onAway: (away: boolean) => void, moved: (on: boolean) => void) {
  const still = useReducedMotion();
  const k = useSharedValue(1), tx = useSharedValue(0), ty = useSharedValue(0);
  const fx = useSharedValue(0), fy = useSharedValue(0);
  const box = useSharedValue<Bounds>(bounds);
  useEffect(() => {
    box.value = bounds;
    // Data or filters changed the city: settle back inside it.
    const kk = k.value;
    const rx = reach(bounds.x0, bounds.x1, w, kk), ry = reach(bounds.y0, bounds.y1, h, kk);
    // Only when it is outside: assigning would stop a glide or a spring that is running.
    if (tx.value < rx.lo || tx.value > rx.hi) tx.value = clampTo(tx.value, rx.lo, rx.hi);
    if (ty.value < ry.lo || ty.value > ry.hi) ty.value = clampTo(ty.value, ry.lo, ry.hi);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bounds, w, h]);

  /** Zoom-out limit: the whole city on screen, never under half. */
  const zmin = () => {
    "worklet";
    const b = box.value;
    return clampTo(Math.min(w / (b.x1 - b.x0), h / (b.y1 - b.y0)), MIN_ZOOM_FLOOR, 1);
  };
  /** Move the camera to zoom kT about the screen point (x, y), kept inside the city. */
  const aim = (kT: number, x: number, y: number) => {
    "worklet";
    const b = box.value, k0 = k.value;
    const rx = reach(b.x0, b.x1, w, kT), ry = reach(b.y0, b.y1, h, kT);
    return { k: kT, x: clampTo(anchored(k0, tx.value, x, w, kT), rx.lo, rx.hi), y: clampTo(anchored(k0, ty.value, y, h, kT), ry.lo, ry.hi) };
  };
  /** A zoom step or the way home: 250 ms on the one easing, a jump under reduce motion. */
  const glide = (to: { k: number; x: number; y: number }, ms: number = dur.change) => {
    "worklet";
    const cfg = { duration: ms, easing: ease, reduceMotion: ReduceMotion.System };
    k.value = withTiming(to.k, cfg); tx.value = withTiming(to.x, cfg); ty.value = withTiming(to.y, cfg);
  };

  // Past a zoom limit, or an edge, the finger let go: back inside on the critically damped drag spring, no bounce.
  const settleZoom = () => {
    "worklet";
    const b = box.value;
    const kT = clampTo(k.value, zmin(), MAX_ZOOM);
    const to = aim(kT, fx.value, fy.value);
    const rx = reach(b.x0, b.x1, w, kT), ry = reach(b.y0, b.y1, h, kT);
    const x = clampTo(kT === k.value ? tx.value : to.x, rx.lo, rx.hi), y = clampTo(kT === k.value ? ty.value : to.y, ry.lo, ry.hi);
    if (kT !== k.value) k.value = withSpring(kT, spring(0));
    if (x !== tx.value) tx.value = withSpring(x, spring(0));
    if (y !== ty.value) ty.value = withSpring(y, spring(0));
  };

  const gesture = useMemo(() => {
    const pan = Gesture.Pan()
      .maxPointers(1)
      .minDistance(6)
      .onBegin(() => { cancelAnimation(tx); cancelAnimation(ty); })
      .onStart(() => { runOnJS(moved)(true); })
      .onChange((e) => {
        const b = box.value;
        const rx = reach(b.x0, b.x1, w, k.value), ry = reach(b.y0, b.y1, h, k.value);
        tx.value = rubber(tx.value, e.changeX, rx.lo, rx.hi);
        ty.value = rubber(ty.value, e.changeY, ry.lo, ry.hi);
      })
      .onEnd((e) => {
        const b = box.value;
        const rx = reach(b.x0, b.x1, w, k.value), ry = reach(b.y0, b.y1, h, k.value);
        // Inside the city it coasts on its release speed and stops at the edge; past the edge it springs back, carrying the speed.
        if (tx.value < rx.lo || tx.value > rx.hi) tx.value = withSpring(clampTo(tx.value, rx.lo, rx.hi), spring(e.velocityX));
        else if (!still) tx.value = withDecay({ velocity: e.velocityX, deceleration: 0.996, clamp: [rx.lo, rx.hi] });
        if (ty.value < ry.lo || ty.value > ry.hi) ty.value = withSpring(clampTo(ty.value, ry.lo, ry.hi), spring(e.velocityY));
        else if (!still) ty.value = withDecay({ velocity: e.velocityY, deceleration: 0.996, clamp: [ry.lo, ry.hi] });
      })
      .onFinalize(() => { runOnJS(moved)(false); });

    const pinch = Gesture.Pinch()
      .onStart((e) => {
        cancelAnimation(k); cancelAnimation(tx); cancelAnimation(ty);
        fx.value = e.focalX; fy.value = e.focalY;
        runOnJS(moved)(true);
      })
      .onChange((e) => {
        const k0 = k.value, lo = zmin();
        // Past a zoom limit the fingers move the map only a little.
        const ch = (k0 >= MAX_ZOOM && e.scaleChange > 1) || (k0 <= lo && e.scaleChange < 1) ? Math.pow(e.scaleChange, ZOOM_RESIST) : e.scaleChange;
        const k1 = clampTo(k0 * ch, lo * 0.8, MAX_ZOOM * 1.25);
        const b = box.value;
        const rx = reach(b.x0, b.x1, w, k1), ry = reach(b.y0, b.y1, h, k1);
        // The point that was under the fingers' middle stays under it, and a moving middle pans.
        const nx = (e.focalX - w / 2) - (fx.value - w / 2 - tx.value) * (k1 / k0);
        const ny = (e.focalY - h / 2) - (fy.value - h / 2 - ty.value) * (k1 / k0);
        k.value = k1;
        tx.value = clampTo(nx, rx.lo - EDGE_GIVE, rx.hi + EDGE_GIVE);
        ty.value = clampTo(ny, ry.lo - EDGE_GIVE, ry.hi + EDGE_GIVE);
        fx.value = e.focalX; fy.value = e.focalY;
      })
      .onEnd(() => { settleZoom(); })
      .onFinalize(() => { runOnJS(moved)(false); });

    // Double-tap: one step in, toward the tap. Two fingers tapped together: one step out.
    const twice = Gesture.Tap().numberOfTaps(2).maxDuration(300).onEnd((e, ok) => {
      if (ok && k.value < MAX_ZOOM - 0.01) glide(aim(Math.min(MAX_ZOOM, k.value * 2), e.x, e.y));
    });
    const two = Gesture.Tap().minPointers(2).maxDuration(300).onEnd((e, ok) => {
      if (ok && k.value > zmin() + 0.01) glide(aim(Math.max(zmin(), k.value / 2), e.x, e.y));
    });
    return Gesture.Simultaneous(pan, pinch, twice, two);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [w, h, still]);

  // The web has no fingers: the wheel and the trackpad pinch (which arrives as ctrl + wheel) zoom about the cursor.
  const goal = useRef({ k: 1, x: 0, y: 0, at: 0 });
  const wheel = useCallback((f: number, x: number, y: number) => {
    const now = performance.now();
    const live = now - goal.current.at < 220;
    const k0 = live ? goal.current.k : k.value, t0x = live ? goal.current.x : tx.value, t0y = live ? goal.current.y : ty.value;
    const kT = clampTo(k0 * f, zmin(), MAX_ZOOM);
    const b = box.value;
    const rx = reach(b.x0, b.x1, w, kT), ry = reach(b.y0, b.y1, h, kT);
    const to = { k: kT, x: clampTo(anchored(k0, t0x, x, w, kT), rx.lo, rx.hi), y: clampTo(anchored(k0, t0y, y, h, kT), ry.lo, ry.hi) };
    goal.current = { ...to, at: now };
    glide(to, dur.feedback);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [w, h]);

  const home = useCallback(() => { glide({ k: 1, x: 0, y: 0 }, dur.enter); goal.current.at = 0; /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, []);

  useAnimatedReaction(() => Math.round(Math.log2(k.value) * BUCKETS_PER_OCTAVE), (b, prev) => { if (b !== prev) runOnJS(onBucket)(b); }, []);
  useAnimatedReaction(() => Math.abs(k.value - 1) > 0.03 || Math.abs(tx.value) > 6 || Math.abs(ty.value) > 6, (now, prev) => { if (now !== prev) runOnJS(onAway)(now); }, []);

  return { cam: { k, tx, ty, w, h } as Camera, gesture, wheel, home };
}

/** Pins arrive and leave as clusters merge and split: a fade and a small scale in place, 250 ms in and 150 ms out on the one easing. Under reduce motion, a fade alone. */
const popOut = new Keyframe({ 0: { opacity: 1, transform: [{ scale: 1 }] }, 100: { opacity: 0, transform: [{ scale: 0.8 }], easing: ease } }).duration(dur.feedback);
function popIn(delay: number) {
  return new Keyframe({ 0: { opacity: 0, transform: [{ scale: 0.8 }] }, 100: { opacity: 1, transform: [{ scale: 1 }], easing: ease } }).duration(dur.change).delay(delay);
}

function PinMarker({ m, cam, selected, dim, onPress, pinRef, stagger }: { m: Marker; cam: Camera; selected: boolean; dim: boolean; onPress: () => void; pinRef: (el: View | null) => void; stagger: boolean }) {
  const still = useReducedMotion();
  const lead = m.arenas.find((a) => a.status === "live") ?? m.arenas[0]!;
  const status = m.live ? "live" : lead.status;
  const size = status === "live" || selected ? 48 : 36;
  const w = (size * MARK_BOX.w) / MARK_BOX.h;
  // The press box is at least 44 × 44 (QA 22 Dec 2026: 31 × 36 pins); the pin sits at its foot so the tip stays on the spot.
  const boxW = Math.max(44, w), boxH = Math.max(44, size);
  const cluster = !m.venue && m.arenas.length > 1;
  const offX = cluster ? -90 : -((boxW - w) / 2) - w * TIP_X, offY = cluster ? -22 : -boxH;
  // Where it is moves with the camera; how big it is does not.
  const place = useAnimatedStyle(() => ({
    transform: [
      { translateX: cam.w / 2 + (m.x - cam.w / 2) * cam.k.value + cam.tx.value + offX },
      { translateY: cam.h / 2 + (m.y - cam.h / 2) * cam.k.value + cam.ty.value + offY },
    ],
  }), [m.x, m.y, offX, offY, cam.w, cam.h]);
  const fade = useAnimatedStyle(() => ({ opacity: withTiming(dim ? 0.24 : 1, { duration: dur.change, easing: ease }), transform: [{ scale: withTiming(selected ? 1.15 : 1, { duration: dur.change, easing: ease }) }] }), [dim, selected]);
  const label = m.venue ? `${m.venue}, ${en.core.explore.venue(m.arenas.length)}` : `${arenaName(lead)}, ${statusLine(lead)}`;
  const entering = still ? FadeIn.duration(dur.feedback).easing(ease).reduceMotion(ReduceMotion.Never) : popIn(stagger ? Math.min(m.rank, 12) * 20 : 0).reduceMotion(ReduceMotion.System);
  const exiting = still ? FadeOut.duration(dur.feedback).easing(ease).reduceMotion(ReduceMotion.Never) : popOut;
  return (
    <Animated.View style={[{ position: "absolute", left: 0, top: 0 }, place]}>
      <Animated.View entering={entering} exiting={exiting}>
        <Animated.View style={fade}>
          {cluster ? (
            <View style={{ alignItems: "center", width: 180 }}>
              <Cluster count={m.arenas.length} live={m.live} onExpand={onPress} focusRef={pinRef} />
            </View>
          ) : (
            <Press onPress={onPress} accessibilityLabel={label} accessibilityState={{ selected }} hitSlop={8} style={{ width: boxW, height: boxH, alignItems: "center", justifyContent: "flex-end" }} {...{ ref: pinRef }}>
              <MapPin sport={lead.sport} status={status} size={size} pulse={status === "live"} selected={selected} />
            </Press>
          )}
        </Animated.View>
      </Animated.View>
    </Animated.View>
  );
}

export function NightMap({ markers, you, bounds, selected, liveOnly, loading, onSelect, onClear, onSize, onZoom, onAway, ref }: {
  markers: Marker[]; you: { x: number; y: number }; bounds: Bounds; selected?: string; liveOnly: boolean; loading: boolean; onSelect: (m: Marker) => void; onClear: () => void; ref?: Ref<MapHandle>;
  /** The map's own size: pins are placed from it, never from the window. */
  onSize?: (width: number, height: number) => void;
  /** The zoom the clusters should be worked at, as it changes (a step every quarter octave). */
  onZoom?: (zoom: number) => void;
  /** Whether the map is moved or zoomed away from the whole-city view (so the screen can offer the way back). */
  onAway?: (away: boolean) => void;
}) {
  const [size, setSize] = useState({ w: 0, h: 0 });
  const onLayout = (e: LayoutChangeEvent) => { const { width: w, height: h } = e.nativeEvent.layout; setSize({ w, h }); onSize?.(w, h); };
  const pins = useRef(new Map<string, View>());
  const root = useRef<HTMLElement | null>(null);
  // A drag that began on a pin, or ends over one, is not a tap on it.
  const busy = useRef(false);
  const idle = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const moved = useCallback((on: boolean) => {
    if (idle.current) clearTimeout(idle.current);
    if (on) busy.current = true;
    else idle.current = setTimeout(() => { busy.current = false; }, 160);
  }, []);
  const [step, setStep] = useState(1);
  const { cam, gesture, wheel, home } = useCamera(size.w, size.h, bounds, useCallback((b: number) => { const z = 2 ** (b / BUCKETS_PER_OCTAVE); setStep(z); onZoom?.(z); }, [onZoom]), useCallback((a: boolean) => onAway?.(a), [onAway]), moved);

  useImperativeHandle(ref, () => ({
    focusPin(key) {
      const el = pins.current.get(key);
      if (!el) return;
      // On the web a pin takes focus (its ring shows for keyboard users only); on a phone only a screen reader is moved.
      if (Platform.OS === "web") (el as unknown as HTMLElement).focus?.();
      else void AccessibilityInfo.isScreenReaderEnabled().then((on) => { const h = on ? findNodeHandle(el) : null; if (h) AccessibilityInfo.setAccessibilityFocus(h); });
    },
    recentre: home,
  }), [home]);

  useEffect(() => {
    if (Platform.OS !== "web") return;
    const el = root.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const r = el.getBoundingClientRect();
      const dy = Math.max(-60, Math.min(60, e.deltaMode === 1 ? e.deltaY * 16 : e.deltaY));
      wheel(Math.exp(-dy * (e.ctrlKey ? 0.012 : 0.003)), e.clientX - r.left, e.clientY - r.top);
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, [wheel]);

  const streets = useAnimatedStyle(() => ({ transform: [{ translateX: cam.tx.value }, { translateY: cam.ty.value }, { scale: cam.k.value }] }));
  const here = useAnimatedStyle(() => ({
    transform: [
      { translateX: cam.w / 2 + (you.x - cam.w / 2) * cam.k.value + cam.tx.value - 12 },
      { translateY: cam.h / 2 + (you.y - cam.h / 2) * cam.k.value + cam.ty.value - 12 },
    ],
  }), [you.x, you.y, cam.w, cam.h]);
  // Markers settle in as the first screen draws; later ones (a zoom splitting a cluster) come in at once.
  const first = useRef(true);
  useEffect(() => { if (markers.length) { const t = setTimeout(() => { first.current = false; }, 900); return () => clearTimeout(t); } }, [markers.length > 0]);

  return (
    <View ref={root as never} onLayout={onLayout} style={[StyleSheet.absoluteFill, { backgroundColor: c.surface.canvas }]}>
      <GestureDetector gesture={gesture}>
        <View collapsable={false} style={StyleSheet.absoluteFill}>
          <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, streets]}>
            <Streets w={size.w} h={size.h} zoom={step} />
          </Animated.View>
          {/* Tap the empty map to put the card away. It is a control for a screen reader only while a card is up. */}
          <Pressable style={StyleSheet.absoluteFill} onPress={() => { if (!busy.current) onClear(); }} accessible={selected !== undefined} tabIndex={-1} accessibilityLabel={en.core.explore.closeCard} />
          {loading && [0.3, 0.55, 0.7, 0.42, 0.62].map((f, i) => (
            <Skeleton key={i} width={12} height={12} radius={6} style={{ position: "absolute", left: f * size.w, top: 260 + ((i * 97) % 300) }} />
          ))}
          <Animated.View accessibilityRole="image" pointerEvents="none" accessibilityLabel={en.core.explore.you} style={[{ position: "absolute", left: 0, top: 0, width: 24, height: 24, borderRadius: 12, backgroundColor: c.surface.selected, alignItems: "center", justifyContent: "center" }, here]}>
            <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: c.text.primary }} />
          </Animated.View>
          {markers.map((m) => (
            <PinMarker key={m.key} m={m} cam={cam} selected={selected === m.key} dim={liveOnly && m.live === 0} stagger={first.current} onPress={() => { if (!busy.current) onSelect(m); }}
              pinRef={(el) => { if (el) pins.current.set(m.key, el); else pins.current.delete(m.key); }} />
          ))}
        </View>
      </GestureDetector>
    </View>
  );
}
