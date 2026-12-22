// TODO(api): GET /tournaments, GET /tournaments/:id, POST /tournaments/:id/join, GET /me/tournaments. Seven Lagos
// tournaments in every state the screens need (P18–P20). Ids t_1 and t_2 match TOURNAMENTS_NEAR (the Home row), so both
// open the same detail. Read through apps/mobile/src/features/tournaments/data.ts.
import type { Sport } from "@arena/api";
import { lagosDay } from "./fixtures.history";
import { at } from "./showcase";

export type TournamentStatus = "open" | "few" | "full" | "closed" | "ongoing" | "finished" | "cancelled";
export type TournamentFormat = "knockout" | "league" | "3x3";
export interface TournamentTeam { name: string; captain: string }
export interface TournamentMatch {
  id: string; a: { name: string; score?: number }; b: { name: string; score?: number }; live?: boolean; winner?: "a" | "b"; minute?: number; at?: string;
  /** Knockout: where the winner goes next (P29). A side fed by a match with no winner yet is still to be decided. */
  next?: { id: string; side: "a" | "b" };
}
export interface TournamentRound { name: string; matches: TournamentMatch[] }
/** One result from a team's point of view, newest last. */
export type TournamentForm = "W" | "D" | "L";
export interface TournamentStanding { pos: number; team: string; p: number; w: number; d: number; l: number; gd: number; pts: number; gf?: number; ga?: number; form?: TournamentForm[] }
/** A player's numbers in one tournament. `goals` are points in basketball; `cleanSheets` is for keepers (football only). */
export interface TournamentPlayerStat { name: string; team: string; played: number; goals: number; assists: number; mvp: number; cleanSheets?: number }
export interface Tournament {
  id: string;
  name: string;
  sport: Sport;
  arenaId: string;
  organiser: { name: string; verified: boolean };
  start: string;
  end: string;
  feeKobo: number;
  prizeKobo?: number;
  format: TournamentFormat;
  teamsTotal: number;
  teamsTaken: number;
  status: TournamentStatus;
  rules: string[];
  teams: TournamentTeam[];
  rounds?: TournamentRound[];
  standings?: TournamentStanding[];
  /** TODO(api): GET /tournaments/:id/stats. Player numbers, once games have been played. */
  players?: TournamentPlayerStat[];
  winner?: string;
  /** The player's team, when they've joined. */
  joinedAs?: string;
  // Player-run tournaments (P28 and P29; owner, 22 Dec 2026, 12:56: "general users can create and manage their own mini
  // tournaments"). All optional: an arena's tournament leaves them out. `arenaId` is "" while the organiser decides later.
  /** Who runs it: an arena (the default) or a player, for their own people. */
  organiserKind?: "arena" | "player";
  /** The organiser's player id, when a player runs it. */
  organiserId?: string;
  /** Who's playing, for a player-run tournament. */
  group?: { kind: TournamentGroupKind; name?: string };
  /** Invite only (the default for a player-run one) or open to players nearby. */
  privacy?: "invite" | "open";
  /** The invite link's code: arena.ng/t/<code>. */
  inviteCode?: string;
  /** The usual kick-off, "19:00", on the first game's weekday, every week. */
  kickoff?: string;
}
export type TournamentGroupKind = "workplace" | "friends" | "school" | "college" | "other";

const on = (n: number, hhmm: string) => at(lagosDay(n), hhmm);
const team = (name: string, captain: string): TournamentTeam => ({ name, captain });
const m = (id: string, a: string, b: string, o: Partial<TournamentMatch> = {}): TournamentMatch => ({ id, a: { name: a }, b: { name: b }, ...o });
const done = (id: string, a: string, sa: number, b: string, sb: number): TournamentMatch => ({ id, a: { name: a, score: sa }, b: { name: b, score: sb }, winner: sa >= sb ? "a" : "b" });

const FIVES_RULES = ["5-a-side · rolling subs · squads of 8", "2 × 12 minutes · knockout from the first round", "Turn up 20 minutes before kick-off", "No studs · no slide tackles", "The referee's call stands"];

export const TOURNAMENTS: readonly Tournament[] = [
  {
    id: "t_1", name: "Surulere 5s", sport: "football5", arenaId: "arena_01", organiser: { name: "Legends Court", verified: true },
    start: on(1, "09:00"), end: on(1, "18:00"), feeKobo: 5_000_000, prizeKobo: 30_000_000, format: "knockout", teamsTotal: 16, teamsTaken: 10, status: "open",
    rules: FIVES_RULES, joinedAs: "Surulere Stars",
    teams: [team("Surulere Stars", "Tobi Adeyemi"), team("Ojuelegba FC", "Chidi Okafor"), team("Aguda United", "Seun Bakare"), team("Lawanson Lions", "Femi Adewale"), team("Bode Thomas XI", "Kunle Ojo"), team("Adeniran Ogunsanya", "Dapo Raji"), team("Itire Rovers", "Ngozi Umeh"), team("Ijesha Boys", "Yemi Salau"), team("Masha Mavericks", "Ade Lawal"), team("Kilo Kings", "Bisi Lawal")],
    rounds: [{ name: "Round of 16", matches: [
      m("r16_1", "Surulere Stars", "Ojuelegba FC", { at: on(1, "09:40") }),
      m("r16_2", "Aguda United", "Lawanson Lions", { at: on(1, "10:10") }),
      m("r16_3", "Bode Thomas XI", "Adeniran Ogunsanya", { at: on(1, "10:40") }),
      m("r16_4", "Itire Rovers", "Ijesha Boys", { at: on(1, "11:10") }),
      m("r16_5", "Masha Mavericks", "Kilo Kings", { at: on(1, "11:40") }),
    ] }],
  },
  {
    id: "t_2", name: "Yaba 3x3", sport: "basketball", arenaId: "arena_04", organiser: { name: "Yaba Sports Hub", verified: true },
    start: on(9, "10:00"), end: on(9, "16:00"), feeKobo: 2_000_000, prizeKobo: 10_000_000, format: "3x3", teamsTotal: 12, teamsTaken: 5, status: "open",
    rules: ["3×3 · first to 21 or 10 minutes", "Squads of 4", "Half-court · FIBA 3×3 rules", "Turn up 15 minutes before tip-off"],
    teams: [team("Herbert Macaulay Hoops", "Tunde Bello"), team("Sabo Ballers", "Ada Nwosu"), team("Tejuosho Trio", "Kola Martins"), team("Unilag Alumni", "Ife Thomas"), team("Alagomeji 3", "Dele Cole")],
  },
  {
    id: "t_3", name: "Ikeja Christmas 5s", sport: "football5", arenaId: "arena_06", organiser: { name: "Ikeja Turf", verified: true },
    start: on(7, "09:00"), end: on(7, "19:00"), feeKobo: 4_000_000, prizeKobo: 25_000_000, format: "knockout", teamsTotal: 16, teamsTaken: 14, status: "few",
    rules: FIVES_RULES,
    teams: ["Agege Rovers", "Allen Avenue FC", "Opebi United", "Oregun Stars", "Alausa XI", "Ogba Boys", "Maryland Mavericks", "Ojodu Lions", "Ikeja GRA", "Awolowo Way", "Toyin Street FC", "Computer Village", "Mobolaji Bank", "Adeniyi Jones"].map((n, i) => team(n, ["Seun", "Kola", "Dapo", "Femi", "Ade", "Yemi", "Chidi", "Tobi"][i % 8]!)),
  },
  {
    id: "t_4", name: "Ikoyi Padel Open", sport: "padel", arenaId: "arena_13", organiser: { name: "Ikoyi Padel", verified: true },
    start: on(0, "08:00"), end: on(0, "20:00"), feeKobo: 3_000_000, prizeKobo: 15_000_000, format: "knockout", teamsTotal: 8, teamsTaken: 8, status: "ongoing",
    rules: ["Pairs, best of three sets", "Golden point at deuce", "Balls provided", "Court 1 to 3 in use all day"], joinedAs: "Tobi & Seun",
    teams: [team("Tobi & Seun", "Tobi Adeyemi"), team("Lekki Smashers", "Dapo Raji"), team("Banana Island Pair", "Yemi Salau"), team("Awolowo Road", "Ngozi Umeh"), team("Parkview Padel", "Kunle Ojo"), team("Osborne Duo", "Bisi Lawal"), team("Falomo Two", "Ade Lawal"), team("Bourdillon", "Ife Thomas")],
    rounds: [
      { name: "Quarter-finals", matches: [done("qf1", "Tobi & Seun", 2, "Osborne Duo", 0), done("qf2", "Lekki Smashers", 2, "Falomo Two", 1), done("qf3", "Banana Island Pair", 2, "Bourdillon", 0), done("qf4", "Awolowo Road", 0, "Parkview Padel", 2)] },
      { name: "Semi-finals", matches: [m("sf1", "Tobi & Seun", "Lekki Smashers", { live: true, minute: 23, a: { name: "Tobi & Seun", score: 1 }, b: { name: "Lekki Smashers", score: 0 }, at: on(0, "16:00") }), m("sf2", "Banana Island Pair", "Parkview Padel", { at: on(0, "17:00") })] },
      { name: "Final", matches: [m("f1", "Winner SF1", "Winner SF2", { at: on(0, "18:30") })] },
    ],
  },
  {
    id: "t_5", name: "Ikeja Winter League", sport: "football5", arenaId: "arena_06", organiser: { name: "Ikeja Turf", verified: true },
    start: on(-21, "18:00"), end: on(-2, "21:00"), feeKobo: 6_000_000, prizeKobo: 40_000_000, format: "league", teamsTotal: 8, teamsTaken: 8, status: "finished", winner: "Agege Rovers",
    rules: ["5-a-side league · 7 matchdays", "3 points a win · 1 a draw", "Goal difference splits ties"], joinedAs: "Surulere Stars",
    teams: ["Agege Rovers", "Opebi United", "Surulere Stars", "Oregun Stars", "Alausa XI", "Ogba Boys", "Ojodu Lions", "Ikeja GRA"].map((n, i) => team(n, ["Kola", "Dapo", "Tobi", "Femi", "Ade", "Yemi", "Chidi", "Seun"][i]!)),
    standings: [
      { pos: 1, team: "Agege Rovers", p: 7, w: 6, d: 0, l: 1, gd: 14, pts: 18, gf: 24, ga: 10, form: ["W", "W", "L", "W", "W"] },
      { pos: 2, team: "Opebi United", p: 7, w: 5, d: 1, l: 1, gd: 9, pts: 16, gf: 19, ga: 10, form: ["W", "D", "W", "W", "L"] },
      { pos: 3, team: "Surulere Stars", p: 7, w: 4, d: 1, l: 2, gd: 6, pts: 13, gf: 17, ga: 11, form: ["L", "W", "W", "W", "D"] },
      { pos: 4, team: "Oregun Stars", p: 7, w: 3, d: 2, l: 2, gd: 2, pts: 11, gf: 13, ga: 11, form: ["W", "D", "L", "W", "D"] },
      { pos: 5, team: "Alausa XI", p: 7, w: 3, d: 0, l: 4, gd: -3, pts: 9, gf: 11, ga: 14, form: ["L", "W", "L", "L", "W"] },
      { pos: 6, team: "Ogba Boys", p: 7, w: 2, d: 1, l: 4, gd: -6, pts: 7, gf: 9, ga: 15, form: ["D", "L", "W", "L", "L"] },
      { pos: 7, team: "Ojodu Lions", p: 7, w: 1, d: 1, l: 5, gd: -9, pts: 4, gf: 8, ga: 17, form: ["L", "L", "W", "L", "D"] },
      { pos: 8, team: "Ikeja GRA", p: 7, w: 0, d: 2, l: 5, gd: -13, pts: 2, gf: 6, ga: 19, form: ["L", "D", "L", "L", "D"] },
    ],
    players: [
      { name: "Kola Martins", team: "Agege Rovers", played: 7, goals: 9, assists: 3, mvp: 2 },
      { name: "Dapo Raji", team: "Opebi United", played: 7, goals: 8, assists: 2, mvp: 1 },
      { name: "Emeka Obi", team: "Agege Rovers", played: 7, goals: 6, assists: 5, mvp: 1 },
      { name: "Femi Adewale", team: "Oregun Stars", played: 6, goals: 5, assists: 1, mvp: 1 },
      { name: "Tobi Adeyemi", team: "Surulere Stars", played: 7, goals: 4, assists: 2, mvp: 1 },
      { name: "Seun Bakare", team: "Surulere Stars", played: 7, goals: 5, assists: 4, mvp: 0 },
      { name: "Ade Lawal", team: "Alausa XI", played: 7, goals: 4, assists: 0, mvp: 0 },
      { name: "Chidi Okafor", team: "Ojodu Lions", played: 7, goals: 3, assists: 1, mvp: 0 },
      { name: "Yemi Salau", team: "Ogba Boys", played: 5, goals: 3, assists: 2, mvp: 0 },
      { name: "Ngozi Umeh", team: "Surulere Stars", played: 7, goals: 0, assists: 1, mvp: 1, cleanSheets: 3 },
      { name: "Kunle Ojo", team: "Agege Rovers", played: 7, goals: 0, assists: 0, mvp: 0, cleanSheets: 4 },
      { name: "Bisi Lawal", team: "Opebi United", played: 7, goals: 1, assists: 0, mvp: 0, cleanSheets: 3 },
      { name: "Ife Thomas", team: "Ikeja GRA", played: 7, goals: 2, assists: 1, mvp: 0 },
      { name: "Tunde Bello", team: "Oregun Stars", played: 7, goals: 1, assists: 3, mvp: 0 },
    ],
    rounds: [{ name: "Matchday 7", matches: [done("md7_1", "Agege Rovers", 3, "Opebi United", 1), done("md7_2", "Surulere Stars", 2, "Oregun Stars", 2), done("md7_3", "Alausa XI", 1, "Ogba Boys", 0), done("md7_4", "Ojodu Lions", 2, "Ikeja GRA", 2)] }],
  },
  {
    id: "t_6", name: "Lekki 5s", sport: "football5", arenaId: "arena_08", organiser: { name: "Lekki Sports Park", verified: true },
    start: on(14, "09:00"), end: on(14, "18:00"), feeKobo: 5_000_000, prizeKobo: 30_000_000, format: "knockout", teamsTotal: 16, teamsTaken: 16, status: "full",
    rules: FIVES_RULES,
    teams: Array.from({ length: 16 }, (_, i) => team(`Lekki Team ${i + 1}`, "Captain")),
  },
  {
    id: "t_7", name: "Akoka 3x3", sport: "basketball", arenaId: "arena_30", organiser: { name: "Akoka Courts", verified: false },
    start: on(5, "10:00"), end: on(5, "15:00"), feeKobo: 1_000_000, format: "3x3", teamsTotal: 8, teamsTaken: 6, status: "cancelled",
    rules: ["3×3 · first to 21", "Squads of 4"], joinedAs: "Office Ballers",
    teams: [team("Office Ballers", "Tobi Adeyemi"), team("Akoka Alumni", "Ife Thomas"), team("Bariga Ballers", "Dele Cole"), team("Abule Oja", "Kola Martins"), team("Jibowu Three", "Ada Nwosu"), team("Yaba Tech", "Tunde Bello")],
  },
];
