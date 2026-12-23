// Teams a player makes and runs (owner, 23 Dec 2026: "yes" to "No screen lets players create or edit a team"). Names and
// numbers only: every word is in en.teams. Read through apps/mobile/src/features/teams/data.ts; the state itself (made,
// renamed, left) is in teams.ts. A team has a captain and members; the captain edits it, anyone can leave.
//
// The studio default for money (docs/11_open_questions.md #16, not answered by the owner): whoever books a slot for a
// team pays the whole slot. No split payment.
//
// TODO(api): GET /me/teams · POST /teams · GET /teams/:id · PATCH /teams/:id · DELETE /teams/:id · POST /teams/:id/invites ·
// DELETE /teams/:id/members/:userId · POST /teams/:id/captain {userId} · POST /teams/:id/leave (HANDOFF §3, Teams).
import { BADGE_SHAPES, CREST_TONES, type BadgeShape, type CrestTone, type Sport, type TeamAvatarData } from "@arena/api";
import { lagosDay } from "./fixtures.history";
import { at } from "./showcase";

export type TeamRole = "captain" | "member";
export { BADGE_SHAPES, CREST_TONES, type BadgeShape, type CrestTone, type TeamAvatarData };

export interface TeamMember {
  id: string;
  name: string;
  role: TeamRole;
  avatarUrl?: string;
  /** When they joined the team. */
  joinedAt: string;
}

export interface Team {
  id: string;
  name: string;
  sport: Sport;
  /** A photo, a badge or the initials (en.teams: "Add a photo", "Pick a badge"). */
  avatar: TeamAvatarData;
  /** Captain first. */
  members: TeamMember[];
  createdAt: string;
}

/** The longest a team name can be, and the shortest. */
export const TEAM_NAME = { min: 2, max: 28 } as const;

const joined = (daysAgo: number) => at(lagosDay(-daysAgo), "12:00");
const who = (id: string, name: string, role: TeamRole, daysAgo: number, avatarUrl?: string): TeamMember => ({ id, name, role, joinedAt: joined(daysAgo), ...(avatarUrl ? { avatarUrl } : {}) });

/**
 * Tobi captains Surulere Stars (8 players, 5-a-side) and plays for Office Ballers (10, basketball, Bisi captains), so
 * both views, captain and member, are in the demo. The counts match `ME.teams`.
 */
export const TEAM_SEEDS: readonly Team[] = [
  {
    id: "team_1", name: "Surulere Stars", sport: "football5", avatar: { kind: "badge", shape: "shield", tone: "pitch" }, createdAt: joined(120),
    members: [
      who("player_1", "Tobi Adeyemi", "captain", 120, "/tiles/avatar.jpg"),
      who("player_21", "Seun Bakare", "member", 118),
      who("player_22", "Chidi Okafor", "member", 118),
      who("player_23", "Femi Adewale", "member", 96),
      who("player_24", "Kunle Ojo", "member", 90),
      who("player_25", "Dapo Raji", "member", 61),
      who("player_26", "Ngozi Umeh", "member", 40),
      who("player_27", "Yemi Adewale", "member", 12),
    ],
  },
  {
    id: "team_2", name: "Office Ballers", sport: "basketball", avatar: { kind: "image", url: "/tiles/hoops-night.jpg" }, createdAt: joined(75),
    members: [
      who("player_31", "Bisi Lawal", "captain", 75),
      who("player_1", "Tobi Adeyemi", "member", 74, "/tiles/avatar.jpg"),
      who("player_32", "Funke Ade", "member", 74),
      who("player_33", "Dayo Ola", "member", 70),
      who("player_34", "Emeka Obi", "member", 66),
      who("player_35", "Ngozi Eze", "member", 52),
      who("player_36", "Ada Nwosu", "member", 31),
      who("player_37", "Tunde Bello", "member", 20),
      who("player_38", "Kemi Bello", "member", 9),
      who("player_39", "Wale Coker", "member", 4),
    ],
  },
];

/** The photos the demo's teams (and its mock photo picker) use: pictures already in the app. TODO(api): POST /teams/:id/avatar. */
export const TEAM_PHOTOS = ["/tiles/pitch-lights.jpg", "/tiles/night-run.jpg", "/tiles/hoops-night.jpg", "/tiles/padel-aerial.jpg", "/tiles/day-touch.jpg", "/tiles/turf-calm.jpg"] as const;

const hash = (s: string) => { let h = 2166136261; for (const ch of s) h = Math.imul(h ^ ch.charCodeAt(0), 16777619); return h >>> 0; };

/** Teams the design system and the first tournaments show, set by hand so a bracket always has all three kinds. */
const KNOWN: Record<string, TeamAvatarData> = {
  "Yaba Ballers": { kind: "image", url: "/tiles/pitch-lights.jpg" },
  "Surulere Stars": { kind: "badge", shape: "shield", tone: "pitch" },
  "Lekki FC": { kind: "initials", tone: "stone" },
  "Ikeja United": { kind: "badge", shape: "hexagon", tone: "mint", mark: "sport" },
  "Festac Kings": { kind: "image", url: "/tiles/night-run.jpg" },
  "Ajah Rovers": { kind: "initials", tone: "pitch" },
  "VI Select": { kind: "badge", shape: "circle", tone: "chalk" },
  "Magodo FC": { kind: "badge", shape: "pennant", tone: "stone" },
  "Ojuelegba FC": { kind: "image", url: "/tiles/turf-calm.jpg" },
  "Aguda United": { kind: "initials", tone: "chalk" },
  "Lawanson Lions": { kind: "badge", shape: "arch", tone: "pitch" },
  "Bode Thomas XI": { kind: "badge", shape: "diamond", tone: "night" },
};

/**
 * The teams in a tournament are just names to the fixtures, so the demo gives each a stable avatar from its name: about
 * a fifth a photo, two fifths a badge, two fifths the initials. A team the player made (or a seed) has its own.
 * TODO(api): every team entry in a tournament carries its `avatar` (GET /tournaments/:id).
 */
export function derivedAvatar(name: string): TeamAvatarData {
  const known = KNOWN[name];
  if (known) return known;
  const h = hash(name);
  const tone = CREST_TONES[(h >>> 3) % CREST_TONES.length]!;
  const k = h % 5;
  if (k === 0) return { kind: "image", url: TEAM_PHOTOS[(h >>> 5) % TEAM_PHOTOS.length]! };
  if (k <= 2) return { kind: "badge", shape: BADGE_SHAPES[(h >>> 7) % BADGE_SHAPES.length]!, tone, mark: (h >>> 11) % 4 === 0 ? "sport" : "initials" };
  return { kind: "initials", tone };
}
