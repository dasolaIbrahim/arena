// The sponsored-listing template (team meeting, 20 Dec 2026: "Sponsored venues must be clearly labeled" and "make the
// motion video into like a [template] where we can clone it for other businesses"). Paid places move; unpaid places
// stay still photos. The motion is drawn in code over the business's own photo, so a new business is only new props:
// the photo, the name, one offer line and one action. Spec: docs/screens/sponsored.md. Timing: tokens motion.sponsored.
//
// The loop starts and ends on its poster (the still): a beat on the poster, the court lines and offer clear, the photo
// pushes in, the lines draw on, the offer rises in, the photo settles back. Up to three loops each time the card comes
// into view, then it rests on the poster. Transform and opacity only, on the UI thread, every part on the one easing.
// Still with reduce motion, on a save-data connection, on weak phones and when `still` is set. Off screen, it stops.
import { useEffect, useRef, useState, type ComponentRef, type ReactNode, type RefObject } from "react";
import { AppState, Dimensions, Platform, View, type LayoutChangeEvent } from "react-native";
import { Image } from "expo-image";
import Svg, { Circle, Line } from "react-native-svg";
import Animated, { Easing, cancelAnimation, useAnimatedStyle, useReducedMotion, useSharedValue, withRepeat, withTiming, type SharedValue } from "react-native-reanimated";
import { en } from "@arena/copy";
import { Logo, svgA11y } from "@arena/brand/native";
import { c, dur, imageFade, motion, radius, space, stack } from "./theme";
import { Icon, Press, Row, T } from "./primitives";
import { photoUri, useScreenPx } from "./arena";

const M = motion.sponsored;
const brand = Easing.bezierFn(...motion.easing.brand);
const linear = Easing.bezier(...motion.easing.linear);
const FILL = { position: "absolute", top: 0, left: 0, right: 0, bottom: 0 } as const;
/** How far the offer rises as it comes in. */
const RISE = space[3];

/** How far along one part of the loop is, on the brand easing (0 before it starts, 1 once it's done). */
function part(t: number, span: readonly [number, number]) {
  "worklet";
  const p = (t - span[0]) / (span[1] - span[0]);
  return brand(p <= 0 ? 0 : p >= 1 ? 1 : p);
}

// Weak phones and save-data connections get the still poster. Native has no reliable signal without a new dependency:
// Android before 9 stands in for an old phone until the API sends a device class (TODO(api)).
const OLD_ANDROID = 28;
const LOW_MEMORY_GB = 2;
const FEW_CORES = 2;
type WebNavigator = Navigator & { deviceMemory?: number; connection?: { saveData?: boolean; effectiveType?: string } };

function savesData() {
  if (Platform.OS !== "web" || typeof navigator === "undefined") return false;
  const n = (navigator as WebNavigator).connection;
  return !!n?.saveData || n?.effectiveType === "2g" || n?.effectiveType === "slow-2g";
}

function weakPhone() {
  if (Platform.OS === "android") return typeof Platform.Version === "number" && Platform.Version < OLD_ANDROID;
  if (Platform.OS !== "web" || typeof navigator === "undefined") return false;
  const n = navigator as WebNavigator;
  return (n.deviceMemory !== undefined && n.deviceMemory <= LOW_MEMORY_GB) || (!!n.hardwareConcurrency && n.hardwareConcurrency <= FEW_CORES);
}

/** True when the card should hold its poster: reduce motion, save-data, a weak phone, or asked to. */
export function useSponsoredStill(forced?: boolean) {
  const reduce = useReducedMotion();
  const [budget] = useState(() => savesData() || weakPhone());
  return !!forced || reduce || budget;
}

/** At least half the card in view, and the app in front. The web asks the browser; native checks once a second. Also the pitch-side board's (Home's Sponsored section). */
export type ViewRef = ComponentRef<typeof View>;
export function useOnScreen(ref: RefObject<ViewRef | null>, enabled: boolean) {
  const [on, setOn] = useState(false);
  useEffect(() => {
    if (!enabled) return;
    const node: unknown = ref.current;
    if (Platform.OS === "web") {
      if (typeof IntersectionObserver === "undefined" || !(node instanceof Element)) { setOn(true); return; }
      const io = new IntersectionObserver(([e]) => setOn(!!e && e.intersectionRatio >= 0.5), { threshold: [0, 0.5, 1] });
      io.observe(node);
      return () => io.disconnect();
    }
    let alive = true;
    const check = () => ref.current?.measureInWindow((x, y, w, h) => {
      if (!alive) return;
      const win = Dimensions.get("window");
      const seenH = Math.min(y + h, win.height) - Math.max(y, 0);
      const seenW = Math.min(x + w, win.width) - Math.max(x, 0);
      setOn(AppState.currentState === "active" && h > 0 && seenH >= h / 2 && seenW >= w / 2);
    });
    check();
    const id = setInterval(check, dur.reveal);
    const sub = AppState.addEventListener("change", check);
    return () => { alive = false; clearInterval(id); sub.remove(); };
  }, [enabled, ref]);
  return enabled && on;
}

/** The loop's clock, in ms. Rests at 0 (the poster); runs `loops` times while playing; holds one frame when asked. */
function useLoop(playing: boolean, frame?: number) {
  const t = useSharedValue(frame ?? 0);
  useEffect(() => {
    cancelAnimation(t);
    t.value = frame ?? 0;
    if (frame !== undefined || !playing) return;
    t.value = withRepeat(withTiming(M.loop, { duration: M.loop, easing: linear }), M.loops, false);
    return () => cancelAnimation(t);
  }, [playing, frame, t]);
  return t;
}

/** The kick-off in court lines: the centre circle and halfway line near the stage's right edge, the circle cut by it. */
function KickOff({ w, h }: { w: number; h: number }) {
  const r = h * 0.3;
  const x = w - r * 0.45;
  const y = h * 0.4;
  const line = { stroke: c.line.strong, strokeWidth: 1.5, fill: "none" } as const;
  return (
    <Svg width={w} height={h} {...svgA11y()}>
      <Line x1={x} y1={0} x2={x} y2={h} {...line} />
      <Circle cx={x} cy={y} r={r} {...line} />
      <Circle cx={x} cy={y} r={3} fill={c.line.strong} />
    </Svg>
  );
}

type Photo = { url: string; alt?: string; thumbhash?: string };
type Size = { w: number; h: number };

/**
 * The motion stage: the photo with the court lines, and the offer on a solid surface (owner, 22 Dec 2026: "no gradient
 * layout anywhere please"; the scrim is gone). On the photo, bottom up: the photo (pushes in and settles) and the lines
 * (drawn on top to bottom by a sliding window). The offer rises in on its panel: under the photo, on the stage's own
 * surface, for the card; on an inset Night panel over the picture, as the brand's poster 08 sets its app card, for the
 * square (which keeps the size of the arena card beside it) and the social shape (where the picture fills the frame and
 * the foot, name, label and action, shares the panel).
 */
function Stage({ photo, offer, t, shape, foot }: { photo: Photo; offer: string; t: SharedValue<number>; shape: SponsoredShape; foot?: ReactNode }) {
  const px = useScreenPx(shape === "square" ? 0.5 : 0.9);
  const [box, setBox] = useState<Size | null>(null);
  const h = useSharedValue(0);
  const onLayout = (e: LayoutChangeEvent) => {
    const { width, height } = e.nativeEvent.layout;
    h.value = height;
    setBox((b) => (b && b.w === width && b.h === height ? b : { w: width, h: height }));
  };

  const push = useAnimatedStyle(() => ({ transform: [{ scale: 1 + (M.pushTo - 1) * (part(t.value, M.push) - part(t.value, M.settle)) }] }));
  // Before the clear ends everything is on the poster; after it, each part comes back on its own beat.
  const sweep = useAnimatedStyle(() => {
    const back = t.value > M.clear[1];
    const drawn = back ? part(t.value, M.lines) : 1;
    return { opacity: back ? 1 : 1 - part(t.value, M.clear), transform: [{ translateY: -(1 - drawn) * h.value }] };
  });
  const held = useAnimatedStyle(() => {
    const drawn = t.value > M.clear[1] ? part(t.value, M.lines) : 1;
    return { transform: [{ translateY: (1 - drawn) * h.value }] };
  });
  const rise = useAnimatedStyle(() => {
    const back = t.value > M.clear[1];
    const p = back ? part(t.value, M.offer) : 1;
    return { opacity: back ? p : 1 - part(t.value, M.clear), transform: [{ translateY: (1 - p) * RISE }] };
  });

  const picture = (
    <>
      <Animated.View style={[FILL, push]}>
        <Image source={photoUri(photo.url, px)} accessibilityLabel={photo.alt} style={{ flex: 1 }} contentFit="cover" transition={imageFade()} placeholder={photo.thumbhash ? { thumbhash: photo.thumbhash } : undefined} />
      </Animated.View>
      {box && (
        <Animated.View pointerEvents="none" style={[FILL, { overflow: "hidden" }, sweep]}>
          <Animated.View style={held}><KickOff w={box.w} h={box.h} /></Animated.View>
        </Animated.View>
      )}
    </>
  );

  if (shape === "card") return (
    <View style={{ borderRadius: radius.md, borderCurve: "continuous", overflow: "hidden", backgroundColor: c.surface.raised }}>
      <View onLayout={onLayout} style={{ aspectRatio: 4 / 3, overflow: "hidden", backgroundColor: c.surface.base }}>{picture}</View>
      <Animated.View style={[{ padding: space[4] }, rise]}>
        <T v="titleM" numberOfLines={2}>{offer}</T>
      </Animated.View>
    </View>
  );

  if (shape === "square") return (
    <View onLayout={onLayout} style={{ aspectRatio: 1, borderRadius: radius.md, borderCurve: "continuous", overflow: "hidden", backgroundColor: c.surface.raised }}>
      {picture}
      <Animated.View style={[{ position: "absolute", left: space[2], right: space[2], bottom: space[2], padding: space[3], borderRadius: radius.md, borderCurve: "continuous", backgroundColor: c.surface.panel }, rise]}>
        <T v="label" tone="onPanel" numberOfLines={3}>{offer}</T>
      </Animated.View>
    </View>
  );

  return (
    <View onLayout={onLayout} style={[FILL, { overflow: "hidden" }]}>
      {picture}
      <View style={{ position: "absolute", top: space[5], left: space[5] }}><Logo size={space[5]} /></View>
      <View style={{ position: "absolute", left: space[3], right: space[3], bottom: space[3], padding: space[4], gap: space[4], borderRadius: radius.md, borderCurve: "continuous", backgroundColor: c.surface.panel }}>
        <Animated.View style={rise}>
          <T v="displayM" tone="onPanel" numberOfLines={2}>{offer}</T>
        </Animated.View>
        {foot}
      </View>
    </View>
  );
}

/** "Sponsored" first, then where: the label's one place, the line right under the business name, in every shape. */
export function SponsoredLine({ where, onPanel }: { where?: string; onPanel?: boolean }) {
  return (
    <T v="caption" tone={onPanel ? "onPanelMuted" : "secondary"} numberOfLines={1}>
      <T v="label" tone={onPanel ? "onPanel" : "secondary"}>{en.sponsored.label}</T>
      {where ? ` · ${where}` : ""}
    </T>
  );
}

function Action({ children, small }: { children: string; small?: boolean }) {
  return (
    <Row style={{ gap: space[1] }}>
      <T v={small ? "caption" : "label"}>{children}</T>
      <Icon name="chevron" size={16} color={c.text.secondary} />
    </Row>
  );
}

export type SponsoredShape = "card" | "square" | "social";

export interface SponsoredCardProps {
  /** card: the size of an ArenaCard (Explore's list). square: the size of a SquareArenaCard (Home's shelves). social: 4:5 for posts. */
  shape?: SponsoredShape;
  /** The poster: the first frame of the loop and the still. */
  photo: Photo;
  /** A clip to loop in place of the drawn motion. Not played yet: expo-video isn't in the app (TODO), so the motion runs over the photo. */
  video?: string;
  /** The business, as players read it. */
  name: string;
  /** The business's one line, six words at most, no full stop. */
  offer: string;
  /** The one action, from en.sponsored.action. A tap anywhere on the card does it. */
  action: string;
  /** Area and distance, "Yaba · 4.1 km"; it follows the label. */
  where?: string;
  onPress: () => void;
  /** Hold the poster (the kit's still; a screen that knows the player is on low data). */
  still?: boolean;
  /** Show one moment of the loop, still, in ms from its start (the kit's filmstrip). */
  frame?: number;
}

/**
 * A paid place, cloned from the one template: the business's photo moving through the loop, its offer on a solid panel,
 * then its name with the action, and "Sponsored" leading the line under the name. It takes the size of the card it sits
 * among, so a list keeps its rhythm. Never Signal green, never a badge: a quiet label that is always there.
 */
export function SponsoredCard({ shape = "card", photo, name, offer, action, where, onPress, still, frame }: SponsoredCardProps) {
  const ref = useRef<ViewRef>(null);
  const hold = useSponsoredStill(still);
  const playing = useOnScreen(ref, !hold && frame === undefined);
  const t = useLoop(playing, frame);
  const label = en.sponsored.a11y(name, offer, action);

  if (shape === "social") return (
    <View ref={ref} collapsable={false}>
      <Press onPress={onPress} accessibilityLabel={label} style={{ aspectRatio: 4 / 5, borderRadius: radius.lg, borderCurve: "continuous", overflow: "hidden", backgroundColor: c.surface.raised }}>
        <Stage photo={photo} offer={offer} t={t} shape="social" foot={
          <>
            <View style={{ gap: space[1] }}>
              <T v="bodyStrong" tone="onPanel" numberOfLines={1}>{name}</T>
              <SponsoredLine where={where} onPanel />
            </View>
            {/* One pill per layout, inverse on the Night panel (brand book, the poster gallery). */}
            <View style={{ alignSelf: "flex-start", paddingVertical: space[2], paddingHorizontal: space[4], borderRadius: radius.pill, backgroundColor: c.surface.inverse }}>
              <T v="label" tone="inverse">{action}</T>
            </View>
          </>
        } />
      </Press>
    </View>
  );

  if (shape === "square") return (
    <View ref={ref} collapsable={false}>
      <Press onPress={onPress} accessibilityLabel={label} style={{ padding: space[2], gap: space[3], borderRadius: radius.lg, borderCurve: "continuous", backgroundColor: c.surface.base }}>
        <Stage photo={photo} offer={offer} t={t} shape="square" />
        <View style={{ gap: space[1], paddingHorizontal: space[1], paddingBottom: space[1] }}>
          <T v="label" numberOfLines={1}>{name}</T>
          <SponsoredLine where={where} />
          <Action small>{action}</Action>
        </View>
      </Press>
    </View>
  );

  return (
    <View ref={ref} collapsable={false}>
      <Press onPress={onPress} accessibilityLabel={label} style={{ gap: space[4], padding: space[2], borderRadius: radius.lg, backgroundColor: c.surface.base }}>
        <Stage photo={photo} offer={offer} t={t} shape="card" />
        <View style={{ gap: stack.pair, paddingHorizontal: space[2], paddingBottom: space[2] }}>
          <Row style={{ justifyContent: "space-between", gap: space[4] }}>
            <T v="titleM" numberOfLines={1} style={{ flex: 1 }}>{name}</T>
            <Action>{action}</Action>
          </Row>
          <SponsoredLine where={where} />
        </View>
      </Press>
    </View>
  );
}
