// "Your tournaments" on the Tournaments tab, as an accordion (owner, 22 Dec 2026: "more interesting arcodion layout").
// Folded, it is one stacked card: the tournament that matters most right now at a glance (a live score, your place, or
// when it starts), your form or the sport on the right. Opened, each of your tournaments is a row that opens it. The ones
// you run (P29) say "You run this" and open the organiser's view.
import { View } from "react-native";
import { FadeOut } from "react-native-reanimated";
import { useRouter } from "expo-router";
import { StatusSymbol, type Status } from "@arena/brand/native";
import { en, ordinal } from "@arena/copy";
import { clock, day } from "@arena/format";
import { SPORT_ICON } from "@arena/icons";
import type { Tournament } from "@arena/mocks";
import { FormDots, Icon, Press, Rise, Row, StackedCard, StackHeader, T, c, dur, radius, space, stack, type } from "@arena/ui-native";
import { href } from "@/features/bookings/lib";
import { liveMatch, myNextMatch } from "./data";
import { isMine } from "./organise";
import { teamStat } from "./stats";

const G = en.tournaments.glance;
const R = en.tournaments.run;
const ORDER: Record<Tournament["status"], number> = { ongoing: 0, few: 1, open: 1, full: 1, closed: 1, finished: 2, cancelled: 3 };

// A finished tournament has no brand status: a quiet trophy marks it (red stays for closed and destructive only).
interface Glance { status: Status | "done"; line: string; big: string; aside?: string; row: string }

function Mark({ status, size }: { status: Glance["status"]; size: 12 | 16 }) {
  return status === "done" ? <Icon name="tournaments" size={16} color={c.text.secondary} /> : <StatusSymbol status={status} size={size} pulse={status === "live"} />;
}

/** One you run with no team of your own in it, or not started yet: the organiser's numbers. */
function runGlance(t: Tournament): Glance {
  const games = t.rounds?.flatMap((r) => r.matches) ?? [];
  const played = games.filter((m) => m.winner).length;
  if (t.status === "finished" || t.status === "cancelled") {
    return { status: "done", line: t.name, big: "–", row: `${R.youRun} · ${t.winner ? R.wonBy(t.winner) : t.status === "cancelled" ? en.tournament.status.cancelled : en.tournament.status.finished}` };
  }
  if (t.status === "ongoing") return { status: "booked", line: t.name, big: `${played}/${games.length}`, aside: R.glanceGames, row: `${R.youRun} · ${R.gamesPlayed(played, games.length)}` };
  return { status: "available", line: t.name, big: `${t.teams.length}/${t.teamsTotal}`, aside: R.glanceTeams, row: `${R.youRun} · ${R.teamsIn(t.teams.length, t.teamsTotal)}` };
}

/** What one of your tournaments says at a glance, from your team's side (or the organiser's, for one you run). */
function glance(t: Tournament, team: string): Glance {
  if (isMine(t) && (!team || t.status === "open" || t.status === "cancelled")) return runGlance(t);
  if (isMine(t)) { const g = glanceAsTeam(t, team); return { ...g, row: `${R.youRun} · ${g.row}` }; }
  return glanceAsTeam(t, team);
}

function glanceAsTeam(t: Tournament, team: string): Glance {
  const s = teamStat(t, team);
  const m = myNextMatch(t, team);
  const home = m?.a.name === team;
  const opp = m ? (home ? m.b.name : m.a.name) : undefined;
  if (t.status === "finished" || t.status === "cancelled") {
    const line = t.winner === team ? G.won : s ? G.finished(s.pos) : en.tournament.status.finished;
    return { status: "done", line: t.name, big: s ? ordinal(s.pos) : "–", aside: t.winner === team ? G.won : undefined, row: line };
  }
  if (m?.live && opp) {
    const us = (home ? m.a.score : m.b.score) ?? 0;
    const them = (home ? m.b.score : m.a.score) ?? 0;
    return { status: "live", line: `${G.live} · ${t.name}`, big: `${us}–${them}`, aside: `vs ${opp}`, row: G.score(us, them, opp) };
  }
  if (t.status === "ongoing" && s?.pts !== undefined) {
    return { status: "booked", line: t.name, big: ordinal(s.pos), aside: G.pts(s.pts), row: en.tournaments.stats.position(s.pos, s.pts) };
  }
  if (m?.at && opp) return { status: "booked", line: t.name, big: clock(m.at), aside: day(m.at), row: G.next(opp, day(m.at)) };
  return { status: "available", line: t.name, big: day(t.start), aside: undefined, row: G.starts(day(t.start)) };
}

export function YourTournaments({ mine, joined, open, onToggle }: { mine: readonly Tournament[]; joined: (t: Tournament) => string | undefined; open: boolean; onToggle: (open: boolean) => void }) {
  const router = useRouter();
  // A game in play leads the stack, whoever runs the tournament.
  const sorted = [...mine].sort((a, b) => ORDER[a.status] - ORDER[b.status] || Number(!!liveMatch(b)) - Number(!!liveMatch(a)));
  const lead = sorted[0];
  if (!lead) return null;
  const team = joined(lead) ?? "";
  const g = glance(lead, team);
  const form = teamStat(lead, team)?.form ?? [];
  const go = (t: Tournament) => router.push(href(isMine(t) ? `/tournaments/${t.id}` : `/tournaments/mine?id=${t.id}`));

  if (!open) {
    return (
      <Rise key="folded" from={space[2]} exiting={FadeOut.duration(dur.change)}>
        <StackedCard onOpen={() => onToggle(true)} label={`${en.tournaments.mine}, ${mine.length}. ${g.line}, ${g.big}${g.aside ? `, ${g.aside}` : ""}`} hint={G.hint}>
          <Row style={{ justifyContent: "space-between", gap: space[3] }}>
            <T v="label" tone="secondary">{en.tournaments.mine}</T>
            <Row style={{ gap: space[1] }}>
              <T v="label" tone="secondary">{String(mine.length)}</T>
              <Icon name="down" size={16} color={c.text.secondary} />
            </Row>
          </Row>
          <Row style={{ gap: space[4], alignItems: "center" }}>
            <View style={{ flex: 1, gap: space[2] }}>
              <Row style={{ gap: space[2] }}>
                <Mark status={g.status} size={16} />
                <T v="label" numberOfLines={1} style={{ flexShrink: 1 }}>{g.line}</T>
              </Row>
              <Row style={{ gap: space[2], alignItems: "baseline" }}>
                <T v="scoreM">{g.big}</T>
                {g.aside && <T v="caption" tone="secondary" numberOfLines={1} style={{ flexShrink: 1 }}>{g.aside}</T>}
              </Row>
              {isMine(lead) ? <T v="caption" tone="tertiary" numberOfLines={1}>{team ? R.youRunTeam(team) : R.youRun}</T> : team ? <T v="caption" tone="tertiary" numberOfLines={1}>{G.team(team)}</T> : null}
            </View>
            {form.length >= 3 ? (
              <FormDots form={form.slice(-5)} label={form.map((f) => en.tournaments.stats.formWord[f]).join(", ")} size={10} />
            ) : (
              <View style={{ width: 56, height: 56, borderRadius: radius.md, backgroundColor: c.surface.base, alignItems: "center", justifyContent: "center" }}>
                <Icon name={SPORT_ICON[lead.sport]} size={32} />
              </View>
            )}
          </Row>
        </StackedCard>
      </Rise>
    );
  }

  return (
    <Rise key="open" from={space[2]} exiting={FadeOut.duration(dur.change)} style={{ gap: stack.item }}>
      <StackHeader title={en.tournaments.mine} onClose={() => onToggle(false)} />
      {sorted.map((t, i) => {
        const gt = glance(t, joined(t) ?? "");
        return (
          <Rise key={t.id} delay={i * 40} from={space[2]}>
              <Press onPress={() => go(t)} accessibilityRole="button" accessibilityLabel={`${t.name}, ${gt.row}`}
                style={{ flexDirection: "row", alignItems: "center", gap: space[4], padding: space[4], paddingRight: space[3], borderRadius: radius.lg, backgroundColor: c.surface.base }}>
                <View style={{ width: 40, height: 40, borderRadius: radius.sm, backgroundColor: c.surface.raised, alignItems: "center", justifyContent: "center" }}>
                  <Icon name={SPORT_ICON[t.sport]} size={24} />
                </View>
                <View style={{ flex: 1, gap: space[1] }}>
                  <T v="bodyStrong" numberOfLines={1}>{t.name}</T>
                  <Row style={{ gap: space[2], alignItems: "flex-start" }}>
                    <View style={{ height: type.caption.lineHeight, justifyContent: "center" }}><Mark status={gt.status} size={12} /></View>
                    <T v="caption" tone={gt.status === "live" ? "live" : "secondary"} numberOfLines={2} style={{ flexShrink: 1 }}>{gt.row}</T>
                  </Row>
                </View>
                <Icon name="chevron" size={20} color={c.text.tertiary} />
              </Press>
          </Rise>
        );
      })}
    </Rise>
  );
}
