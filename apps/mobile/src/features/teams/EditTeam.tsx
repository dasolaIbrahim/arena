// Edit a team (owner, 23 Dec 2026). The captain renames it, changes its sport and avatar, makes someone captain, removes a
// member, or deletes it. Delete is the one red moment, behind its own confirmation. Save changes sits in the bar.
import { useState } from "react";
import { View } from "react-native";
import { Redirect, useLocalSearchParams, useRouter } from "expo-router";
import { Sport } from "@arena/api";
import { en } from "@arena/copy";
import { SPORT_ICON } from "@arena/icons";
import { ME, TEAM_NAME, type Team, type TeamMember } from "@arena/mocks";
import { Banner, BottomSheet, Button, Chip, Input, MEMBER_ROW_INSET, MemberRow, TeamAvatar, buzz, space, stack } from "@arena/ui-native";
import { Screen, TopBar } from "@/features/shared/Screen";
import { useNote } from "@/features/shared/actions";
import { Async, BottomBar, Group, GroupRow, Headline, SectionLabel, Settle, Shell, href, one, useScenarioParam } from "@/features/bookings/lib";
import { useApp } from "@/lib/store";
import { toAvatar, toDraft, type AvatarDraft } from "./avatar";
import { deleteTeam, failText, isCaptain, makeCaptain, nameOk, removeMember, updateTeam, useTeam, useTeamAction } from "./data";
import { AvatarEditor, ConfirmSheet, TeamSkeleton } from "./parts";

const E = en.teams.edit;
const SPORTS = Sport.options;

export function EditTeamScreen() {
  useScenarioParam();
  const id = one(useLocalSearchParams<{ id: string }>().id);
  const session = useApp((s) => s.session);
  const q = useTeam(id);
  if (!session) return <Redirect href={{ pathname: "/sign-up", params: { returnTo: `/teams/${id}/edit` } }} />;
  const me = session.user.id ?? ME.id;
  // Only the captain edits: anyone else is sent back to the team page.
  if (q.data && !isCaptain(q.data, me)) return <Redirect href={href(`/teams/${id}`)} />;
  if (!q.data) {
    return (
      <Shell>
        <Screen bottom="none">
          <TopBar onBack="router" />
          <Headline>{E.headline}</Headline>
          <Async q={q} skeleton={<TeamSkeleton />}>{() => null}</Async>
        </Screen>
      </Shell>
    );
  }
  return <Form team={q.data} me={me} />;
}

function Form({ team, me }: { team: Team; me: string }) {
  const router = useRouter();
  const note = useNote((s) => s.show);
  const [name, setName] = useState(team.name);
  const [sport, setSport] = useState(team.sport);
  const [draft, setDraft] = useState<AvatarDraft>(() => toDraft(team.avatar));
  const [option, setOption] = useState<TeamMember | null>(null);
  const [deleting, setDeleting] = useState(false);
  const save = useTeamAction(updateTeam, () => { buzz("success"); note(E.saved); router.back(); });
  const captain = useTeamAction(makeCaptain, (t) => { setOption(null); note(E.captainNow(t.members[0]?.name ?? "")); });
  const remove = useTeamAction(removeMember, () => { const gone = option?.name ?? ""; setOption(null); note(E.removed(gone)); });
  const del = useTeamAction(deleteTeam, () => { setDeleting(false); note(en.teams.deleted(team.name)); router.replace(href("/teams")); });

  const avatar = toAvatar(draft);
  const changed = name.trim().replace(/\s+/g, " ") !== team.name || sport !== team.sport || JSON.stringify(avatar) !== JSON.stringify(team.avatar);
  const why = nameOk(name) ? undefined : en.teams.new.need;
  const go = () => save.mutate([team.id, { name, sport, avatar }]);
  const memberError = captain.isError ? failText(captain.error, E.failed) : remove.isError ? failText(remove.error, E.failed) : undefined;
  return (
    <Shell bar={<BottomBar><Button disabled={!changed || !!why} reason={changed ? why : undefined} loading={save.isPending} onPress={go}>{E.save}</Button></BottomBar>}>
      <Screen bottom="bar">
        <TopBar onBack="router" />
        <Headline>{E.headline}</Headline>
        <View style={{ gap: stack.block }}>
          {save.isError && <Banner tone="warning" action={en.actions.retry} onAction={go}>{failText(save.error, E.failed)}</Banner>}
          <Settle i={0} style={{ alignItems: "center", paddingVertical: space[2] }}>
            <TeamAvatar size={96} name={name.trim() || team.name} avatar={avatar} sport={sport} />
          </Settle>
          <Settle i={1} style={{ gap: stack.group }}>
            <Input label={E.name} value={name} onChangeText={setName} autoCapitalize="words" maxLength={TEAM_NAME.max} returnKeyType="done" />
            <View style={{ gap: stack.item }}>
              <SectionLabel>{E.sport}</SectionLabel>
              <View style={{ flexDirection: "row", flexWrap: "wrap", gap: space[2] }}>
                {SPORTS.map((s) => <Chip key={s} icon={SPORT_ICON[s]} selected={sport === s} onPress={() => setSport(s)}>{en.sport[s]}</Chip>)}
              </View>
            </View>
          </Settle>
          <Settle i={2} style={{ gap: stack.item }}>
            <SectionLabel>{en.teams.avatar.label}</SectionLabel>
            <AvatarEditor name={name.trim() || team.name} sport={sport} value={draft} onChange={setDraft} />
          </Settle>
          <Settle i={3} style={{ gap: stack.item }}>
            <SectionLabel>{E.members}</SectionLabel>
            <Group inset={MEMBER_ROW_INSET}>
              {team.members.map((m) => (
                <MemberRow key={m.id} name={m.name} avatarUrl={m.avatarUrl} role={m.role} roleLabel={en.teams.roles[m.role]} you={m.id === me ? en.teams.you : undefined}
                  onPress={m.id === me ? undefined : () => setOption(m)} label={en.teams.options(m.name)} />
              ))}
            </Group>
          </Settle>
          <Settle i={4}>
            <Group><GroupRow label={E.delete} icon="trash" tone="error" onPress={() => setDeleting(true)} chevron={false} /></Group>
          </Settle>
        </View>
      </Screen>

      <BottomSheet open={!!option} onClose={() => setOption(null)} title={option?.name ?? ""} closeLabel={en.menu.close}
        footer={
          <View style={{ gap: space[3] }}>
            <Button variant="secondary" loading={captain.isPending} onPress={() => option && captain.mutate([team.id, option.id])}>{E.makeCaptain}</Button>
            <Button variant="secondary" loading={remove.isPending} onPress={() => option && remove.mutate([team.id, option.id])}>{E.remove}</Button>
          </View>
        }>
        {memberError ? <Banner tone="warning">{memberError}</Banner> : null}
      </BottomSheet>

      <ConfirmSheet open={deleting} onClose={() => setDeleting(false)} danger head={en.teams.confirm.delete.head(team.name)} body={en.teams.confirm.delete.body}
        go={en.teams.confirm.delete.go} keep={en.teams.confirm.delete.keep} loading={del.isPending} error={del.isError ? failText(del.error, E.failed) : undefined}
        onGo={() => del.mutate([team.id])} />
    </Shell>
  );
}
