"use client";
// The web twin of ui-native/teams.tsx (owner, 23 Dec 2026: "each teams should have their own avatar, with either their
// badge, or an image, or initials"). One TeamAvatar for every place a team shows: its photo (cropped square), else its
// badge (a shape from the designed set carrying the initials or the sport's icon), else its initials on a solid tone.
// Solid palette tones only: never Signal, never red, no gradients. Same names and props as the phone's.
import { createContext, useContext, type CSSProperties, type ReactNode } from "react";
import { BADGE_SHAPES, CREST_TONES, type AvatarSize, type BadgeShape, type CrestTone, type Sport, type TeamAvatarData } from "@arena/api";
import { BADGE_NUDGE, BADGE_PATHS, SPORT_ICON } from "@arena/icons";
import { cx } from "./cx";
import { Icon } from "./Icon";
import { photoAttrs } from "./photo";
import s from "./teams.module.css";

export { BADGE_SHAPES, CREST_TONES, type AvatarSize, type BadgeShape, type CrestTone, type TeamAvatarData };

/** Up to two letters: the first of the first two words ("Surulere Stars" is SS), or the first two of a single word ("Ballers" is BA). */
export function crestInitials(name: string, max: 1 | 2 = 2): string {
  const w = name.split(/\s+/).filter((p) => /^[\p{L}\p{N}]/u.test(p));
  const letters = w.length > 1 ? w.slice(0, 2).map((p) => [...p][0] ?? "").join("") : [...(w[0] ?? "")].slice(0, 2).join("");
  return [...letters.toUpperCase()].slice(0, max).join("");
}

/** The type each size reads best in: display (Sora 800, never under 24) from 64 up, Sora 600 below. */
const MARK_CLASS: Record<AvatarSize, string> = { 24: "t-label", 32: "t-label", 40: "t-title-m", 64: "t-display-m", 96: "t-display-l" };
const SPORT_PX = { 24: 16, 32: 16, 40: 20, 64: 32, 96: 32 } as const;
export const NO_AVATAR: TeamAvatarData = { kind: "initials", tone: "night" };

export function TeamAvatar({ name, avatar = NO_AVATAR, sport, size = 40 }: { name: string; avatar?: TeamAvatarData; sport?: Sport; size?: AvatarSize }) {
  const box = { "--size": `${size}px` } as CSSProperties;
  const mark = (tone: CrestTone) => <span className={cx(MARK_CLASS[size], s.mark, s[`ink_${tone}`])} aria-hidden>{crestInitials(name, size <= 24 ? 1 : 2)}</span>;
  if (avatar.kind === "image") {
    return (
      <span className={cx(s.avatar, s.square, s[`r${size}`], s.photo)} style={box} role="img" aria-label={name}>
        <img {...photoAttrs(avatar.url, `${size}px`)} alt="" width={size} height={size} loading="lazy" />
      </span>
    );
  }
  if (avatar.kind === "initials") {
    return <span className={cx(s.avatar, s.square, s[`r${size}`], s[`bg_${avatar.tone}`])} style={box} role="img" aria-label={name}>{mark(avatar.tone)}</span>;
  }
  const icon = avatar.mark === "sport" && sport ? SPORT_ICON[sport] : undefined;
  return (
    <span className={s.avatar} style={box} role="img" aria-label={name}>
      <svg className={cx(s.shape, s[`fill_${avatar.tone}`])} viewBox="0 0 24 24" width={size} height={size} aria-hidden focusable="false"><path d={BADGE_PATHS[avatar.shape]} /></svg>
      <span className={s.badgeMark} style={{ marginTop: size * BADGE_NUDGE[avatar.shape] * 2, maxWidth: size * 0.78 }}>
        {icon ? <span className={s[`ink_${avatar.tone}`]}><Icon name={icon} size={SPORT_PX[size]} /></span> : mark(avatar.tone)}
      </span>
    </span>
  );
}

/** A quiet placeholder for a side that isn't known yet ("Winner SF1"): the avatar's footprint on a raised tone, no letters. */
export function TeamAvatarBlank({ size = 24 }: { size?: AvatarSize }) {
  return <span className={cx(s.avatar, s.square, s[`r${size}`], s.blank)} style={{ "--size": `${size}px` } as CSSProperties} aria-hidden />;
}

// ── Wherever a tournament shows a team by its name ───────────────────────────────────────────────────────────────
/** What the app knows about a team by name: its avatar and sport. Provided once at the root; with none, every team shows its initials on Night. */
export type TeamLookup = (name: string) => { avatar?: TeamAvatarData; sport?: Sport } | undefined;
const Lookup = createContext<TeamLookup>(() => undefined);
export const TeamAvatarsProvider = ({ lookup, children }: { lookup: TeamLookup; children: ReactNode }) => <Lookup.Provider value={lookup}>{children}</Lookup.Provider>;

/** A team's avatar by name: the bracket, the table, the fixtures and the entries draw this. */
export function TeamFace({ name, size = 24 }: { name: string; size?: AvatarSize }) {
  const t = useContext(Lookup)(name);
  return <TeamAvatar name={name} avatar={t?.avatar} sport={t?.sport} size={size} />;
}
