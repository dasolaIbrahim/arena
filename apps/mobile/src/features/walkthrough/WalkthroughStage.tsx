// The one stage (docs/06b, architecture): a night map on Black, quiet streets that draw on, seven pins, and the
// moments of Find · Book · Play · Share as layers on this one canvas. A single `progress` value (0 → 4) drives every
// layer by interpolation, so scrubbing is free, autoplay and swipes are the same path, and no element is ever orphaned.
// SVG animates only strokeDashoffset, r and opacity; everything else is transform and opacity on views.
import { StyleSheet, View } from "react-native";
import { Image } from "expo-image";
import Svg, { Circle, Path } from "react-native-svg";
import Animated, { Extrapolation, interpolate, useAnimatedProps, useAnimatedStyle, useDerivedValue, type SharedValue } from "react-native-reanimated";
import { MARK_BOX } from "@arena/brand";
import { MapPin, StatusSymbol, svgA11y } from "@arena/brand/native";
import { motion } from "@arena/tokens";
import { en } from "@arena/copy";
import { arenaName, clock, clockRange, day, hour, km, metres, naira } from "@arena/format";
import { Avatar, Divider, Glass, Icon, Row, StatusBadge, T, c, gutter, photoUri, radius, space, stack } from "@arena/ui-native";
import { hold, mix, seg } from "./anim";
import { Roll } from "./Roll";
import { DEMO, HERE, HERO, MAP_H, PINS, RADAR, STREETS, WALK, type StagePin } from "./scenes";

type P = SharedValue<number>;

const APath = Animated.createAnimatedComponent(Path);
const ACircle = Animated.createAnimatedComponent(Circle);

/** The pin's tip and head centre as fractions of the mark box (48-unit grid: tip (24, 46.5), head centre (24, 17.5)). */
const TIP_FX = (24 - MARK_BOX.x) / MARK_BOX.w;
const HEAD_FY = (17.5 - MARK_BOX.y) / MARK_BOX.h;

function pinBox(pin: StagePin, s: number) {
  const height = pin.size * s;
  const width = (height * MARK_BOX.w) / MARK_BOX.h;
  return { left: pin.x * s - width * TIP_FX, top: pin.y * s - height, width, height };
}

/** Where the splash's pin must land: the hero's tip and size on screen. */
export const heroTarget = (s: number) => ({ tipX: HERO.x * s, tipY: HERO.y * s, size: HERO.size * s });

export function WalkthroughStage({ progress, width, s, heroHidden }: { progress: P; width: number; s: number; heroHidden: boolean }) {
  return (
    <View pointerEvents="none" importantForAccessibility="no-hide-descendants" accessibilityElementsHidden style={[StyleSheet.absoluteFill, { overflow: "hidden" }]}>
      <Ground progress={progress} />
      <Camera progress={progress} width={width} s={s}>
        <World progress={progress} width={width} s={s} />
        <Radar progress={progress} s={s} />
        <YouDot progress={progress} s={s} />
        <Hero progress={progress} s={s} hidden={heroHidden} />
      </Camera>
      <PeekCard progress={progress} s={s} />
      <BookCard progress={progress} s={s} />
      <Ticket progress={progress} s={s} />
      <Distance progress={progress} s={s} />
      <ResultCard progress={progress} s={s} />
    </View>
  );
}

/** The ground is Black, like the rest of the app (owner, 19 Dec 2026: "they should all be black (dark mode)"). */
function Ground({ progress }: { progress: P }) {
  const a = useAnimatedStyle(() => ({
    opacity: interpolate(progress.value, [0, 0.3, 0.85, 1.1, 1.9, 2.15, 2.85, 3.1, 3.7, 4], [0, 1, 1, 0.4, 0.4, 0.65, 0.65, 0.4, 0.4, 1], Extrapolation.CLAMP),
  }));
  return <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: c.surface.canvas }, a]} />;
}

/** A slow drift through scene 1, a zoom on the hero for the radar, and back out for Share and Welcome. */
function Camera({ progress, width, s, children }: { progress: P; width: number; s: number; children: React.ReactNode }) {
  const mapH = MAP_H * s;
  const hx = HERO.x * s;
  const hy = HERO.y * s;
  const a = useAnimatedStyle(() => {
    const p = progress.value;
    const k = 1 + 0.15 * (seg(p, 1.9, 2.2) - seg(p, 2.85, 3.15));
    const drift = seg(p, 0, 1) * (1 - seg(p, 3.7, 4));
    return { transform: [{ translateX: (width / 2 - hx) * (k - 1) - 6 * s * drift }, { translateY: (mapH / 2 - hy) * (k - 1) - 4 * s * drift }, { scale: k }] };
  });
  return <Animated.View style={[{ position: "absolute", left: 0, top: 0, width, height: mapH }, a]}>{children}</Animated.View>;
}

/** Streets, the six other pins and the "you are here" dot: the part of the world that dims when a card is up. */
function World({ progress, width, s }: { progress: P; width: number; s: number }) {
  const a = useAnimatedStyle(() => ({
    opacity: interpolate(progress.value, [0.85, 1.1, 1.9, 2.15, 2.85, 3.1, 3.7, 4], [1, 0.22, 0.22, 0.45, 0.45, 0.22, 0.22, 1], Extrapolation.CLAMP),
  }));
  const hereRing = useAnimatedProps(() => {
    const p = progress.value;
    return { strokeOpacity: 0.4 * (hold(p, 0.3, 0.45, 0.88, 1.05) + seg(p, 3.7, 4)) };
  });
  return (
    <Animated.View style={[StyleSheet.absoluteFill, a]}>
      <Svg width={width} height={MAP_H * s} viewBox={`0 0 ${width / s} ${MAP_H}`} {...svgA11y()}>
        {STREETS.map((st) => <Street key={st.d} st={st} progress={progress} />)}
        <ACircle cx={HERE.x} cy={HERE.y} r={HERE.r} stroke={c.text.primary} strokeWidth={1} strokeDasharray="3 5" fill="none" animatedProps={hereRing} />
      </Svg>
      {PINS.map((pin, i) => <Pin key={pin.id} pin={pin} i={i} s={s} progress={progress} />)}
      <HereDot progress={progress} s={s} />
    </Animated.View>
  );
}

function Street({ st, progress }: { st: (typeof STREETS)[number]; progress: P }) {
  const ap = useAnimatedProps(() => ({ strokeDashoffset: st.length * (1 - seg(progress.value, st.from, st.to)) }));
  return <APath d={st.d} stroke={c.line.default} strokeWidth={st.thick ? 6 : 3} strokeOpacity={st.thick ? 1 : 0.7} strokeLinecap="round" fill="none" strokeDasharray={st.length} animatedProps={ap} />;
}

/** Pins drop in (−10 → 0, 40 ms apart) once the streets are drawn. */
function Pin({ pin, i, s, progress }: { pin: StagePin; i: number; s: number; progress: P }) {
  const box = pinBox(pin, s);
  const a = useAnimatedStyle(() => {
    const e = seg(progress.value, 0.3 + i * 0.04, 0.5 + i * 0.04);
    return { opacity: e, transform: [{ translateY: (1 - e) * -10 * s }] };
  });
  return (
    <Animated.View style={[{ position: "absolute", left: box.left, top: box.top }, a]}>
      <MapPin sport={pin.sport} status={pin.status} pulse={pin.status === "live"} size={box.height} title="" />
    </Animated.View>
  );
}

function Dot({ s }: { s: number }) {
  const d = 22 * s;
  return (
    <View style={{ width: d, height: d, borderRadius: d / 2, backgroundColor: c.surface.selected, alignItems: "center", justifyContent: "center" }}>
      <View style={{ width: 10 * s, height: 10 * s, borderRadius: 5 * s, backgroundColor: c.text.primary }} />
    </View>
  );
}

function HereDot({ progress, s }: { progress: P; s: number }) {
  const a = useAnimatedStyle(() => {
    const p = progress.value;
    return { opacity: hold(p, 0.25, 0.4, 0.88, 1.05) + seg(p, 3.7, 4) };
  });
  return (
    <Animated.View style={[{ position: "absolute", left: (HERE.x - 11) * s, top: (HERE.y - 11) * s }, a]}>
      <Dot s={s} />
    </Animated.View>
  );
}

/** Scene 3: you walk in along a street, into the ring. */
function YouDot({ progress, s }: { progress: P; s: number }) {
  const a = useAnimatedStyle(() => {
    const p = progress.value;
    const t = seg(p, 2.1, 2.5);
    return {
      opacity: hold(p, 2.0, 2.12, 2.85, 3.0),
      transform: [{ translateX: interpolate(t, WALK.ts, WALK.xs) * s }, { translateY: interpolate(t, WALK.ts, WALK.ys) * s }],
    };
  });
  return (
    <Animated.View style={[{ position: "absolute", left: -11 * s, top: -11 * s }, a]}>
      <Dot s={s} />
    </Animated.View>
  );
}

/** The check-in radar round the hero: a dashed chalk ring that closes in, then turns solid Signal when you are inside. */
function Radar({ progress, s }: { progress: P; s: number }) {
  const R = 130;
  const dashed = useAnimatedProps(() => {
    const p = progress.value;
    return { r: mix(seg(p, 2.1, 2.5), RADAR.r0, RADAR.r1), strokeOpacity: 0.55 * hold(p, 1.92, 2.12, 2.5, 2.62) };
  });
  const solid = useAnimatedProps(() => ({ strokeOpacity: hold(progress.value, 2.5, 2.62, 2.88, 3.05) }));
  return (
    <View style={{ position: "absolute", left: (HERO.x - R) * s, top: (HERO.y - R) * s, width: 2 * R * s, height: 2 * R * s }}>
      <Svg width={2 * R * s} height={2 * R * s} viewBox={`${-R} ${-R} ${2 * R} ${2 * R}`} {...svgA11y()}>
        <ACircle cx={0} cy={0} stroke={c.text.primary} strokeWidth={1.25} strokeDasharray="4 6" fill="none" animatedProps={dashed} />
        <ACircle cx={0} cy={0} r={RADAR.r1} stroke={c.status.live.dot} strokeWidth={1.5} fill="none" animatedProps={solid} />
      </Svg>
    </View>
  );
}

/**
 * The protagonist. Live through Find (it grows a little when its card peeks), expands into the booking card, comes back
 * as Booked at the centre of the radar, and goes Live with one floodlight pulse when the check-in completes.
 */
function Hero({ progress, s, hidden }: { progress: P; s: number; hidden: boolean }) {
  const box = pinBox(HERO, s);
  const wrap = useAnimatedStyle(() => {
    const p = progress.value;
    const grow = 1 + 0.15 * seg(p, 0.55, 0.68) + 0.45 * seg(p, 0.85, 1.05);
    const back = 1 - 0.8 * hold(p, 3.0, 3.15, 3.72, 3.95);
    return { opacity: (1 - seg(p, 0.85, 1.05) + seg(p, 1.95, 2.15)) * back, transform: [{ scale: mix(seg(p, 1.9, 1.95), grow, 1) }] };
  });
  const live1 = useAnimatedStyle(() => ({ opacity: 1 - seg(progress.value, 1.5, 1.6) }));
  const booked = useAnimatedStyle(() => ({ opacity: seg(progress.value, 1.5, 1.6) * (1 - seg(progress.value, 2.75, 2.85)) }));
  const live3 = useAnimatedStyle(() => ({ opacity: seg(progress.value, 2.75, 2.85) }));
  const d = box.height * 0.8;
  const ring = useAnimatedStyle(() => {
    const p = progress.value;
    const e = seg(p, 2.78, 3.1);
    return { opacity: motion.pulse.ringOpacityFrom * (1 - e) * seg(p, 2.77, 2.78), transform: [{ scale: mix(e, 1, motion.pulse.ringScaleTo) }] };
  });
  return (
    <View style={{ position: "absolute", left: box.left, top: box.top, width: box.width, height: box.height, opacity: hidden ? 0 : 1 }}>
      <Animated.View style={[{ width: box.width, height: box.height, transformOrigin: "50% 100%" }, wrap]}>
        <Animated.View style={[StyleSheet.absoluteFill, live1]}><MapPin sport={HERO.sport} status="live" pulse size={box.height} title="" /></Animated.View>
        <Animated.View style={[StyleSheet.absoluteFill, booked]}><MapPin sport={HERO.sport} status="booked" size={box.height} title="" /></Animated.View>
        <Animated.View style={[StyleSheet.absoluteFill, live3]}><MapPin sport={HERO.sport} status="live" pulse size={box.height} title="" /></Animated.View>
      </Animated.View>
      <Animated.View pointerEvents="none" style={[{ position: "absolute", left: box.width * TIP_FX - d / 2, top: box.height * HEAD_FY - d / 2, width: d, height: d, borderRadius: d / 2, borderWidth: 1.5, borderColor: c.status.live.dot }, ring]} />
    </View>
  );
}

/** End of Find: the hero's peek card, as on the Explore map. */
function PeekCard({ progress, s }: { progress: P; s: number }) {
  const w = 268 * s;
  const a = useAnimatedStyle(() => {
    const p = progress.value;
    const e = seg(p, 0.58, 0.72);
    return { opacity: hold(p, 0.58, 0.72, 0.86, 0.98), transform: [{ translateY: (1 - e) * 12 * s }, { scale: 1 + 0.12 * seg(p, 0.86, 1.0) }] };
  });
  return (
    <Animated.View style={[{ position: "absolute", left: HERO.x * s - w / 2, top: (HERO.y + 14) * s, width: w }, a]}>
      <Glass variant="card" style={{ padding: space[4], gap: stack.pair }}>
        <StatusBadge status="live" pulse>{en.status.live(DEMO.arena.liveCount)}</StatusBadge>
        <T v="bodyStrong" numberOfLines={1}>{arenaName(DEMO.arena)}</T>
        <T v="caption" tone="secondary">{DEMO.arena.area} · {km(DEMO.arena.distanceKm ?? 0)}</T>
      </Glass>
    </Animated.View>
  );
}

/** Book: one arena's lane. 7 pm is picked, the price rolls to its honest number, the policy line follows. */
function BookCard({ progress, s }: { progress: P; s: number }) {
  const a = useAnimatedStyle(() => {
    const p = progress.value;
    const out = seg(p, 1.85, 2.08);
    return { opacity: hold(p, 0.88, 1.08, 1.85, 2.05), transform: [{ translateY: -16 * s * out }, { scale: mix(seg(p, 0.86, 1.15), 0.55, 1) * (1 - 0.06 * out) }] };
  });
  const fill = useAnimatedStyle(() => {
    const e = seg(progress.value, 1.2, 1.32);
    return { opacity: e, transform: [{ scale: mix(e, 0.85, 1) }] };
  });
  const policy = useAnimatedStyle(() => {
    const e = seg(progress.value, 1.46, 1.6);
    return { opacity: e, transform: [{ translateY: (1 - e) * 6 }] };
  });
  const roll = useDerivedValue(() => seg(progress.value, 1.28, 1.5));
  const priceIn = useAnimatedStyle(() => ({ opacity: seg(progress.value, 1.22, 1.32) }));
  const price = naira(DEMO.arena.priceWeekday.amount);
  return (
    <Animated.View style={[{ position: "absolute", left: gutter, right: gutter, top: 124 * s, padding: space[5], borderRadius: radius.lg, backgroundColor: c.surface.raised, gap: stack.group }, a]}>
      <View style={{ gap: stack.pair }}>
        <T v="titleM">{arenaName(DEMO.arena)}</T>
        <T v="caption" tone="secondary">{day(DEMO.booking.start)} · {DEMO.arena.area}</T>
      </View>
      <Row style={{ gap: space[2] }}>
        {DEMO.lane.map((h) => (
          <View key={h.hhmm} style={{ flex: 1, height: 44, borderRadius: radius.pill, alignItems: "center", justifyContent: "center" }}>
            {h.picked && <Animated.View style={[StyleSheet.absoluteFill, { borderRadius: radius.pill, backgroundColor: c.surface.selected }, fill]} />}
            <Row style={{ gap: space[1] }}>
              {h.status && <StatusSymbol status={h.status} size={12} />}
              <T v="label" tone={h.status === "full" ? "secondary" : "primary"}>{hour(h.hhmm)}</T>
            </Row>
          </View>
        ))}
      </Row>
      <View style={{ gap: space[3] }}>
        <Divider />
        <Row style={{ justifyContent: "space-between", alignItems: "flex-end" }}>
          <T v="body" tone="secondary">{clockRange(DEMO.booking.start, DEMO.booking.end)}</T>
          <Animated.View style={priceIn}>
            <Roll to={price} t={roll} label={price} />
          </Animated.View>
        </Row>
        <Animated.View style={policy}>
          <T v="caption" tone="secondary">{en.policyName[DEMO.arena.cancellationPreset]} · {en.policy[DEMO.arena.cancellationPreset]}</T>
        </Animated.View>
      </View>
    </Animated.View>
  );
}

const RING_R = 13;
const RING = 2 * Math.PI * RING_R;

/** Play: the slot is now a ticket. A hold ring fills, the strip and the line turn live, the arena lights up above. */
function Ticket({ progress, s }: { progress: P; s: number }) {
  const a = useAnimatedStyle(() => {
    const p = progress.value;
    const inn = seg(p, 1.95, 2.2);
    const out = seg(p, 2.9, 3.1);
    return { opacity: hold(p, 1.95, 2.18, 2.9, 3.08), transform: [{ translateY: (1 - inn) * 32 * s + out * 16 * s }, { scale: 1 - 0.04 * out }] };
  });
  const strip = useAnimatedStyle(() => ({ opacity: seg(progress.value, 2.75, 2.85) }));
  const ring = useAnimatedProps(() => ({ strokeDashoffset: RING * (1 - seg(progress.value, 2.55, 2.75)) }));
  const before = useAnimatedStyle(() => ({ opacity: 1 - seg(progress.value, 2.75, 2.85) }));
  const after = useAnimatedStyle(() => ({ opacity: seg(progress.value, 2.75, 2.85) }));
  const { start, end } = DEMO.booking;
  return (
    <Animated.View style={[{ position: "absolute", left: gutter, right: gutter, top: 338 * s, borderRadius: radius.lg, backgroundColor: c.surface.raised, overflow: "hidden" }, a]}>
      <View style={{ height: 4, backgroundColor: c.line.chalk }}>
        <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: c.status.live.dot }, strip]} />
      </View>
      <View style={{ padding: space[5], gap: space[4] }}>
        <Row style={{ justifyContent: "space-between", alignItems: "flex-start" }}>
          <View style={{ gap: stack.pair }}>
            <Row style={{ gap: space[2], alignItems: "baseline" }}>
              <T v="scoreL" tone="primary">{clock(start)}</T>
              <T v="body" tone="secondary">{en.ticket.to(clock(end))}</T>
            </Row>
            <T v="bodyStrong" tone="primary">{arenaName(DEMO.arena)}</T>
          </View>
          <T v="caption" tone="secondary">{day(start)}</T>
        </Row>
        <Divider color={c.line.chalk} />
        <Row style={{ gap: space[3], height: 32 }}>
          <Svg width={32} height={32} viewBox="0 0 32 32" style={{ transform: [{ rotate: "-90deg" }] }} {...svgA11y()}>
            <Circle cx={16} cy={16} r={RING_R} stroke={c.line.strong} strokeWidth={2.5} fill="none" />
            <ACircle cx={16} cy={16} r={RING_R} stroke={c.status.live.dot} strokeWidth={2.5} fill="none" strokeLinecap="round" strokeDasharray={RING} animatedProps={ring} />
          </Svg>
          <View style={{ flex: 1, height: 32 }}>
            <Animated.View style={[StyleSheet.absoluteFill, { justifyContent: "center" }, before]}>
              <T v="bodyStrong" tone="primary">{en.checkIn.hold}</T>
            </Animated.View>
            <Animated.View style={[StyleSheet.absoluteFill, { justifyContent: "center" }, after]}>
              <Row style={{ gap: space[2] }}>
                <StatusSymbol status="live" size={16} pulse />
                <T v="bodyStrong" tone="live">{en.checkIn.live(DEMO.arena.name)}</T>
              </Row>
            </Animated.View>
          </View>
        </Row>
      </View>
    </Animated.View>
  );
}

/** The distance in scoreboard numerals, inside the top of the ring, ticking down as you walk in. */
function Distance({ progress, s }: { progress: P; s: number }) {
  const t = useDerivedValue(() => seg(progress.value, 2.1, 2.5));
  const a = useAnimatedStyle(() => ({ opacity: hold(progress.value, 2.02, 2.15, 2.85, 3.0) }));
  const from = metres(DEMO.walkFromM);
  const to = metres(DEMO.walkToM);
  return (
    <Animated.View style={[{ position: "absolute", left: 0, right: 0, top: (HERO.y - 88) * s, alignItems: "center" }, a]}>
      <Roll from={from} to={to} t={t} label={en.arena.away(to)} />
    </Animated.View>
  );
}

/** Share: the result card lands, then the team's faces join it. */
function ResultCard({ progress, s }: { progress: P; s: number }) {
  const a = useAnimatedStyle(() => {
    const p = progress.value;
    const inn = seg(p, 3.0, 3.25);
    const out = seg(p, 3.7, 3.95);
    return { opacity: hold(p, 3.0, 3.22, 3.7, 3.92), transform: [{ translateY: (1 - inn) * 40 * s - 24 * s * out }, { scale: mix(inn, 0.96, 1) * (1 - 0.06 * out) }] };
  });
  const caption = useAnimatedStyle(() => ({ opacity: seg(progress.value, 3.42, 3.56) }));
  const { start } = DEMO.booking;
  return (
    <Animated.View style={[{ position: "absolute", left: gutter, right: gutter, top: 150 * s, padding: space[5], borderRadius: radius.lg, backgroundColor: c.surface.raised, gap: stack.group }, a]}>
      <Row style={{ gap: space[4] }}>
        <Image source={photoUri(DEMO.result.photo)} alt="" accessible={false} style={{ width: 72, height: 72, borderRadius: radius.md }} contentFit="cover" />
        <View style={{ flex: 1, gap: stack.pair }}>
          <T v="scoreM">{DEMO.result.score}</T>
          <T v="bodyStrong" numberOfLines={1}>{DEMO.result.line}</T>
          <T v="caption" tone="secondary">{day(start)} · {clock(start)}</T>
        </View>
      </Row>
      <View style={{ gap: space[3] }}>
        <Row>
          {DEMO.players.map((pl, i) => <Face key={pl.name} name={pl.name} src={pl.src} i={i} s={s} progress={progress} />)}
        </Row>
        <Animated.View style={[{ flexDirection: "row", alignItems: "center", gap: space[2] }, caption]}>
          <Icon name="share" size={16} color={c.text.secondary} />
          <T v="caption" tone="secondary" numberOfLines={1}>{en.walkthrough.sharedWith(DEMO.team.name)}</T>
        </Animated.View>
      </View>
    </Animated.View>
  );
}

function Face({ name, src, i, s, progress }: { name: string; src?: string; i: number; s: number; progress: P }) {
  const a = useAnimatedStyle(() => {
    const e = seg(progress.value, 3.22 + i * 0.05, 3.36 + i * 0.05);
    return { opacity: e, transform: [{ translateX: (1 - e) * 20 * s }] };
  });
  return (
    <Animated.View style={[{ marginLeft: i ? -space[2] : 0, borderRadius: 20, borderWidth: 2, borderColor: c.surface.raised }, a]}>
      <Avatar name={name} src={src ? photoUri(src) : undefined} size={32} />
    </Animated.View>
  );
}
