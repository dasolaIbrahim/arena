import { beforeEach, describe, expect, it } from "vitest";
import { TeamAvatarData } from "@arena/api";
import { setScenarios } from "./scenarios";
import { TEAM_SEEDS, derivedAvatar, type Team } from "./fixtures.teams";
import { teamAvatarFor, teamGet, teamList, teamPut, teamRemove, teamReset, teamSummaries } from "./teams";

describe("teams", () => {
  beforeEach(() => {
    setScenarios([]);
    teamReset();
  });

  it("has two seeds: Tobi captains one and plays for the other, and every avatar parses", () => {
    expect(TEAM_SEEDS.map((t) => [t.id, t.members.find((m) => m.role === "captain")?.id])).toEqual([["team_1", "player_1"], ["team_2", expect.not.stringMatching(/^player_1$/)]]);
    for (const t of TEAM_SEEDS) expect(() => TeamAvatarData.parse(t.avatar)).not.toThrow();
    expect(teamSummaries().map((t) => t.members)).toEqual([8, 10]);
  });

  it("gives a team name the same avatar every time, and shows all three kinds across a bracket", () => {
    expect(derivedAvatar("Someone FC")).toEqual(derivedAvatar("Someone FC"));
    const kinds = new Set(["Yaba Ballers", "Surulere Stars", "Lekki FC"].map((n) => derivedAvatar(n).kind));
    expect([...kinds].sort()).toEqual(["badge", "image", "initials"]);
    for (let i = 0; i < 60; i++) expect(() => TeamAvatarData.parse(derivedAvatar(`Team ${i}`))).not.toThrow();
  });

  it("uses a player's own avatar for their team's name", () => {
    expect(teamAvatarFor("Surulere Stars").avatar).toEqual(TEAM_SEEDS[0]!.avatar);
    expect(teamAvatarFor("Nobody United").avatar).toEqual(derivedAvatar("Nobody United"));
  });

  it("makes, renames and deletes a team, newest first", () => {
    const made: Team = { id: "team_x", name: "Yaba Ballers", sport: "padel", avatar: { kind: "initials", tone: "mint" }, createdAt: "2026-12-23T10:00:00+01:00", members: [{ id: "player_1", name: "Tobi", role: "captain", joinedAt: "2026-12-23T10:00:00+01:00" }] };
    teamPut(made);
    expect(teamList().map((t) => t.id)).toEqual(["team_x", "team_1", "team_2"]);
    teamPut({ ...made, name: "Yaba Ballers II" });
    expect(teamGet("team_x")?.name).toBe("Yaba Ballers II");
    teamRemove("team_x");
    expect(teamGet("team_x")).toBeUndefined();
  });

  it("starts empty for a new user, and the first team made drops the seeds", () => {
    setScenarios(["new_user"]);
    teamReset();
    expect(teamList()).toEqual([]);
    teamPut({ ...TEAM_SEEDS[0]!, id: "team_new" });
    expect(teamList().map((t) => t.id)).toEqual(["team_new"]);
  });
});
