// Teams a player makes and runs (owner, 23 Dec 2026: "yes" to "No screen lets players create or edit a team").
// TODO(api): GET /me/teams · POST /teams · GET /teams/:id · PATCH /teams/:id · DELETE /teams/:id · POST /teams/:id/avatar
// (multipart) · POST /teams/:id/invites → { url } · DELETE /teams/:id/members/:userId · POST /teams/:id/captain { userId } ·
// POST /teams/:id/leave (HANDOFF §3, Teams). Every call goes through `net` (the mock's latency and network scenarios)
// and the mock backend's store (packages/mocks/src/teams.ts); screens read them through TanStack Query, so the list, the
// team page and checkout all update after each change. Swap each body for the endpoint named above it.
// Money: whoever books a slot for a team pays all of it (docs/11 #16 studio default); there is nothing to split here.
import { useMutation, useQuery } from "@tanstack/react-query";
import { ApiError, shareUrl, type Sport, type TeamAvatarData } from "@arena/api";
import { en } from "@arena/copy";
import { arenaName, clock, clockRange, day } from "@arena/format";
import { ME, TEAM_NAME, TOURNAMENTS, shareFor, teamGet, teamList, teamPut, teamRemove, teamSummary, type Team, type TeamMember } from "@arena/mocks";
import { keys, queryClient } from "@/lib/query";
import { useApp } from "@/lib/store";
import { listBookings } from "@/features/bookings/data";
import { myNextMatch, net } from "@/features/tournaments/data";

export const teamKeys = { all: ["teams"] as const, one: (id: string) => ["teams", id] as const };

/** One upcoming game for a team: a slot booked for it, or its next match in a tournament. */
export interface TeamGame { id: string; at: string; title: string; line: string; href: string }
export type TeamDetail = Team & { games: TeamGame[] };

export interface NewTeam { name: string; sport: Sport; avatar: TeamAvatarData }
export interface TeamPatch { name?: string; sport?: Sport; avatar?: TeamAvatarData }

const who = () => {
  const u = useApp.getState().session?.user;
  return { id: u?.id ?? ME.id, name: u?.name || ME.name, avatarUrl: u?.avatarUrl ?? ME.avatarUrl };
};
const need = (id: string) => {
  const t = teamGet(id);
  if (!t) throw new ApiError("not_found");
  return t;
};
const captainOf = (t: Team) => t.members.find((m) => m.role === "captain");
const clean = (name: string) => name.trim().replace(/\s+/g, " ");
export const nameOk = (name: string) => clean(name).length >= TEAM_NAME.min && clean(name).length <= TEAM_NAME.max;

export const isCaptain = (t: Team, userId: string) => captainOf(t)?.id === userId;
export const myRole = (t: Team, userId: string) => t.members.find((m) => m.id === userId)?.role;

// TODO(api): GET /me/teams → Team[] (the teams the signed-in player is a member of).
export const listTeams = () => net(() => teamList());

// TODO(api): GET /teams/:id → Team plus its upcoming games (bookings made for the team, and its next match in each tournament it entered).
export async function getTeam(id: string): Promise<TeamDetail> {
  const t = await net(() => need(id));
  const booked = (await listBookings("upcoming")).filter((b) => b.bookedFor.kind === "team" && b.bookedFor.team.id === id)
    .map((b): TeamGame => ({ id: b.id, at: b.start, title: arenaName(b.arena), line: `${day(b.start)} · ${clockRange(b.start, b.end)}`, href: `/booking/${b.id}` }));
  const matches = TOURNAMENTS.filter((x) => x.joinedAs === t.name && x.status !== "cancelled" && x.status !== "finished").flatMap((x): TeamGame[] => {
    const m = myNextMatch(x, t.name);
    const opp = m && (m.a.name === t.name ? m.b.name : m.a.name);
    return m?.at && opp ? [{ id: `${x.id}_${m.id}`, at: m.at, title: en.teams.page.versus(opp, x.name), line: `${day(m.at)} · ${clock(m.at)}`, href: `/tournaments/${x.id}` }] : [];
  });
  return { ...t, games: [...booked, ...matches].sort((a, b) => a.at.localeCompare(b.at)) };
}

// TODO(api): POST /teams { name, sport, avatar } → Team (the caller is its captain). A photo goes up after, with POST /teams/:id/avatar.
export const createTeam = (d: NewTeam) => net(() => {
  if (!nameOk(d.name)) throw new ApiError("invalid_response");
  const me = who();
  const now = new Date().toISOString();
  return teamPut({ id: `team_${Date.now().toString(36)}`, name: clean(d.name), sport: d.sport, avatar: d.avatar, createdAt: now, members: [{ id: me.id, name: me.name, role: "captain", avatarUrl: me.avatarUrl, joinedAt: now }] });
});

// TODO(api): PATCH /teams/:id { name?, sport?, avatar? } → Team. Captain only. An `image` avatar is the url POST /teams/:id/avatar returned.
export const updateTeam = (id: string, p: TeamPatch) => net(() => {
  const t = need(id);
  if (p.name !== undefined && !nameOk(p.name)) throw new ApiError("invalid_response");
  return teamPut({ ...t, ...(p.name !== undefined ? { name: clean(p.name) } : {}), ...(p.sport ? { sport: p.sport } : {}), ...(p.avatar ? { avatar: p.avatar } : {}) });
});

// TODO(api): POST /teams/:id/avatar (multipart `photo`) → { url }. The server crops it to a square; the client crops too, to preview.
export const uploadAvatar = (id: string, photo: string) => net((): TeamAvatarData => teamPut({ ...need(id), avatar: { kind: "image", url: photo } }).avatar);

// TODO(api): DELETE /teams/:id → 204. Captain only. Games booked for the team stay.
export const deleteTeam = (id: string) => net(() => { need(id); teamRemove(id); });

// TODO(api): POST /teams/:id/invites → { url } (the link; its page is the team's designed share card, /s/team/:id).
export const inviteLink = (id: string) => net(() => ({ url: shareUrl("team", need(id).id) }));

// TODO(api): DELETE /teams/:id/members/:userId → Team. Captain only; the captain can't be removed.
export const removeMember = (id: string, userId: string) => net(() => {
  const t = need(id);
  if (captainOf(t)?.id === userId) throw new ApiError("server_error");
  return teamPut({ ...t, members: t.members.filter((m) => m.id !== userId) });
});

// TODO(api): POST /teams/:id/captain { userId } → Team. Captain only; the old captain becomes a member.
export const makeCaptain = (id: string, userId: string) => net(() => {
  const t = need(id);
  if (!t.members.some((m) => m.id === userId)) throw new ApiError("not_found");
  const members = t.members.map((m): TeamMember => ({ ...m, role: m.id === userId ? "captain" : "member" }));
  return teamPut({ ...t, members: [...members].sort((a, b) => Number(b.role === "captain") - Number(a.role === "captain")) });
});

// TODO(api): POST /teams/:id/leave → 204. Any member; the captain hands the team on first (or deletes it).
export const leaveTeam = (id: string) => net(() => {
  const t = need(id);
  const me = who();
  if (captainOf(t)?.id === me.id) throw new ApiError("server_error");
  teamRemove(id);
});

/** The team's designed share card and link (the card is its avatar, name, size and captain). TODO(api): GET /share/team/:id. */
export function teamShare(t: Team) {
  const cap = captainOf(t);
  return shareFor.team(teamSummary(t), cap ? { name: cap.name, avatarUrl: cap.avatarUrl, area: cap.id === ME.id ? ME.area : undefined } : undefined, t.avatar, t.sport);
}

// ── Hooks ────────────────────────────────────────────────────────────────────────────────────────────────────────
export const useMyTeams = () => useQuery({ queryKey: teamKeys.all, queryFn: listTeams });
export const useTeam = (id: string) => useQuery({ queryKey: teamKeys.one(id), queryFn: () => getTeam(id), enabled: !!id });

/** After any change: the lists, the page, and the account (checkout reads `me().teams`). */
export const refreshTeams = () => Promise.all([queryClient.invalidateQueries({ queryKey: teamKeys.all }), queryClient.invalidateQueries({ queryKey: keys.me })]);

/** A team change as a mutation: runs it, refreshes everything that shows teams, then `onDone`. */
export function useTeamAction<A extends unknown[], R>(fn: (...a: A) => Promise<R>, onDone?: (r: R) => void) {
  return useMutation({ mutationFn: (a: A) => fn(...a), onSuccess: async (r) => { await refreshTeams(); onDone?.(r); } });
}

/** The words for a failed change: the network's own error, or the screen's line. */
export const failText = (e: unknown, fallback: string) => (e instanceof ApiError && e.code !== "server_error" && e.code !== "invalid_response" ? en.errors[e.code] : fallback);

/** The teams checkout offers for "Booking for": the player's own teams with their avatars, or the account's list until they load. */
export function useBookableTeams() {
  const q = useMyTeams();
  const account = useApp((s) => s.session?.user.teams) ?? [];
  return q.data ? q.data.map((t) => ({ id: t.id, name: t.name, members: t.members.length, avatar: t.avatar, sport: t.sport })) : account.map((t) => ({ ...t, avatar: undefined, sport: undefined }));
}
