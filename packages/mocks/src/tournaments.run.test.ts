// The fixtures a player-run tournament gets (P29): every pair once in a league, a full bracket after the byes in a knockout.
import { describe, expect, it } from "vitest";
import { byesFor, knockoutRounds, leagueRounds, playerTournamentSeeds, readyToScore, roundRobin, scoreRun, standingsFrom, startRun, type RunLabels } from "./tournaments.run";
import type { Tournament } from "./fixtures.tournaments";

const L: RunLabels = {
  matchday: (n) => `Matchday ${n}`,
  round: (n) => (n === 2 ? "Final" : n === 4 ? "Semi-finals" : n === 8 ? "Quarter-finals" : `Round of ${n}`),
  tbd: "To be decided",
  rules: { league: ["3 points a win"], knockout: ["Lose and you're out"] },
};
const teams = (n: number) => Array.from({ length: n }, (_, i) => `T${i + 1}`);
const START = "2026-12-26T17:00:00.000Z";

describe("round robin", () => {
  for (let n = 3; n <= 16; n++) {
    it(`${n} teams: every pair exactly once, nobody twice in a round`, () => {
      const rounds = roundRobin(teams(n));
      const seen = new Set<string>();
      for (const r of rounds) {
        const inRound = r.flat();
        expect(new Set(inRound).size).toBe(inRound.length);
        for (const [a, b] of r) seen.add([a, b].sort().join("|"));
      }
      expect(seen.size).toBe((n * (n - 1)) / 2);
      expect(rounds.length).toBe(n % 2 ? n : n - 1);
    });
  }
});

describe("knockout", () => {
  for (let n = 3; n <= 16; n++) {
    it(`${n} teams: ${byesFor(n)} byes, n - 1 games, a full second round`, () => {
      const rounds = knockoutRounds(teams(n), START, L);
      const games = rounds.flatMap((r) => r.matches);
      expect(games.length).toBe(n - 1);
      expect(rounds.at(-1)!.matches.length).toBe(1);
      expect(rounds.at(-1)!.name).toBe("Final");
      // Everyone appears in round one or round two, once.
      const named = rounds.slice(0, 2).flatMap((r) => r.matches.flatMap((m) => [m.a.name, m.b.name])).filter((x) => x !== L.tbd);
      expect(new Set(named).size).toBe(n);
    });
  }

  it("the winner moves on; a changed result clears the game it fed", () => {
    const base: Tournament = { id: "k", name: "K", sport: "football5", arenaId: "", organiser: { name: "x", verified: false }, start: START, end: START, feeKobo: 0, format: "knockout", teamsTotal: 4, teamsTaken: 4, status: "open", rules: [], teams: teams(4).map((name) => ({ name, captain: "" })) };
    let t = startRun(base, L);
    const [s1, s2] = t.rounds![0]!.matches;
    const final = t.rounds![1]!.matches[0]!;
    expect(readyToScore(t, final)).toBe(false);
    t = scoreRun(t, s1!.id, 2, 0, L);
    t = scoreRun(t, s2!.id, 1, 1, L, "b");
    const f = t.rounds![1]!.matches[0]!;
    expect([f.a.name, f.b.name]).toEqual([s1!.a.name, s2!.b.name]);
    t = scoreRun(t, f.id, 3, 2, L);
    expect(t.status).toBe("finished");
    expect(t.winner).toBe(s1!.a.name);
    t = scoreRun({ ...t, status: "ongoing" }, s1!.id, 0, 1, L);
    expect(t.rounds![1]!.matches[0]!.winner).toBeUndefined();
    expect(t.rounds![1]!.matches[0]!.a.name).toBe(s1!.b.name);
  });
});

describe("league table", () => {
  it("3 a win, 1 a draw, sorted by points then goal difference", () => {
    const r = leagueRounds(["A", "B", "C"], START, L);
    const all = r.flatMap((x) => x.matches);
    const set = (a: string, b: string, sa: number, sb: number) => { const m = all.find((x) => (x.a.name === a && x.b.name === b) || (x.a.name === b && x.b.name === a))!; const flip = m.a.name !== a; m.a.score = flip ? sb : sa; m.b.score = flip ? sa : sb; m.winner = m.a.score! >= m.b.score! ? "a" : "b"; };
    set("A", "B", 2, 0); set("B", "C", 1, 1); set("A", "C", 0, 0);
    const s = standingsFrom(["A", "B", "C"], r);
    expect(s.map((x) => [x.team, x.pts])).toEqual([["A", 4], ["C", 2], ["B", 1]]);
  });

  it("the demo league is halfway: three matchdays played", () => {
    const [office] = playerTournamentSeeds(L, { id: "player_1", name: "Tobi Adeyemi" });
    const played = office!.rounds!.flatMap((x) => x.matches).filter((m) => m.winner).length;
    expect(played).toBe(9);
    expect(office!.status).toBe("ongoing");
    expect(office!.standings!.reduce((n, s) => n + s.p, 0)).toBe(18);
  });
});
