// "Month by month": the player's games as one card a month, newest first, the way Apple Music's Replay lays out a year
// (owner, 19 Dec 2026: "there should be another section showing cards showing their activities month after month like
// apple music bsutifully done... both sections should not come after each other").
//
// Each card is a small poster: the lockup and the year, then the month drawn in the brand's own mark, one Signal dot for
// each game, stacked week by week, then the count and the month's name. No support line (owner: posters "should not
// have supporting text"). Grounds take turns, light and dark, as the posters do.
import { View } from "react-native";
import type { PlayerMonth } from "@arena/mocks";
import { Logo } from "@arena/brand/native";
import { en } from "@arena/copy";
import { monthName } from "@arena/format";
import { palette } from "@arena/tokens";
import { Press, Row, T, c, radius, space, stack } from "@arena/ui-native";

const GROUNDS = [
  { bg: c.surface.inverse, ink: "inverse", muted: "inverse", logo: palette.black, empty: c.line.strong },
  { bg: c.surface.panel, ink: "onPanel", muted: "onPanelMuted", logo: undefined, empty: palette.green[600] },
  { bg: c.surface.base, ink: "primary", muted: "secondary", logo: undefined, empty: c.line.default },
] as const;

const DOT = 26;
const GAP = space[2];

/** One month's games, a column a week; a week without a game keeps its place as an empty ring. */
function Weeks({ weeks, empty }: { weeks: readonly number[]; empty: string }) {
  return (
    <Row style={{ alignItems: "flex-end", gap: space[4] }}>
      {weeks.map((n, w) => (
        <View key={w} style={{ gap: GAP }}>
          {n === 0 ? (
            <View style={{ width: DOT, height: DOT, borderRadius: DOT / 2, borderWidth: 2, borderColor: empty }} />
          ) : (
            Array.from({ length: n }, (_, g) => <View key={g} style={{ width: DOT, height: DOT, borderRadius: DOT / 2, backgroundColor: palette.signal }} />)
          )}
        </View>
      ))}
    </Row>
  );
}

export function MonthCard({ m, index, onPress }: { m: PlayerMonth; index: number; onPress: () => void }) {
  const g = GROUNDS[index % GROUNDS.length] ?? GROUNDS[0];
  const games = m.weeks.reduce((a, b) => a + b, 0);
  const name = monthName(m.month);
  return (
    <Press onPress={onPress} accessibilityLabel={en.home.monthLabel(name, games, m.hours)}
      style={{ aspectRatio: 4 / 5, padding: space[4], borderRadius: radius.lg, borderCurve: "continuous", overflow: "hidden", backgroundColor: g.bg, justifyContent: "space-between" }}>
      <Row style={{ justifyContent: "space-between" }}>
        <Logo size={14} color={g.logo} />
        <T v="caption" tone={g.muted}>{m.month.slice(0, 4)}</T>
      </Row>
      <Weeks weeks={m.weeks} empty={g.empty} />
      <View style={{ gap: stack.pair }}>
        <Row style={{ alignItems: "baseline", gap: space[2] }}>
          <T v="scoreL" tone={g.ink}>{String(games)}</T>
          <T v="label" tone={g.muted}>{en.home.monthGames(games)}</T>
        </Row>
        <T v="displayM" tone={g.ink} numberOfLines={1}>{name}</T>
      </View>
    </Press>
  );
}
