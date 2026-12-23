// A team's page (owner, 23 Dec 2026): its avatar, name, sport and size; its members with their roles; its upcoming games;
// Invite in the bar (the team's designed share card and link). The captain gets Edit; a member can Leave, with a
// confirmation. Reached from Your teams, Profile and a team's own link.
import { useState } from "react";
import { View } from "react-native";
import { Redirect, useLocalSearchParams, useRouter } from "expo-router";
import { en } from "@arena/copy";
import { Button, MEMBER_ROW_INSET, MemberRow, T, TeamAvatar, space, stack } from "@arena/ui-native";
import { Screen, TopBar } from "@/features/shared/Screen";
import { useNote } from "@/features/shared/actions";
import { shareThing } from "@/features/share";
import { Async, BottomBar, Group, GroupRow, Headline, SectionLabel, Settle, Shell, href, one, useScenarioParam } from "@/features/bookings/lib";
import { useApp } from "@/lib/store";
import { ME } from "@arena/mocks";
import { failText, isCaptain, leaveTeam, teamShare, useTeam, useTeamAction } from "./data";
import { ConfirmSheet, GameRow, TeamSkeleton } from "./parts";

const P = en.teams.page;

export function TeamScreen() {
  useScenarioParam();
  const router = useRouter();
  const id = one(useLocalSearchParams<{ id: string }>().id);
  const session = useApp((s) => s.session);
  const q = useTeam(id);
  const note = useNote((s) => s.show);
  const [leaving, setLeaving] = useState(false);
  const leave = useTeamAction(leaveTeam, () => { setLeaving(false); router.replace(href("/teams")); });
  if (!session) return <Redirect href={{ pathname: "/sign-up", params: { returnTo: `/teams/${id}` } }} />;
  const me = session.user.id ?? ME.id;
  const team = q.data;
  const captain = !!team && isCaptain(team, me);
  return (
    <Shell bar={team && <BottomBar><Button icon="share" onPress={() => shareThing(teamShare(team))}>{P.invite}</Button></BottomBar>}>
      <Screen bottom="bar">
        <TopBar onBack="router" right={captain ? <Button variant="ghost" size="s" full={false} onPress={() => router.push(href(`/teams/${id}/edit`))}>{P.edit}</Button> : undefined} />
        <Async q={q} skeleton={<TeamSkeleton />}>
          {(t) => (
            <View style={{ gap: stack.section }}>
              <Settle i={0} style={{ gap: stack.group }}>
                <TeamAvatar size={96} name={t.name} avatar={t.avatar} sport={t.sport} />
                <View style={{ gap: stack.pair }}>
                  <Headline style={{ marginTop: 0, marginBottom: 0 }}>{t.name}</Headline>
                  <T v="body" tone="secondary">{en.teams.line(en.sport[t.sport], t.members.length)}</T>
                </View>
              </Settle>

              <Settle i={1} style={{ gap: stack.item }}>
                <SectionLabel>{P.members}</SectionLabel>
                <Group inset={MEMBER_ROW_INSET}>
                  {t.members.map((m) => (
                    <MemberRow key={m.id} name={m.name} avatarUrl={m.avatarUrl} role={m.role} roleLabel={en.teams.roles[m.role]} you={m.id === me ? en.teams.you : undefined} />
                  ))}
                </Group>
              </Settle>

              <Settle i={2} style={{ gap: stack.item }}>
                <SectionLabel>{P.games}</SectionLabel>
                {t.games.length ? (
                  <Group>{t.games.map((g) => <GameRow key={g.id} title={g.title} line={g.line} onPress={() => router.push(href(g.href))} />)}</Group>
                ) : (
                  <T v="body" tone="secondary">{P.noGames}</T>
                )}
              </Settle>

              {!captain && (
                <Settle i={3}>
                  <Group><GroupRow label={P.leave} icon="logout" onPress={() => setLeaving(true)} chevron={false} /></Group>
                </Settle>
              )}

              <ConfirmSheet open={leaving} onClose={() => setLeaving(false)} head={en.teams.confirm.leave.head(t.name)} body={en.teams.confirm.leave.body}
                go={en.teams.confirm.leave.go} keep={en.teams.confirm.leave.stay} loading={leave.isPending} error={leave.isError ? failText(leave.error, en.errors.server_error) : undefined}
                onGo={() => leave.mutate([id], { onSuccess: () => note(en.teams.left(t.name)) })} />
            </View>
          )}
        </Async>
      </Screen>
    </Shell>
  );
}
