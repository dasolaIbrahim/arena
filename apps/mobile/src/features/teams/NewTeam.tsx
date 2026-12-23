// Create a team (owner, 23 Dec 2026: "yes"). One calm form: a live preview of the team's avatar, the name, the sport,
// then the avatar itself (initials, a badge from the designed set, or a photo; skip it and the initials stay). The one
// action, Create team, sits in the bar. Then "Invite your team": the team's designed share card and its link.
import { useState } from "react";
import { View } from "react-native";
import { Redirect, useRouter } from "expo-router";
import { useQuery } from "@tanstack/react-query";
import { SPORT_ICON } from "@arena/icons";
import { Sport } from "@arena/api";
import { en } from "@arena/copy";
import { Banner, Button, Chip, Input, T, TeamAvatar, buzz, space, stack } from "@arena/ui-native";
import type { Team } from "@arena/mocks";
import { TEAM_NAME } from "@arena/mocks";
import { Screen, TopBar } from "@/features/shared/Screen";
import { useNote } from "@/features/shared/actions";
import { SharePreview, shareThing } from "@/features/share";
import { useApp } from "@/lib/store";
import { BottomBar, Headline, SectionLabel, Settle, Shell, href, useScenarioParam } from "@/features/bookings/lib";
import { FRESH_AVATAR, toAvatar, type AvatarDraft } from "./avatar";
import { createTeam, failText, inviteLink, nameOk, teamShare, useTeamAction } from "./data";
import { AvatarEditor, TeamLink } from "./parts";

const N = en.teams.new;
const SPORTS = Sport.options;

export function NewTeamScreen() {
  useScenarioParam();
  const router = useRouter();
  const [name, setName] = useState("");
  const [sport, setSport] = useState<Sport>("football5");
  const [draft, setDraft] = useState<AvatarDraft>(FRESH_AVATAR);
  const [made, setMade] = useState<Team | null>(null);
  const make = useTeamAction(createTeam, (t) => { buzz("success"); setMade(t); });
  const session = useApp((s) => s.session);
  if (!session) return <Redirect href={{ pathname: "/sign-up", params: { returnTo: "/teams/new" } }} />;
  if (made) return <Invited team={made} onDone={() => router.replace(href(`/teams/${made.id}`))} />;

  const why = nameOk(name) ? undefined : N.need;
  const go = () => make.mutate([{ name, sport, avatar: toAvatar(draft) }]);
  return (
    <Shell bar={<BottomBar><Button disabled={!!why} reason={why} loading={make.isPending} onPress={go}>{N.make}</Button></BottomBar>}>
      <Screen bottom="bar">
        <TopBar onBack="router" />
        <Headline>{N.headline}</Headline>
        <View style={{ gap: stack.block }}>
          {make.isError && <Banner tone="warning" action={en.actions.retry} onAction={go}>{failText(make.error, N.failed)}</Banner>}
          <Settle i={0} style={{ alignItems: "center", paddingVertical: space[2] }}>
            <TeamAvatar size={96} name={name.trim() || N.namePlaceholder} avatar={toAvatar(draft)} sport={sport} />
          </Settle>
          <Settle i={1} style={{ gap: stack.group }}>
            <Input label={N.name} value={name} onChangeText={setName} placeholder={N.namePlaceholder} autoCapitalize="words" maxLength={TEAM_NAME.max} returnKeyType="done" />
            <View style={{ gap: stack.item }}>
              <SectionLabel>{N.sport}</SectionLabel>
              <View style={{ flexDirection: "row", flexWrap: "wrap", gap: space[2] }}>
                {SPORTS.map((s) => <Chip key={s} icon={SPORT_ICON[s]} selected={sport === s} onPress={() => setSport(s)}>{en.sport[s]}</Chip>)}
              </View>
            </View>
          </Settle>
          <Settle i={2} style={{ gap: stack.item }}>
            <SectionLabel>{en.teams.avatar.label}</SectionLabel>
            <AvatarEditor name={name.trim() || N.namePlaceholder} sport={sport} value={draft} onChange={setDraft} />
          </Settle>
        </View>
      </Screen>
    </Shell>
  );
}

/** Made: the team's designed card and link, and Send the invite. Not now goes on to the team. */
function Invited({ team, onDone }: { team: Team; onDone: () => void }) {
  const I = en.teams.invite;
  const note = useNote((s) => s.show);
  const item = teamShare(team);
  const link = useQuery({ queryKey: ["team-invite", team.id], queryFn: () => inviteLink(team.id) });
  return (
    <Shell bar={
      <BottomBar>
        <Button icon="share" onPress={() => shareThing(item)}>{I.send}</Button>
        <Button variant="ghost" size="m" onPress={onDone}>{I.later}</Button>
      </BottomBar>
    }>
      <Screen bottom="bar">
        <TopBar onBack={onDone} />
        <Headline>{I.headline}</Headline>
        <Settle style={{ gap: stack.block }}>
          <T v="body" tone="secondary">{I.line}</T>
          <SharePreview item={item} />
          <TeamLink url={link.data?.url ?? item.url} onCopy={() => note(I.copied)} />
        </Settle>
      </Screen>
    </Shell>
  );
}
