// P25 Profile and settings: you (photo, name, your score and area, your level, your sports), your progress (this week's
// rings and streak, the trophy shelf), a few numbers led by the player card, then the settings in quiet groups:
// preferences (appearance with three small previews, data saver), alerts per type, money and reviews, saved, help,
// terms, the merchant door, and log out last.
import { useState } from "react";
import { View } from "react-native";
import { useRouter } from "expo-router";
import { useQuery } from "@tanstack/react-query";
import { en } from "@arena/copy";
import { arenaName } from "@arena/format";
import { ARENAS, ME, MY_REVIEWS, OWNER, PLAYER_SPORTS, PLAYER_STATS } from "@arena/mocks";
import { Avatar, Chip, Press, Row, SelectFill, T, TEAM_ROW_INSET, TeamRow, c, photoUri, radius, space, stack } from "@arena/ui-native";
import { api } from "@/lib/api";
import { keys, queryClient } from "@/lib/query";
import { useApp } from "@/lib/store";
import { Screen, TopBar } from "@/features/shared/Screen";
import { Group, GroupRow, SwitchRow, Headline, SectionLabel, href, Settle, useScenarioParam } from "@/features/bookings/lib";
import { useFeedLocal } from "@/features/feed/data";
import { useMyTeams } from "@/features/teams/data";
import { useAccountLocal, type AlertType, type Appearance } from "./data";
import { AccountSheet, type AccountSheetName } from "./sheets";
import { PREF_SPORTS, prefsSummary } from "@/features/auth/prefs";
import { useTournamentsLocal } from "@/features/tournaments/data";
import { playerRecord } from "@/features/tournaments/stats";
import { useProgress } from "@/features/game/data";
import { LevelRow, ProgressSkeleton, ScoreRow, TrophyShelf, WeekCard } from "@/features/game/parts";
import { ScoreSheet, UnlockHost } from "@/features/game/sheets";

const APPEARANCES: Appearance[] = ["dark", "light", "system"];

export function ProfileScreen() {
  useScenarioParam();
  const router = useRouter();
  const session = useApp((s) => s.session);
  const setSession = useApp((s) => s.setSession);
  const setMode = useApp((s) => s.setMode);
  const merchantArenaId = useApp((s) => s.merchantArenaId);
  const resetWalkthrough = useApp((s) => s.resetWalkthrough);
  const appearance = useAccountLocal((s) => s.appearance);
  const setAppearance = useAccountLocal((s) => s.setAppearance);
  const alerts = useAccountLocal((s) => s.alerts);
  const setAlert = useAccountLocal((s) => s.setAlert);
  const savedCount = useAccountLocal((s) => s.saved.length);
  const dataSaver = useFeedLocal((s) => s.dataSaver);
  const setDataSaver = useFeedLocal((s) => s.setDataSaver);
  const me = useQuery({ queryKey: keys.me, queryFn: () => api().auth.me() });
  const user = me.data ?? ME;
  const teams = useMyTeams();
  const [sheet, setSheet] = useState<AccountSheetName | null>(null);
  // Progress (owner, 22 Dec 2026: "badges, accolades, payer score (like snap score)"): the score and level under the
  // name, the week's rings and streak, the cabinet and the player card.
  const progress = useProgress();
  const [scoreOpen, setScoreOpen] = useState(false);
  const prefs = me.data?.prefs ?? session?.user.prefs;
  const sports = prefs?.sports.length ? PREF_SPORTS.filter((s) => prefs.sports.includes(s)) : PLAYER_SPORTS;
  const editPrefs = () => router.push(href("/preferences?edit=1"));
  const favourite = ARENAS.find((a) => a.id === PLAYER_STATS.favouriteArenaId);
  const joinedLocal = useTournamentsLocal((s) => s.joined);
  const record = playerRecord(user.name, joinedLocal);
  const logOut = () => { setSession(null); queryClient.clear(); router.replace("/home"); };
  const toMerchant = () => { setMode("merchant", merchantArenaId ?? OWNER.id); router.replace(href("/today?switched=1")); };
  let i = 0;
  return (
    <Screen bottom="none">
      <TopBar onBack="router" />
      <View style={{ gap: stack.section }}>
        <Settle i={i++} style={{ gap: stack.group }}>
          <Row style={{ gap: space[4] }}>
            <Avatar name={user.name || ME.name} src={photoUri(user.avatarUrl ?? "/tiles/avatar.jpg")} size={72} />
            <View style={{ flex: 1, gap: space[2] }}>
              <Headline style={{ marginTop: 0, marginBottom: 0 }}>{user.name || ME.name}</Headline>
              {progress.data
                ? <ScoreRow progress={progress.data} onScore={() => setScoreOpen(true)} area={user.area ?? ME.area} />
                : <T v="body" tone="secondary">{user.area ?? ME.area}</T>}
            </View>
          </Row>
          {progress.data && <LevelRow progress={progress.data} />}
          <Row style={{ gap: space[2], flexWrap: "wrap" }}>
            {sports.map((s) => <Chip key={s} selected onPress={editPrefs}>{en.sport[s]}</Chip>)}
          </Row>
        </Settle>

        <Settle i={i++} style={{ gap: stack.group }}>
          {progress.data ? (
            <View style={{ gap: stack.block }}>
              <WeekCard progress={progress.data} />
              <TrophyShelf progress={progress.data} />
            </View>
          ) : progress.isPending ? <ProgressSkeleton /> : null}
          <Group>
            {progress.data && <GroupRow label={en.progress.card.title} value={String(progress.data.card.rating)} onPress={() => router.push(href("/player-card"))} />}
            <GroupRow label={en.account.gamesPlayed} value={String(PLAYER_STATS.gamesPlayed)} />
            <GroupRow label={en.tournaments.stats.profileRow} value={record.joined ? en.tournaments.stats.profileValue(record.played, record.won, record.goals) : en.tournaments.stats.noneYet} onPress={() => router.push(href("/tournaments/mine"))} />
            <GroupRow label={en.core.prefs.row} value={prefsSummary(prefs) ?? en.core.prefs.notSet} onPress={editPrefs} />
            {favourite && <GroupRow label={en.account.favourite} value={arenaName(favourite)} onPress={() => router.push(href(`/arena/${favourite.id}`))} />}
          </Group>
        </Settle>

        <Settle i={i++} style={{ gap: stack.item }}>
          <SectionLabel>{en.menu.teams}</SectionLabel>
          <Group inset={TEAM_ROW_INSET}>
            {(teams.data ?? []).map((t) => <TeamRow key={t.id} name={t.name} avatar={t.avatar} sport={t.sport} line={en.teams.line(en.sport[t.sport], t.members.length)} onPress={() => router.push(href(`/teams/${t.id}`))} />)}
            {teams.data?.length === 0 && <GroupRow label={en.emptyStates.profileTeams} tone="secondary" />}
            <GroupRow label={en.teams.create} icon="plus" onPress={() => router.push(href("/teams/new"))} />
            <GroupRow label={en.account.personal} onPress={() => setSheet("personal")} />
          </Group>
        </Settle>

        <Settle i={i++} style={{ gap: stack.item }}>
          <SectionLabel>{en.account.appearance}</SectionLabel>
          <Group>
            <View style={{ padding: space[5], gap: stack.item }}>
              <Row style={{ gap: space[3] }}>
                {APPEARANCES.map((a) => <AppearanceTile key={a} a={a} selected={appearance === a} onPress={() => setAppearance(a)} />)}
              </Row>
              {appearance !== "dark" && <T v="caption" tone="secondary">{en.account.lightLater}</T>}
            </View>
            <SwitchRow value={dataSaver} onChange={setDataSaver} label={en.account.dataSaver} />
          </Group>
        </Settle>

        <Settle i={i++} style={{ gap: stack.item }}>
          <SectionLabel>{en.account.alerts}</SectionLabel>
          <Group>
            {(Object.keys(en.account.alertTypes) as AlertType[]).map((k) => (
              <SwitchRow key={k} value={alerts[k]} onChange={(v) => setAlert(k, v)} label={en.account.alertTypes[k]} />
            ))}
          </Group>
        </Settle>

        <Settle i={i++}>
          <Group>
            <GroupRow label={en.account.paymentHistory} value={en.menu.paymentsValue} onPress={() => setSheet("payments")} />
            <GroupRow label={en.account.reviews} value={String(MY_REVIEWS.length)} onPress={() => setSheet("reviews")} />
            <GroupRow label={en.account.saved} value={String(savedCount)} onPress={() => router.push(href("/saved"))} />
          </Group>
        </Settle>

        <Settle i={i++}>
          <Group>
            <GroupRow label={en.account.help} onPress={() => setSheet("help")} />
            <GroupRow label={en.core.menu.howItWorks} onPress={() => { resetWalkthrough(); router.push("/walkthrough"); }} />
            <GroupRow label={en.account.terms} onPress={() => setSheet("terms")} />
          </Group>
        </Settle>

        <Settle i={i++}>
          <Group>
            {merchantArenaId
              ? <GroupRow label={en.core.menu.switchMerchant} onPress={toMerchant} />
              : <GroupRow label={en.account.ownVenue} onPress={() => router.push(href("/become-a-merchant"))} />}
          </Group>
        </Settle>

        <Settle i={i++}>
          <Group><GroupRow label={en.account.logOut} icon="logout" tone="error" onPress={logOut} chevron={false} /></Group>
        </Settle>
      </View>
      <AccountSheet which={sheet} onClose={() => setSheet(null)} user={user} />
      <ScoreSheet open={scoreOpen} onClose={() => setScoreOpen(false)} progress={progress.data} />
      <UnlockHost progress={progress.data} />
    </Screen>
  );
}

/** A small preview of each appearance: the canvas, one card, the live dot. Only dark is built; the others are promised. */
function AppearanceTile({ a, selected, onPress }: { a: Appearance; selected: boolean; onPress: () => void }) {
  const dark = { bg: c.surface.canvas, card: c.surface.raised };
  const light = { bg: c.surface.inverse, card: c.line.inverse };
  const half = a === "system";
  const left = a === "light" ? light : dark;
  const right = a === "light" ? light : half ? light : dark;
  return (
    <Press onPress={onPress} accessibilityRole="radio" accessibilityState={{ checked: selected }} accessibilityLabel={en.account.appearances[a]}
      style={{ flex: 1, alignItems: "center", gap: space[2], padding: space[2], borderRadius: radius.md, overflow: "hidden" }}>
      <SelectFill on={selected} />
      <View style={{ width: "100%", aspectRatio: 4 / 3, borderRadius: radius.xs, overflow: "hidden", flexDirection: "row" }}>
        {[left, right].map((side, i) => (
          <View key={i} style={{ flex: 1, backgroundColor: side.bg, padding: space[2], justifyContent: "flex-end" }}>
            <View style={{ height: 14, borderRadius: 4, backgroundColor: side.card }} />
          </View>
        ))}
        <View style={{ position: "absolute", top: space[2], left: space[2], width: 6, height: 6, borderRadius: 3, backgroundColor: c.status.live.dot }} />
      </View>
      <T v="caption" tone={selected ? "primary" : "secondary"} numberOfLines={1}>{en.account.appearances[a]}</T>
      {a === "dark" && <T v="caption" tone={selected ? "primary" : "secondary"} style={{ marginTop: -space[1] }}>{en.account.appearanceDefault}</T>}
    </Press>
  );
}
