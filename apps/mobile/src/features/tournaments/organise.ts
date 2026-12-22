// A tournament a player runs for their own people (P28 start it, P29 run it). Each call goes through `net` (the mock's
// latency and network scenarios) and the demo store in own.ts; screens call them through TanStack Query, so the list,
// the detail and "Your tournaments" all update after each change. Swap each body for the endpoint named above it.
import { Linking, Platform } from "react-native";
import { useMutation } from "@tanstack/react-query";
import { en } from "@arena/copy";
import { naira, time, weekday } from "@arena/format";
import { ApiError, type Sport } from "@arena/api";
import { ME, planEnd, renameInRun, scoreRun, shareFor, startRun, type Tournament, type TournamentGroupKind, type TournamentTeam } from "@arena/mocks";
import { queryClient } from "@/lib/query";
import { net } from "./data";
import { LABELS, ownOne, ownPut } from "./own";

export interface NewTournament {
  kind: TournamentGroupKind;
  name: string;
  group?: string;
  sport: Sport;
  format: "league" | "knockout";
  teams: number;
  /** "" to decide later. */
  arenaId: string;
  /** ISO instant of the first game. */
  start: string;
  kickoff: string;
  privacy: "invite" | "open";
  feeKobo: number;
}

const need = (id: string) => {
  const t = ownOne(id);
  if (!t) throw new ApiError("not_found");
  return t;
};
const code = () => Math.random().toString(36).slice(2, 8);

// TODO(api): POST /tournaments → Tournament (organiserKind "player", status "open", no teams yet).
export const createTournament = (d: NewTournament) => net(() => ownPut({
  id: `pt_${Date.now().toString(36)}`, name: d.name.trim(), sport: d.sport, arenaId: d.arenaId,
  organiser: { name: ME.name, verified: false }, organiserKind: "player", organiserId: ME.id,
  group: { kind: d.kind, name: d.group?.trim() || undefined }, privacy: d.privacy, inviteCode: code(), kickoff: d.kickoff,
  start: d.start, end: planEnd(d.format, d.teams, d.start), feeKobo: d.feeKobo, format: d.format,
  teamsTotal: d.teams, teamsTaken: 0, status: "open", rules: [...LABELS.rules[d.format]], teams: [],
}));

// TODO(api): POST /tournaments/:id/teams { name, captain } → Tournament. Past the planned number the tournament grows (16 at most).
export const addTeam = (id: string, team: TournamentTeam) => net(() => {
  const t = need(id);
  const teams = [...t.teams, team];
  return ownPut({ ...t, teams, teamsTaken: teams.length, teamsTotal: Math.max(t.teamsTotal, teams.length) });
});

// TODO(api): PATCH /tournaments/:id/teams/:name { name } → Tournament.
export const renameTeam = (id: string, from: string, to: string) => net(() => ownPut(renameInRun(need(id), from, to.trim())));

// TODO(api): POST /tournaments/:id/start → Tournament with its rounds (and the table, for a league).
export const startTournament = (id: string) => net(() => ownPut(startRun(need(id), LABELS)));

// TODO(api): POST /tournaments/:id/matches/:mid/score { a, b, through? } → Tournament.
export const enterScore = (id: string, mid: string, a: number, b: number, through?: "a" | "b") =>
  net(() => ownPut(scoreRun(need(id), mid, a, b, LABELS, through)));

// TODO(api): PATCH /tournaments/:id { status: "finished" | "cancelled" } → Tournament.
export const endTournament = (id: string, how: "finished" | "cancelled") => net(() => {
  const t = need(id);
  return ownPut({ ...t, status: how, winner: how === "finished" ? t.winner ?? t.standings?.[0]?.team : undefined });
});

// TODO(api): POST /tournaments/:id/join { team, captain } (free) or through checkout (a fee) → Tournament.
export const joinOwn = (id: string, team: TournamentTeam) => net(() => {
  const t = need(id);
  const teams = [...t.teams, team];
  return ownPut({ ...t, teams, teamsTaken: teams.length, teamsTotal: Math.max(t.teamsTotal, teams.length), joinedAs: team.name });
});

/** One change to a tournament: the detail updates at once, every list refetches. */
export function useTournamentAction<A extends unknown[]>(fn: (...a: A) => Promise<Tournament>, onDone?: (t: Tournament) => void) {
  return useMutation({
    mutationFn: (a: A) => fn(...a),
    onSuccess: (t) => {
      queryClient.setQueryData(["tournament", t.id], t);
      void queryClient.invalidateQueries({ queryKey: ["tournaments"] });
      onDone?.(t);
    },
  });
}

/** True when the signed-in player runs this one. */
export const isMine = (t: Tournament) => t.organiserKind === "player" && t.organiserId === ME.id;
/** Run by a player (anyone), not an arena. */
export const isPlayerRun = (t: Tournament) => t.organiserKind === "player";
/** Shown in the public sections: every arena's tournament, and a player's only when it's open to players nearby. */
export const listed = (t: Tournament) => !isPlayerRun(t) || (t.privacy === "open" && t.status !== "cancelled");

/** The invite's public page: wherever it's pasted it unfurls into the tournament's card, with how to join (features/share). */
export const inviteLink = (t: Tournament) => shareFor.tournament(t).url;
/** The same link to show: no https://, no closing slash. */
export const inviteUrl = (t: Tournament) => inviteLink(t).replace(/^https?:\/\//, "").replace(/\/$/, "");
export const inviteMessage = (t: Tournament) => en.tournaments.run.inviteMessage(t.name, inviteLink(t));
export const shareOnWhatsApp = (t: Tournament) => {
  const text = encodeURIComponent(inviteMessage(t));
  void Linking.openURL(Platform.OS === "web" ? `https://wa.me/?text=${text}` : `whatsapp://send?text=${text}`).catch(() => {});
};
export async function copyInvite(t: Tournament) {
  try { await (globalThis as { navigator?: { clipboard?: { writeText(x: string): Promise<void> } } }).navigator?.clipboard?.writeText(inviteLink(t)); } catch { /* nothing to copy to */ }
}

/** "Free" or "₦2,000 per team". */
export const feeLabel = (t: Pick<Tournament, "feeKobo">) => (t.feeKobo ? en.tournaments.perTeam(naira(t.feeKobo)) : en.tournaments.run.free);
/** "Every Friday · 6 pm". */
export const everyLine = (t: Pick<Tournament, "start" | "kickoff">) => en.tournaments.create.every(weekday(t.start), time(t.kickoff ?? "19:00"));
/** "Workplace · Brightwave". */
export const groupLine = (t: Tournament) => (t.group ? [en.tournaments.create.kinds[t.group.kind], t.group.name].filter(Boolean).join(" · ") : "");
