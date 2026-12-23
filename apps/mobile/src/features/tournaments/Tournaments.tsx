// P18 Tournaments, a tab in the bottom bar since 22 Dec 2026: a sport filter, then three quiet sections (registration open, happening now, finished), one card per
// row (icon, name and badge; the arena's photo; the details). Your own tournaments sit under the headline as an accordion
// (YourTournaments), with the ones you run. "Start one" beside the headline opens P28 (owner, 22 Dec 2026, 12:56).
import { useState } from "react";
import Animated, { LinearTransition } from "react-native-reanimated";
import { ScrollView, View } from "react-native";
import { useRouter } from "expo-router";
import { useQuery } from "@tanstack/react-query";
import type { Sport } from "@arena/api";
import { en } from "@arena/copy";
import type { Tournament } from "@arena/mocks";
import { Button, Chip, EmptyState, Row, TournamentCard, buzz, dur, ease, gutter, photoUri, space, stack, useScreenPx } from "@arena/ui-native";
import { Screen } from "@/features/shared/Screen";
import { useNote } from "@/features/shared/actions";
import { Async, Headline, RowsSkeleton, SectionLabel, href, Settle, useScenarioParam } from "@/features/bookings/lib";
import { arenaOf, cardStatus, datesLine, joinedAs, listTournaments, useTournamentsLocal } from "./data";
import { YourTournaments } from "./YourTournaments";
import { feeLabel, isMine, listed } from "./organise";

const SPORTS: readonly (Sport | "all")[] = ["all", "football5", "football11", "basketball", "padel"];
const NEAR = "near";
const section = (t: Tournament) => (t.status === "ongoing" ? "now" : t.status === "finished" || t.status === "cancelled" ? "finished" : "open");

export function TournamentsScreen() {
  useScenarioParam();
  // Cards are the screen less the gutters: the 960 webp, not the full jpg, on a 3x phone.
  const px = useScreenPx() - 2 * gutter;
  const router = useRouter();
  const [sport, setSport] = useState<Sport | "all">("all");
  const [mineOpen, setMineOpen] = useState(false);
  const local = useTournamentsLocal((s) => s.joined);
  // "Notify me" on the empty list: a saved flag (POST /tournaments/notify, TODO(api)), a toast, and the button goes.
  const notifyOn = useTournamentsLocal((s) => !!s.notify[NEAR]);
  const setNotify = useTournamentsLocal((s) => s.setNotify);
  const note = useNote((s) => s.show);
  const q = useQuery({ queryKey: ["tournaments"], queryFn: listTournaments });
  return (
    <Screen bottom="tabs">
      <Settle>
      <Row style={{ gap: space[3], justifyContent: "space-between", flexWrap: "wrap", marginTop: space[3], marginBottom: stack.group }}>
        <Headline style={{ marginTop: 0, marginBottom: 0, flexShrink: 1 }}>{en.tournaments.title}</Headline>
        <Button variant="secondary" size="s" full={false} icon="plus" onPress={() => router.push(href("/tournaments/new"))}>{en.tournaments.create.entry}</Button>
      </Row>
      </Settle>
      <Settle i={1}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -gutter }} contentContainerStyle={{ paddingHorizontal: gutter, gap: space[2] }}>
        {SPORTS.map((s) => <Chip key={s} selected={sport === s} onPress={() => setSport(s)}>{s === "all" ? en.core.explore.all : en.sport[s]}</Chip>)}
      </ScrollView>
      </Settle>
      <View style={{ marginTop: stack.block }}>
        <Async q={q} skeleton={<RowsSkeleton rows={2} height={400} />} empty={(all) => all.length ? null : (
          <EmptyState art="bracket" title={en.tournaments.noneNear} body={en.emptyStates.tournamentsNear.body}
            action={notifyOn ? undefined : en.core.arena.notifyMe} onAction={() => { setNotify(NEAR); buzz("light"); note(en.tournaments.notifyNear); }} />
        )}>
          {(all) => {
            const list = all.filter((t) => listed(t) && (sport === "all" || t.sport === sport));
            const mine = all.filter((t) => joinedAs(t, local) || isMine(t));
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
                          <TournamentCard key={t.id} name={t.name} sport={t.sport} dates={datesLine(t)} fee={feeLabel(t)}
                            taken={t.teamsTaken} total={t.teamsTotal} status={cardStatus(t)} photo={photo ? { uri: photoUri(photo.url, px), alt: photo.alt, thumbhash: photo.thumbhash } : undefined}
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
