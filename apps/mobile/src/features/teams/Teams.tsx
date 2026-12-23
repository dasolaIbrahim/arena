// Your teams (owner, 23 Dec 2026): each team as a row (its avatar, name, sport and players), "No teams yet" when there are
// none, and the one action, Create a team, in the bar at the bottom. Reached from the Menu and from Profile.
import { Redirect, useRouter } from "expo-router";
import { en } from "@arena/copy";
import { Button, EmptyState, TEAM_ROW_INSET, TeamRow } from "@arena/ui-native";
import { Screen, TopBar } from "@/features/shared/Screen";
import { Async, BottomBar, Group, Headline, Settle, Shell, href, useScenarioParam } from "@/features/bookings/lib";
import { useApp } from "@/lib/store";
import { useMyTeams } from "./data";
import { TeamsSkeleton } from "./parts";

const T = en.teams;

export function TeamsScreen() {
  useScenarioParam();
  const router = useRouter();
  const session = useApp((s) => s.session);
  const q = useMyTeams();
  if (!session) return <Redirect href={{ pathname: "/sign-up", params: { returnTo: "/teams" } }} />;
  return (
    <Shell bar={<BottomBar><Button icon="plus" onPress={() => router.push(href("/teams/new"))}>{T.create}</Button></BottomBar>}>
      <Screen bottom="bar">
        <TopBar onBack="router" />
        <Headline>{T.title}</Headline>
        <Async q={q} skeleton={<TeamsSkeleton />}>
          {(teams) => teams.length === 0 ? (
            <EmptyState art="pin" title={T.empty.title} body={T.empty.body} />
          ) : (
            <Settle>
              <Group inset={TEAM_ROW_INSET}>
                {teams.map((t) => <TeamRow key={t.id} name={t.name} avatar={t.avatar} sport={t.sport} line={T.line(en.sport[t.sport], t.members.length)} onPress={() => router.push(href(`/teams/${t.id}`))} />)}
              </Group>
            </Settle>
          )}
        </Async>
      </Screen>
    </Shell>
  );
}
