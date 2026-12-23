// Tournament pieces (P18–P20): the spots-left meter and a live score. Web twins to follow in @arena/ui-web.
import { View } from "react-native";
import Animated, { ReduceMotion, useAnimatedStyle, withTiming } from "react-native-reanimated";
import { c, dur, ease, fadeIn, radius, space, stack } from "./theme";
import { Icon, Row, T } from "./primitives";
import { StatusBadge } from "./feedback";
import { TeamFace } from "./teams";

/**
 * How full a tournament is. Up to 24 teams it is one segment per team (so "6 of 16 spots left" is countable);
 * bigger fields get a bar. Amber when few are left, quiet when full.
 */
export function SpotsMeter({ taken, total, label, few }: { taken: number; total: number; label: string; few?: boolean }) {
  const full = taken >= total;
  const color = full ? c.text.tertiary : few ? c.feedback.warning : c.text.primary;
  const frac = total ? Math.min(1, taken / total) : 0;
  const fill = useAnimatedStyle(() => ({ transform: [{ scaleX: withTiming(frac, { duration: dur.enter, easing: ease, reduceMotion: ReduceMotion.System }) }] }), [frac]);
  return (
    <View style={{ gap: space[3] }} accessibilityRole="progressbar" accessibilityValue={{ min: 0, max: total, now: taken }} accessibilityLabel={label}>
      {total <= 24 ? (
        <Row style={{ gap: space[1] }}>
          {Array.from({ length: total }, (_, i) => (
            <Animated.View key={i} entering={fadeIn(dur.change).delay(i * 20)}
              style={{ flex: 1, height: 6, borderRadius: 3, backgroundColor: i < taken ? color : c.surface.raised }} />
          ))}
        </Row>
      ) : (
        <View style={{ height: 6, borderRadius: 3, backgroundColor: c.surface.raised, overflow: "hidden" }}>
          <Animated.View style={[{ height: 6, width: "100%", backgroundColor: color, transformOrigin: "left" }, fill]} />
        </View>
      )}
      <T v="label" tone={full ? "secondary" : few ? "warning" : "primary"}>{label}</T>
    </View>
  );
}

/** A game's score on Night: two names, the numbers in scoreboard numerals, and Live or Full time underneath. */
export function LiveScore({ home, away, homeScore, awayScore, status, live, yourTeam, label }: {
  home: string; away: string; homeScore?: number; awayScore?: number; status: string; live?: boolean; yourTeam?: string; label: string;
}) {
  // Each side: the team's avatar over its name, centred in its half.
  const name = (n: string) => (
    <View style={{ flex: 1, alignItems: "center", gap: space[2] }}>
      <TeamFace name={n} size={40} />
      <T v={n === yourTeam ? "bodyStrong" : "body"} tone="onPanel" numberOfLines={2} style={{ textAlign: "center" }}>{n}</T>
    </View>
  );
  return (
    <View accessibilityRole="summary" accessibilityLabel={label} style={{ padding: space[6], gap: stack.group, borderRadius: radius.lg, backgroundColor: c.surface.panel, overflow: "hidden" }}>
      {live && <View style={{ position: "absolute", top: 0, left: 0, right: 0, height: space[1], backgroundColor: c.status.live.dot }} />}
      <Row style={{ gap: space[4] }}>
        {name(home)}
        <Row style={{ gap: space[2], alignItems: "baseline" }}>
          <T v="scoreM" tone="onPanel">{homeScore ?? "–"}</T>
          <T v="body" tone="onPanelMuted">–</T>
          <T v="scoreM" tone="onPanel">{awayScore ?? "–"}</T>
        </Row>
        {name(away)}
      </Row>
      <Row style={{ justifyContent: "center", gap: space[2] }}>
        {live ? <StatusBadge status="live" pulse>{status}</StatusBadge> : (
          <>
            <Icon name="check" size={16} color={c.text.onPanelMuted} />
            <T v="label" tone="onPanelMuted">{status}</T>
          </>
        )}
      </Row>
    </View>
  );
}
