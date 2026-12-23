// The pitch-side board: Home's Sponsored section (owner, 23 Dec 2026: "add a sponsored section just like the top rated
// section, the sponsored should have its own unique animation"). The Top rated card, one paid arena in one full-width
// slot, and the paid arenas take turns in it the way the perimeter boards round a pitch turn: the card rolls up in a
// clipped window (translateY and opacity, 400 ms, the one easing), and a hairline under the title fills to show the time
// to the next. Spec: docs/screens/sponsored.md §10. Timing: tokens motion.board (+ the 400 ms `enter` duration).
//
// How it moves. One linear clock (ms) runs through the cards once; the roll and the hairline are drawn from it with the
// brand easing on the UI thread, so a pause is only "stop the clock". A swipe takes the board by hand: the cards follow
// the finger sideways and let go on the critically damped drag spring, carrying the release velocity. Transform and
// opacity only. No gradient: the photo has no scrim, and the words sit on the card's own surface.
//
// When it stops (WCAG 2.2.2). It goes once through the arenas, then rests on the first. It pauses while a finger is on
// it or the pointer is over it, while it is off screen, while another screen is on top and while the app is in the
// background. The Pause button stops it and a swipe or a dot takes it over for good. Under reduce motion, save-data or
// on a weak phone it never starts: a swipe or a dot changes the card with a 150 ms cross-fade (no travel), and the
// hairline and Pause have nothing to do, so they are not drawn.
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AppState, Platform, View, type LayoutChangeEvent } from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Animated, { Easing, cancelAnimation, runOnJS, useAnimatedReaction, useAnimatedStyle, useSharedValue, withSpring, withTiming, type SharedValue } from "react-native-reanimated";
import { useIsFocused } from "expo-router";
import type { Arena } from "@arena/api";
import { en } from "@arena/copy";
import type { SponsoredListing } from "@arena/mocks";
import { border } from "@arena/tokens";
import { Icon, Press, Skeleton, T, c, dur, ease, motion, radius, space, spring, stack, useOnScreen, useSponsoredStill, type ViewRef } from "@arena/ui-native";
import { FeatureArenaFace, ShelfTitle } from "@/features/home/gallery";

export interface BoardItem { listing: SponsoredListing; arena: Arena }

const DWELL = motion.board.dwell;
/** The roll to the next card: the 400 ms `enter` duration. */
const ROLL = dur.enter;
const STEP = DWELL + ROLL;
const brand = Easing.bezierFn(...motion.easing.brand);
const linear = Easing.bezier(...motion.easing.linear);
const TARGET = 44;
const DOT = space[2];
const PILL = space[5];

// ── The clock → where the board is ─────────────────────────────────────────────────────────────────────────────────
// Cards are numbered 0..n-1. `pos` is the card on show as a fractional number: 1 is the second card, 1.5 is halfway
// through the roll from the second to the third. The auto clock starts at `base` and ends back on it (one full cycle).

/** How far through the cards the clock has come: whole while a card is held, a fraction while it rolls. */
function autoPos(t: number, n: number) {
  "worklet";
  if (t >= n * STEP) return n;
  const k = Math.floor(t / STEP);
  const w = t - k * STEP;
  return w <= DWELL ? k : k + brand((w - DWELL) / ROLL);
}

/** The hairline: fills over the hold, drains over the roll (the line is empty again as the next card lands). */
function autoFill(t: number, n: number) {
  "worklet";
  if (t >= n * STEP) return 0;
  const w = t % STEP;
  return w <= DWELL ? w / DWELL : 1 - brand((w - DWELL) / ROLL);
}

/** Where card `k` sits from the card on show, the short way round: 0 is on show, ±1 is one card off either side. */
function offset(k: number, pos: number, n: number) {
  "worklet";
  const d = k - pos;
  return d - n * Math.round(d / n);
}

const wrap = (i: number, n: number) => {
  "worklet";
  return ((i % n) + n) % n;
};

interface Rig {
  n: number;
  /** The auto clock in ms, 0 to n × STEP, linear. */
  clock: SharedValue<number>;
  /** The card the clock's cycle starts and ends on. */
  base: SharedValue<number>;
  /** Where the hand has put the board, in cards, once the clock is not in charge. */
  hand: SharedValue<number>;
  /** 1 when the hand is in charge (a swipe, a dot, a held frame in the kit), 0 while the clock is. */
  manual: SharedValue<number>;
  /** 0: the board rolls up (the clock, the dots). 1: it slides sideways (the finger). */
  axis: SharedValue<number>;
  /** The hairline held at one fill for the kit's frames; below 0 it follows the clock. */
  pinFill: SharedValue<number>;
  w: SharedValue<number>;
  h: SharedValue<number>;
}

function posOf(r: Rig) {
  "worklet";
  return r.manual.get() ? r.hand.get() : r.base.get() + autoPos(r.clock.get(), r.n);
}

// ── Is the app in front? ───────────────────────────────────────────────────────────────────────────────────────────
function useAwake() {
  const [on, setOn] = useState(() => (Platform.OS === "web" ? typeof document === "undefined" || document.visibilityState !== "hidden" : AppState.currentState === "active"));
  useEffect(() => {
    if (Platform.OS === "web") {
      const f = () => setOn(document.visibilityState !== "hidden");
      document.addEventListener("visibilitychange", f);
      return () => document.removeEventListener("visibilitychange", f);
    }
    const sub = AppState.addEventListener("change", (s) => setOn(s === "active"));
    return () => sub.remove();
  }, []);
  return on;
}

/** Keyboard focus only: a click leaves focus on the button, which must not hold the board for good. Native has no keyboard here. */
const keyFocus = (e: unknown) => {
  const t = (e as { target?: { matches?: (q: string) => boolean } } | undefined)?.target;
  try { return Platform.OS === "web" && !!t?.matches?.(":focus-visible"); } catch { return false; }
};

// ── Parts ──────────────────────────────────────────────────────────────────────────────────────────────────────────
/** One paid arena in the window: the Top rated card's face with the paid line, placed by how far it is from the card on show. */
function Layer({ k, item, rig, fade, minH, onHeight }: { k: number; item: BoardItem; rig: Rig; fade: boolean; minH: number; onHeight: (h: number) => void }) {
  const { n, axis, w, h } = rig;
  const look = useAnimatedStyle(() => {
    const d = offset(k, posOf(rig), n);
    const a = Math.abs(d);
    const opacity = a >= 1 ? 0 : 1 - a;
    // Reduce motion: the cards stay put and cross-fade; otherwise the board rolls up, or slides with the finger.
    if (fade) return { opacity };
    return { opacity, transform: [{ translateX: axis.get() * d * w.get() }, { translateY: (1 - axis.get()) * d * h.get() }] };
  });
  const l = item.listing;
  return (
    <Animated.View pointerEvents="none" style={[{ position: "absolute", top: 0, left: 0, right: 0 }, look]}>
      <FeatureArenaFace arena={item.arena} sponsor={{ offer: l.offer, action: en.sponsored.action[l.action] }} style={{ minHeight: minH }}
        onLayout={(e) => onHeight(Math.ceil(e.nativeEvent.layout.height))} />
    </Animated.View>
  );
}

/** One dot: a small circle, and the card on show is a longer pill that fades in over it (shape as well as brightness). */
function Dot({ k, rig, label, onPress, onFocus, onBlur }: { k: number; rig: Rig; label: string; onPress: () => void; onFocus: (e: unknown) => void; onBlur: () => void }) {
  const { n } = rig;
  const pill = useAnimatedStyle(() => ({ opacity: Math.max(0, 1 - Math.abs(offset(k, posOf(rig), n))) }));
  const dot = useAnimatedStyle(() => ({ opacity: Math.min(1, Math.abs(offset(k, posOf(rig), n))) }));
  return (
    <Press onPress={onPress} onFocus={onFocus} onBlur={onBlur} accessibilityLabel={label} hitSlop={0}
      style={{ width: TARGET, height: TARGET, alignItems: "center", justifyContent: "center" }}>
      <Animated.View style={[{ position: "absolute", width: DOT, height: DOT, borderRadius: radius.pill, backgroundColor: c.text.secondary }, dot]} />
      <Animated.View style={[{ position: "absolute", width: PILL, height: DOT, borderRadius: radius.pill, backgroundColor: c.text.primary }, pill]} />
    </Press>
  );
}

/** The hairline under the title: fills over the hold, so you can see when the next arena comes. A transform, never a width. */
function Hairline({ rig }: { rig: Rig }) {
  const { n, clock, manual, pinFill } = rig;
  const line = useSharedValue(0);
  const fill = useAnimatedStyle(() => {
    const f = pinFill.get() >= 0 ? pinFill.get() : manual.get() ? 0 : autoFill(clock.get(), n);
    return { transform: [{ translateX: (f - 1) * line.get() }] };
  });
  return (
    <View aria-hidden onLayout={(e: LayoutChangeEvent) => line.set(e.nativeEvent.layout.width)}
      style={{ height: border.strong, overflow: "hidden", backgroundColor: c.line.default }}>
      <Animated.View style={[{ height: border.strong, backgroundColor: c.text.secondary }, fill]} />
    </View>
  );
}

/** A card-shaped placeholder while the arenas load (a title and the card, still in their place). */
export function SponsoredBoardSkeleton({ title }: { title: string }) {
  return (
    <View style={{ gap: stack.item }} aria-busy>
      <ShelfTitle title={title} />
      <View style={{ borderRadius: radius.lg, borderCurve: "continuous", overflow: "hidden", backgroundColor: c.surface.raised }}>
        <View style={{ aspectRatio: 4 / 3 }}><Skeleton height="100%" radius={0} /></View>
        <View style={{ padding: space[5], gap: space[3] }}>
          <Skeleton height={space[10]} width="72%" />
          <Skeleton height={space[4]} width="56%" />
          <Skeleton height={space[5]} width="84%" />
        </View>
      </View>
    </View>
  );
}

// ── The board ──────────────────────────────────────────────────────────────────────────────────────────────────────
export interface SponsoredBoardProps {
  items: readonly BoardItem[];
  title: string;
  onOpen: (arena: Arena) => void;
  /** Hold the board still (the kit's still): swipe and dots only, with the cross-fade. */
  still?: boolean;
  /** Show one moment, held: `pos` in cards (1.5 is halfway through the roll from the second to the third), the hairline's fill 0 to 1, and the axis (0 rolls up, 1 slides). The kit's filmstrip. */
  pose?: { pos: number; fill: number; axis?: 0 | 1 };
}

export function SponsoredBoard({ items, title, onOpen, still: forceStill, pose }: SponsoredBoardProps) {
  const n = items.length;
  const pinned = pose !== undefined;
  const hold = useSponsoredStill(forceStill);
  const awake = useAwake();
  const focused = useIsFocused();
  const ref = useRef<ViewRef>(null);
  const seen = useOnScreen(ref, n > 1 && !hold && !pinned);

  const clock = useSharedValue(0);
  const base = useSharedValue(0);
  const hand = useSharedValue(pose?.pos ?? 0);
  const manual = useSharedValue(pinned ? 1 : 0);
  const axis = useSharedValue<number>(pose?.axis ?? 0);
  const pinFill = useSharedValue(pose ? pose.fill : -1);
  const w = useSharedValue(0);
  const h = useSharedValue(0);
  // One object for the parts; its identity holds while the cards do, so their animated styles are not rebuilt on a re-render.
  const rig = useMemo<Rig>(() => ({ n, clock, base, hand, manual, axis, pinFill, w, h }), [n, clock, base, hand, manual, axis, pinFill, w, h]);
  const start = useSharedValue(0);
  const grabbed = useSharedValue(0);

  const [index, setIndex] = useState(wrap(Math.round(pose?.pos ?? 0), Math.max(n, 1)));
  const [maxH, setMaxH] = useState(0);
  // Why it is not moving: it has been round once, or a hand took it over (`ended`), the Pause button, or a hold.
  const [ended, setEnded] = useState(false);
  const [paused, setPaused] = useState(false);
  const [touching, setTouching] = useState(false);
  const [hovering, setHovering] = useState(false);
  const [focusing, setFocusing] = useState(false);
  const dragged = useRef(0);

  const auto = n > 1 && !hold && !pinned;
  const playing = auto && !ended && !paused;
  const run = playing && seen && awake && focused && !touching && !hovering && !focusing;
  const total = n * STEP;

  useEffect(() => { h.set(maxH); }, [h, maxH]);
  useAnimatedReaction(() => wrap(Math.round(posOf(rig)), Math.max(n, 1)), (cur, prev) => { if (cur !== prev) runOnJS(setIndex)(cur); });

  // The clock runs while `run` holds and stops the moment it doesn't. A stop in the middle of a roll lets the roll land.
  useEffect(() => {
    if (!run) return;
    const from = clock.get();
    clock.set(withTiming(total, { duration: Math.max(total - from, 1), easing: linear }, (done) => { if (done) runOnJS(setEnded)(true); }));
    return () => {
      const at = clock.get();
      cancelAnimation(clock);
      const into = at % STEP;
      if (manual.get() || at >= total || into <= DWELL) return;
      const end = at - into + STEP;
      clock.set(withTiming(end, { duration: end - at, easing: linear }, (done) => { if (done && end >= total) runOnJS(setEnded)(true); }));
    };
  }, [run, total, clock, manual]);
  useEffect(() => () => { cancelAnimation(clock); cancelAnimation(hand); }, [clock, hand]);

  const takeOver = useCallback(() => { dragged.current = Date.now(); setEnded(true); }, []);
  const touched = useCallback(() => { dragged.current = Date.now(); }, []);

  /** The dots, and a swipe under reduce motion: the board turns to card `i` by itself, the short way round. */
  const goTo = useCallback((i: number) => {
    const cur = posOf(rig);
    const at = Math.round(cur);
    let delta = wrap(i - at, n);
    if (delta > n / 2) delta -= n;
    cancelAnimation(clock);
    cancelAnimation(hand);
    hand.set(cur);
    manual.set(1);
    if (Math.abs(cur - at) < 0.001) axis.set(0);
    setEnded(true);
    if (!delta) return;
    const to = at + delta;
    hand.set(withTiming(to, { duration: hold ? dur.feedback : dur.enter, easing: ease }, (done) => { if (done) hand.set(wrap(to, n)); }));
  }, [rig, n, clock, hand, manual, axis, hold]);

  /** Play: carry on after a Pause, or go once more round from the card on show. */
  const play = () => {
    if (paused && !ended) { setPaused(false); return; }
    const at = Math.round(posOf(rig));
    cancelAnimation(clock);
    cancelAnimation(hand);
    base.set(wrap(at, n));
    clock.set(0);
    manual.set(0);
    axis.set(0);
    setEnded(false);
    setPaused(false);
  };

  // The swipe. Starts at `Gesture.Pan()` in one expression so the worklets plugin handles every callback on the UI thread.
  const pan = Gesture.Pan().activeOffsetX([-10, 10]).failOffsetY([-14, 14])
    .onBegin(() => { runOnJS(setTouching)(true); })
    .onStart(() => {
      grabbed.set(0);
      if (hold) return;
      const live = posOf(rig);
      // A roll in the way (the clock's, or a dot's) has to land first; a swipe's own settle can be caught again.
      const slidingSideways = manual.get() === 1 && axis.get() === 1;
      if (!slidingSideways && Math.abs(live - Math.round(live)) > 0.001) return;
      cancelAnimation(clock);
      cancelAnimation(hand);
      hand.set(manual.get() ? live : Math.round(live));
      manual.set(1);
      axis.set(1);
      start.set(hand.get());
      grabbed.set(1);
      runOnJS(takeOver)();
    })
    .onUpdate((e) => {
      if (grabbed.get()) hand.set(start.get() - e.translationX / Math.max(w.get(), 1));
    })
    .onEnd((e) => {
      if (hold) {
        // No travel under reduce motion: a swipe past a short way, or a quick flick, turns the card with the fade.
        if (e.translationX < -40 || e.velocityX < -500) runOnJS(goTo)(index + 1);
        else if (e.translationX > 40 || e.velocityX > 500) runOnJS(goTo)(index - 1);
        return;
      }
      if (!grabbed.get()) return;
      // The release velocity carries on: it is in cards per second, and the critically damped spring lands on the next card.
      const v = -e.velocityX / Math.max(w.get(), 1);
      const from = Math.round(start.get());
      // It turns to the next card once it has been pulled about a third of the way, or flicked.
      const lean = hand.get() - from + v * 0.15;
      const to = lean > 0.3 ? from + 1 : lean < -0.3 ? from - 1 : from;
      hand.set(withSpring(to, spring(v), (done) => { if (done) hand.set(wrap(to, n)); }));
      runOnJS(touched)();
    })
    .onFinalize(() => { runOnJS(setTouching)(false); });
  // On the web a gesture handler takes every touch by default; the page must still scroll up and down over the card.
  pan.config.touchAction = "pan-y";
  const hover = Gesture.Hover()
    .onBegin(() => { runOnJS(setHovering)(true); })
    .onFinalize(() => { runOnJS(setHovering)(false); });
  const gesture = Gesture.Simultaneous(hover, pan);

  if (n === 0) return null;
  const now = items[Math.min(index, n - 1)]!;
  const l = now.listing;
  const said = en.sponsored.a11y(l.business, l.offer, en.sponsored.action[l.action]);
  const open = () => {
    // A drag that ends on the card must not open it (the web fires a click after a mouse drag).
    if (Date.now() - dragged.current < 300) return;
    onOpen(now.arena);
  };

  const controls = n > 1 && (
    <View accessibilityRole="toolbar" accessibilityLabel={en.sponsored.board.region} style={{ flexDirection: "row", alignItems: "center", marginRight: -space[3] }}>
      {items.map((it, k) => (
        <Dot key={it.listing.id} k={k} rig={rig} label={en.sponsored.board.show(k + 1, n, it.listing.business)} onPress={() => goTo(k)}
          onFocus={(e) => setFocusing(keyFocus(e))} onBlur={() => setFocusing(false)} />
      ))}
      {!hold && !pinned && (
        <Press onPress={() => (playing ? setPaused(true) : play())} accessibilityLabel={playing ? en.sponsored.board.pause : en.sponsored.board.play} hitSlop={0}
          onFocus={(e) => setFocusing(keyFocus(e))} onBlur={() => setFocusing(false)}
          style={{ width: TARGET, height: TARGET, alignItems: "center", justifyContent: "center" }}>
          <Icon name={playing ? "pause" : "play"} size={20} color={c.text.secondary} />
        </Press>
      )}
    </View>
  );

  return (
    <View style={{ gap: stack.item }}>
      <View>
        <ShelfTitle title={title} trailing={controls || undefined} />
        {n > 1 && !hold && <Hairline rig={rig} />}
      </View>
      <View ref={ref} collapsable={false}>
        <GestureDetector gesture={gesture}>
          <View>
            <Press onPress={open} accessibilityLabel={n > 1 ? `${said}. ${en.sponsored.board.count(index + 1, n)}` : said}
              accessibilityHint={n > 1 ? en.sponsored.board.hint : undefined}
              onLayout={(e) => w.set(e.nativeEvent.layout.width)}
              style={{ borderRadius: radius.lg, borderCurve: "continuous", overflow: "hidden", backgroundColor: c.surface.raised, height: maxH || undefined }}>
              {items.map((it, k) => (
                <Layer key={it.listing.id} k={k} item={it} rig={rig} fade={hold} minH={maxH} onHeight={(x) => setMaxH((m) => Math.max(m, x))} />
              ))}
            </Press>
          </View>
        </GestureDetector>
      </View>
    </View>
  );
}
