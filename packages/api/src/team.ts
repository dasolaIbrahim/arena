// A team's avatar (owner, 23 Dec 2026: "each teams should have their own avatar, with either their badge, or an image, or
// initials for those who didn't use an image when creating a team"). One shared shape, drawn by TeamAvatar on the phone
// and the web. Shown in this order of priority: the photo, else the badge, else the initials. Solid fills only.
import { z } from "zod";

/** The palette tones an avatar can sit on: never Signal (the live colour), never red (closed and destructive). */
export const CREST_TONES = ["pitch", "night", "chalk", "mint", "stone"] as const;
export type CrestTone = (typeof CREST_TONES)[number];

/** The badge shapes a team picks from. */
export const BADGE_SHAPES = ["shield", "circle", "hexagon", "pennant", "diamond", "arch"] as const;
export type BadgeShape = (typeof BADGE_SHAPES)[number];

/** What a badge carries: the team's initials, or its sport's icon. */
export const BADGE_MARKS = ["initials", "sport"] as const;
export type BadgeMark = (typeof BADGE_MARKS)[number];

const Tone = z.enum(CREST_TONES);
export const TeamAvatarData = z.discriminatedUnion("kind", [
  /** An uploaded photo, cropped to a square by the server (POST /teams/:id/avatar). */
  z.object({ kind: z.literal("image"), url: z.string() }),
  /** A badge from the small designed set: a shape on a tone, with the initials or the sport icon. */
  z.object({ kind: z.literal("badge"), shape: z.enum(BADGE_SHAPES), tone: Tone, mark: z.enum(BADGE_MARKS).optional() }),
  /** The initials on a solid tone: what a team has when it chose neither. */
  z.object({ kind: z.literal("initials"), tone: Tone }),
]);
export type TeamAvatarData = z.infer<typeof TeamAvatarData>;

/** The sizes the app draws an avatar at: a bracket row, a chip, a list row, a team page, a hero. */
export const AVATAR_SIZES = [24, 32, 40, 64, 96] as const;
export type AvatarSize = (typeof AVATAR_SIZES)[number];
