// P18 Tournaments, a tab in the bottom bar since 22 Dec 2026: a sport filter, then three quiet sections (registration open, happening now, finished), one card per
// row (icon, name and badge; the arena's photo; the details). Your own tournaments sit under the headline as an accordion
// (YourTournaments).
import { useState } from "react";
import Animated, { LinearTransition } from "react-native-reanimated";
import { ScrollView, View } from "react-native";
import { useRouter } from "expo-router";
import { useQuery } from "@tanstack/react-query";
import type { Sport } from "@arena/api";
import { en } from "@arena/copy";
import { naira } from "@arena/format";
import type { Tournament } from "@arena/mocks";
import { Chip, EmptyState, TournamentCard, dur, ease, gutter, photoUri, space, stack } from "@arena/ui-native";
import { Screen } from "@/features/shared/Screen";
import { Async, Headline, RowsSkeleton, SectionLabel, href, Settle, useScenarioParam } from "@/features/bookings/lib";
import { arenaOf, cardStatus, datesLine, joinedAs, listTournaments, useTournamentsLocal } from "./data";
import { YourTournaments } from "./YourTournaments";

const SPORTS: readonly (Sport | "all")[] = ["all", "football5", "basketball", "padel"];
const section = (t: Tournament) => (t.status === "ongoing" ? "now" : t.status === "finished" || t.status === "cancelled" ? "finished" : "open");

export function TournamentsScreen() {
  useScenarioParam();
  const router = useRouter();
  const [sport, setSport] = useState<Sport | "all">("all");
  const [mineOpen, setMineOpen] = useState(false);
  const local = useTournamentsLocal((s) => s.joined);
  const q = useQuery({ queryKey: ["tournaments"], queryFn: listTournaments });
  return (
    <Screen bottom="tabs">
      <Headline>{en.tournaments.title}</Headline>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -gutter }} contentContainerStyle={{ paddingHorizontal: gutter, gap: space[2] }}>
        {SPORTS.map((s) => <Chip key={s} selected={sport === s} onPress={() => setSport(s)}>{s === "all" ? en.core.explore.all : en.sport[s]}</Chip>)}
      </ScrollView>
      <View style={{ marginTop: stack.block }}>
        <Async q={q} skeleton={<RowsSkeleton rows={2} height={400} />} empty={(all) => all.length ? null : <EmptyState title={en.tournaments.noneNear} body={en.empty.tournaments} action={en.core.arena.notifyMe} />}>
          {(all) => {
            const list = all.filter((t) => sport === "all" || t.sport === sport);
            const mine = all.filter((t) => joinedAs(t, local));
            let i = 0;
            return (
              <View style={{ gap: stack.block }}>
                {mine.length > 0 && (
                  <Settle i={i++}>
                    <YourTournaments mine={mine} joined={(t) => joinedAs(t, local)} open={mineOpen} onToggle={setMineOpen} />
                  </Settle>
                )}
                {/* The sections glide when "Your tournaments" opens or folds above them. */}
                <Animated.View layout={LinearTransition.duration(dur.change).easing(ease)} style={{ gap: stack.block }}>
                {(["open", "now", "finished"] as const).map((k) => {
                  const items = list.filter((t) => section(t) === k);
                  return items.length ? (
                    <Settle key={k} i={i++} style={{ gap: stack.item }}>
                      <SectionLabel>{en.tournaments.sections[k]}</SectionLabel>
                      {items.map((t) => {
                        const photo = arenaOf(t)?.photo;
                        return (
                          <TournamentCard key={t.id} name={t.name} sport={t.sport} dates={datesLine(t)} fee={en.tournaments.perTeam(naira(t.feeKobo))}
                            taken={t.teamsTaken} total={t.teamsTotal} status={cardStatus(t)} photo={photo ? { uri: photoUri(photo.url), alt: photo.alt, thumbhash: photo.thumbhash } : undefined}
                            onOpen={() => router.push(href(`/tournaments/${t.id}`))} />
                        );
                      })}
                    </Settle>
                  ) : null;
                })}
                </Animated.View>
              </View>
            );
          }}
        </Async>
      </View>
    </Screen>
  );
}
