// Your player card, after the FC card (owner, 22 Dec 2026: "soccer games"): the card is the one thing on the screen,
// the rating explained in one line under it, and Share in the bar at the foot.
import { View } from "react-native";
import { useQuery } from "@tanstack/react-query";
import { en } from "@arena/copy";
import { SPORT_ICON } from "@arena/icons";
import { ME } from "@arena/mocks";
import { Button, PlayerCard, Skeleton, T, photoUri, radius, stack } from "@arena/ui-native";
import { api } from "@/lib/api";
import { keys } from "@/lib/query";
import { Screen, TopBar } from "@/features/shared/Screen";
import { Async, BottomBar, Settle, Shell, useScenarioParam } from "@/features/bookings/lib";
import { shareText } from "@/features/shared/actions";
import { levelWords, useProgress } from "./data";

export function PlayerCardScreen() {
  useScenarioParam();
  const q = useProgress();
  const me = useQuery({ queryKey: keys.me, queryFn: () => api().auth.me() });
  const user = me.data ?? ME;
  const k = en.progress.card;
  const name = user.name || ME.name;
  const share = () => q.data && void shareText(k.shareText(name, q.data.card.rating));
  return (
    <Shell bar={q.data ? <BottomBar><Button icon="share" onPress={share}>{k.share}</Button></BottomBar> : undefined}>
      <Screen bottom="bar">
        <TopBar onBack="router" title={k.title} />
        <View style={{ height: stack.group }} />
        <Async q={q} skeleton={<Skeleton height={520} radius={radius.xl} />}>
          {(p) => {
            const lv = levelWords(p.score);
            const c = p.card;
            const s = k.stats;
            return (
              <View style={{ gap: stack.group }}>
                <Settle i={0}>
                  <PlayerCard name={name} rating={String(c.rating)} sportIcon={SPORT_ICON[c.sport]} sportLabel={en.sport[c.sport]}
                    photo={photoUri(user.avatarUrl ?? "/tiles/avatar.jpg")} tierLine={k.tierLine(lv.level, lv.tierName)}
                    label={k.a11y(name, c.rating, lv.tierName)}
                    stats={[
                      { value: String(c.games), label: s.games },
                      { value: String(c.arenas), label: s.arenas },
                      { value: String(c.hours), label: s.hours },
                      { value: String(c.goals), label: s.goals },
                      { value: k.pct(c.onTimePct), label: s.onTime },
                      { value: String(c.assists), label: s.assists },
                    ]} />
                </Settle>
                <Settle i={1}>
                  <T v="caption" tone="secondary" style={{ textAlign: "center" }}>{k.ratingLine}</T>
                </Settle>
              </View>
            );
          }}
        </Async>
      </Screen>
    </Shell>
  );
}
