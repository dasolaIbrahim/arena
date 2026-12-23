// The avatar a player is building: which of the three kinds it is, and each kind's own choices, so switching back and
// forth never loses a pick. Priority when saved: the photo (if one was added), else the badge, else the initials.
import type { BadgeMark, BadgeShape, CrestTone, TeamAvatarData } from "@arena/api";

export type AvatarKind = TeamAvatarData["kind"];
export interface AvatarDraft { kind: AvatarKind; tone: CrestTone; shape: BadgeShape; mark: BadgeMark; /** The photo added (its address, or a cropped data URL on the web). */ photo?: string }

/** A new team starts on Pitch: it stays clear against the black canvas, and its dark initials read at every size. */
export const FRESH_AVATAR: AvatarDraft = { kind: "initials", tone: "pitch", shape: "shield", mark: "initials" };

/** What the draft saves as. A photo chosen but not added yet counts as the initials. */
export function toAvatar(d: AvatarDraft): TeamAvatarData {
  if (d.kind === "image" && d.photo) return { kind: "image", url: d.photo };
  if (d.kind === "badge") return { kind: "badge", shape: d.shape, tone: d.tone, mark: d.mark };
  return { kind: "initials", tone: d.tone };
}

/** The draft an existing avatar opens as. */
export function toDraft(a: TeamAvatarData | undefined): AvatarDraft {
  if (!a) return FRESH_AVATAR;
  if (a.kind === "image") return { ...FRESH_AVATAR, kind: "image", photo: a.url };
  if (a.kind === "badge") return { ...FRESH_AVATAR, kind: "badge", tone: a.tone, shape: a.shape, mark: a.mark ?? "initials" };
  return { ...FRESH_AVATAR, tone: a.tone };
}
