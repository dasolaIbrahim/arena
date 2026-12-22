// P00 Splash → P01 Walkthrough → Welcome (docs/06b, docs/screens/player.md). The stage fills the screen; a glass pill
// at the top holds four chalk bars and Skip; a glass panel over the bottom of the stage holds the headline, the line,
// and the one action. Autoplay runs about 3.2 s a scene; a horizontal pan scrubs the same timeline and settles with
// the release velocity; tap right or left to step; press and hold to pause. Always dark.
import { useCallback, useEffect, useState, type ReactNode } from "react";
import { AccessibilityInfo, BackHandler, Platform, StyleSheet, View, useWindowDimensions, type LayoutChangeEvent } from "react-native";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Animated, { Easing, cancelAnimation, runOnJS, useAnimatedReaction, useAnimatedStyle, useReducedMotion, useSharedValue, withSpring, withTiming, type SharedValue } from "react-native-reanimated";
import { en } from "@arena/copy";
import { Button, Glass, Press, Row, StatusBadge, T, buzz, c, dur, ease, gutter, radius, space, stack } from "@arena/ui-native";
import { useApp } from "@/lib/store";
import { useScenarios } from "@/dev/ScenarioSheet";
import { lin } from "./anim";
import { Headline, type HeadlineLine } from "./Headline";
import { Splash } from "./Splash";
import { WalkthroughStage, heroTarget } from "./WalkthroughStage";
import { DEMO, DESIGN_W, END_FRAME, PANEL_H, SCENES, SCENE_MS, sceneAt } from "./scenes";

const COPY = [
  { headline: en.walkthrough.headline.find, line: en.pillars.find.line },
  { headline: en.walkthrough.headline.book, line: en.pillars.book.line },
  { headline: en.walkthrough.headline.play, line: en.pillars.play.line },
  { headline: en.walkthrough.headline.share, line: en.pillars.share.line },
] as const;

/** Critically damped: damping = 2·√(stiffness·mass), ω = 22, so a release settles in about 300 ms with no bounce. */
const settle = (velocity: number) => ({ velocity, mass: 1, stiffness: 484, damping: 44, overshootClamping: true });

export function WalkthroughScreen({ frozen, splashAt }: { frozen?: number; splashAt?: number }) {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const win = useWindowDimensions();
  const reduce = useReducedMotion();
  const markSeen = useApp((s) => s.markWalkthroughSeen);
  const offline = useScenarios().has("offline");

  // The screen measures itself: on a wide browser the app sits in a 390-wide frame, not the window.
  const [box, setBox] = useState<{ w: number; h: number } | null>(null);
  const w = box?.w ?? Math.min(win.width, DESIGN_W);
  const h = box?.h ?? win.height;
  const s = w / DESIGN_W;
  const panelH = PANEL_H + insets.bottom;
  const onLayout = (e: LayoutChangeEvent) => setBox({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height });

  const progress = useSharedValue(frozen ?? 0);
  const stageOpacity = useSharedValue(1);
  const [splash, setSplash] = useState(frozen === undefined || splashAt !== undefined);
  const [scene, setScene] = useState(() => sceneAt(frozen ?? 0));
  const welcome = scene === SCENES;
  const srOn = useSharedValue(false);

  // Autoplay pauses while a screen reader is on (docs/06b). react-native-web answers "true" to this question for
  // everyone, so the web keeps autoplay and relies on the focusable Continue button.
  useEffect(() => {
    if (Platform.OS === "web") return;
    AccessibilityInfo.isScreenReaderEnabled().then((on) => { srOn.set(on); }).catch(() => {});
    const sub = AccessibilityInfo.addEventListener("screenReaderChanged", (on) => { srOn.set(on); if (on) cancelAnimation(progress); });
    return () => sub?.remove?.();
  }, [progress, srOn]);

  useAnimatedReaction(() => sceneAt(progress.value), (v, prev) => { if (v !== prev) runOnJS(setScene)(v); }, []);
  // The go-live moment carries a success haptic.
  useAnimatedReaction(() => progress.value >= 2.8, (v, prev) => { if (v && prev === false) runOnJS(buzz)("success"); }, []);

  // ── Autoplay and stepping ──
  const playFrom = useCallback((start: number) => {
    function step(from: number) {
      if (frozen !== undefined || reduce || srOn.get()) return;
      if (from >= SCENES - 1e-6) return;
      const next = Math.min(SCENES, Math.floor(from + 1e-6) + 1);
      const ms = (SCENE_MS[next - 1] ?? 3200) * (next - from);
      progress.set(withTiming(next, { duration: ms, easing: Easing.linear }, (done) => { if (done) runOnJS(step)(next); }));
    }
    step(start);
  }, [frozen, reduce, progress, srOn]);

  const crossfadeTo = useCallback((value: number) => {
    stageOpacity.set(withTiming(0, { duration: dur.feedback, easing: ease }, (ok) => {
      if (ok) {
        progress.set(value);
        stageOpacity.set(withTiming(1, { duration: dur.feedback, easing: ease }));
      }
    }));
  }, [progress, stageOpacity]);

  const goTo = useCallback((target: number) => {
    const to = Math.max(0, Math.min(SCENES, target));
    cancelAnimation(progress);
    if (reduce) { crossfadeTo(END_FRAME[to] ?? to); return; }
    progress.set(withTiming(to, { duration: dur.enter, easing: ease }, (ok) => { if (ok) runOnJS(playFrom)(to); }));
  }, [progress, reduce, crossfadeTo, playFrom]);

  const next = useCallback(() => goTo(Math.floor(progress.get() + 1e-6) + 1), [goTo, progress]);
  const prev = useCallback(() => {
    const p = progress.get();
    const f = Math.floor(p + 1e-6);
    goTo(!reduce && p - f > 0.15 ? f : Math.max(0, f - 1));
  }, [goTo, progress, reduce]);
  const pause = useCallback(() => cancelAnimation(progress), [progress]);
  const resume = useCallback(() => playFrom(progress.get()), [playFrom, progress]);
  const skip = useCallback(() => { cancelAnimation(progress); markSeen(); crossfadeTo(SCENES); }, [progress, markSeen, crossfadeTo]);
  const finish = useCallback(() => { markSeen(); router.push("/sign-up"); }, [markSeen, router]);
  // A guest goes straight to Home and browses; sign-up waits until they book (Phase 0 gate).
  const guest = useCallback(() => { markSeen(); router.replace("/home"); }, [markSeen, router]);

  useEffect(() => { if (welcome) markSeen(); }, [welcome, markSeen]);

  useEffect(() => {
    if (Platform.OS === "web") return;
    const sub = BackHandler.addEventListener("hardwareBackPress", () => {
      if (progress.get() > 0.15) { prev(); return true; }
      return false;
    });
    return () => sub.remove();
  }, [prev, progress]);

  // ── Gestures on the stage: pan scrubs, tap steps, long press pauses ──
  const startP = useSharedValue(0);
  const pan = Gesture.Pan().activeOffsetX([-8, 8])
    .onStart(() => { cancelAnimation(progress); startP.set(progress.get()); })
    .onUpdate((e) => {
      if (reduce) return;
      progress.set(Math.max(0, Math.min(SCENES, startP.get() - e.translationX / w)));
    })
    .onEnd((e) => {
      if (reduce) {
        if (e.translationX < -40) runOnJS(next)();
        else if (e.translationX > 40) runOnJS(prev)();
        return;
      }
      const p = progress.get();
      let target = Math.round(p);
      if (Math.abs(e.velocityX) > 600) target = e.velocityX < 0 ? Math.ceil(p) : Math.floor(p);
      target = Math.max(0, Math.min(SCENES, target));
      progress.set(withSpring(target, settle(-e.velocityX / w), (ok) => { if (ok) runOnJS(playFrom)(target); }));
    });
  const tap = Gesture.Tap().maxDuration(250).onEnd((e, ok) => {
    if (!ok) return;
    if (e.x < w / 3) runOnJS(prev)();
    else if (e.x > (2 * w) / 3) runOnJS(next)();
  });
  const longPress = Gesture.LongPress().minDuration(300)
    .onStart(() => runOnJS(pause)())
    .onFinalize((_e, ok) => { if (ok) runOnJS(resume)(); });
  const gestures = Gesture.Race(pan, longPress, tap);

  // ── Welcome: the CTA morphs from Continue to Continue with phone; I have an account and the ticker fade in; Skip goes ──
  const wv = useSharedValue(welcome ? 1 : 0);
  useEffect(() => { wv.set(withTiming(welcome ? 1 : 0, { duration: dur.change, easing: ease })); }, [welcome, wv]);
  const showW = useAnimatedStyle(() => ({ opacity: wv.value }));
  const hideW = useAnimatedStyle(() => ({ opacity: 1 - wv.value }));
  const stageStyle = useAnimatedStyle(() => ({ opacity: stageOpacity.value }));

  const lines: HeadlineLine[] = welcome
    ? [{ text: en.walkthrough.welcome.line1 }, { text: en.walkthrough.welcome.line2 }, { text: en.walkthrough.welcome.line3, tone: "live" }]
    : [{ text: COPY[scene]?.headline ?? "" }];
  const sceneLabel = welcome
    ? en.walkthrough.welcomeLabel
    : en.walkthrough.scene(scene + 1, SCENES, COPY[scene]?.headline ?? "", COPY[scene]?.line ?? "");

  return (
    <View style={{ flex: 1, backgroundColor: c.surface.canvas }} onLayout={onLayout}>
      <Animated.View style={[StyleSheet.absoluteFill, stageStyle]}>
        <WalkthroughStage progress={progress} width={w} s={s} heroHidden={splash} />
      </Animated.View>

      <GestureDetector gesture={gestures}>
        <View accessible accessibilityRole="image" accessibilityLabel={sceneLabel} accessibilityLiveRegion="polite" style={{ position: "absolute", left: 0, right: 0, top: 0, height: Math.max(0, h - panelH) }} />
      </GestureDetector>

      <View pointerEvents="box-none" style={{ position: "absolute", left: gutter, right: gutter, top: insets.top + space[3] }}>
        <Glass variant="bar" style={{ height: 44, paddingLeft: space[5], paddingRight: space[2], flexDirection: "row", alignItems: "center", gap: space[4] }}>
          <Row style={{ flex: 1, gap: space[1.5] }}>
            {Array.from({ length: SCENES }, (_, i) => <Bar key={i} i={i} progress={progress} />)}
          </Row>
          <Animated.View style={hideW} pointerEvents={welcome ? "none" : "auto"} aria-hidden={welcome}>
            <Press onPress={skip} focusable={!welcome} accessibilityLabel={en.walkthrough.skip} style={{ height: 44, minWidth: 44, paddingHorizontal: space[3], justifyContent: "center", alignItems: "center", borderRadius: radius.pill }}>
              <T v="label">{en.walkthrough.skip}</T>
            </Press>
          </Animated.View>
        </Glass>
      </View>

      <View style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: panelH }}>
        <Glass variant="sheetHeader" style={{ flex: 1, paddingHorizontal: gutter, paddingTop: space[6], paddingBottom: insets.bottom + space[6] }}>
          <Headline id={scene} lines={lines} />
          <View style={{ marginTop: stack.item, height: 52 }}>
            <Swap id={welcome ? "welcome" : String(scene)}>
              {welcome
                ? (offline ? null : <StatusBadge status="live" pulse>{en.walkthrough.ticker(DEMO.liveInLagos)}</StatusBadge>)
                : <T v="body" tone="secondary">{COPY[scene]?.line}</T>}
            </Swap>
          </View>
          <View style={{ flex: 1 }} />
          <View style={{ gap: stack.item }}>
            <View style={{ height: 56 }}>
              <Animated.View style={[StyleSheet.absoluteFill, hideW]} pointerEvents={welcome ? "none" : "auto"} aria-hidden={welcome}>
                <Button variant="secondary" focusable={!welcome} onPress={next}>{en.walkthrough.next}</Button>
              </Animated.View>
              <Animated.View style={[StyleSheet.absoluteFill, showW]} pointerEvents={welcome ? "auto" : "none"} aria-hidden={!welcome}>
                <Button variant="go" focusable={welcome} onPress={finish}>{en.walkthrough.signUp}</Button>
              </Animated.View>
            </View>
            <Animated.View style={showW} pointerEvents={welcome ? "auto" : "none"} aria-hidden={!welcome}>
              <Button variant="ghost" size="m" focusable={welcome} onPress={guest}>{en.walkthrough.guest}</Button>
            </Animated.View>
          </View>
        </Glass>
      </View>

      {splash && (
        <Splash width={w} height={h} target={heroTarget(s)} frozenAt={splashAt} reduce={reduce}
          onDone={() => {
            setSplash(false);
            if (reduce && frozen === undefined) progress.set(END_FRAME[0] ?? 0);
            playFrom(0);
          }} />
      )}
    </View>
  );
}

/** One of the four chalk bars: fills linearly over its scene, solid once done, quiet before. */
function Bar({ i, progress }: { i: number; progress: SharedValue<number> }) {
  const a = useAnimatedStyle(() => ({ transform: [{ scaleX: lin(progress.value, i, i + 1) }] }));
  return (
    <View style={{ flex: 1, height: 3, borderRadius: 2, backgroundColor: c.line.strong, overflow: "hidden" }}>
      <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: c.text.primary, transformOrigin: "0% 50%" }, a]} />
    </View>
  );
}

/** Cross-fades its child when `id` changes: the body line rises 6 px in after 120 ms, the old one fades out. */
function Swap({ id, children }: { id: string; children: ReactNode }) {
  const [shown, setShown] = useState<{ id: string; node: ReactNode; out: boolean }[]>(() => [{ id, node: children, out: false }]);
  // A new id brings its child in while the old one fades out (state adjusted during render, not in an effect).
  const [lastId, setLastId] = useState(id);
  if (id !== lastId) {
    setLastId(id);
    setShown((prev) => [...prev.filter((x) => x.id !== id).map((x) => ({ ...x, out: true })), { id, node: children, out: false }]);
  }
  useEffect(() => {
    const tm = setTimeout(() => setShown((prev) => prev.filter((x) => !x.out)), dur.change + 150);
    return () => clearTimeout(tm);
  }, [id]);
  return (
    <View style={StyleSheet.absoluteFill}>
      {shown.map((x) => <Fade key={x.id} out={x.out}>{x.node}</Fade>)}
    </View>
  );
}

function Fade({ out, children }: { out: boolean; children: ReactNode }) {
  const reduce = useReducedMotion();
  const v = useSharedValue(out ? 1 : 0);
  useEffect(() => {
    v.value = out ? withTiming(0, { duration: dur.feedback, easing: ease }) : withTiming(1, { duration: dur.change, easing: ease });
  }, [out, v]);
  const a = useAnimatedStyle(() => ({ opacity: v.value, transform: [{ translateY: reduce ? 0 : (1 - v.value) * 6 }] }));
  return <Animated.View style={[{ position: "absolute", left: 0, right: 0, top: 0 }, a]}>{children}</Animated.View>;
}
