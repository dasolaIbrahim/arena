// Teams (owner, 23 Dec 2026: "yes" to players creating and editing teams; "each teams should have their own avatar, with
// either their badge, or an image, or initials for those who didn't use an image when creating a team"). ONE avatar for
// every place a team shows: TeamAvatar. In this order of priority it is the team's photo (cropped square), else its badge
// (a shape from a small designed set, carrying the initials or the sport's icon), else its initials on a solid tone.
// Solid palette tones only: never Signal (the live colour), never red, no gradients. Words come in as props; the
// screens speak en.teams.
import { createContext, useContext, type ReactNode } from "react";
import { View } from "react-native";
import { Image } from "expo-image";
import Svg, { Path } from "react-native-svg";
import { BADGE_SHAPES, CREST_TONES, type AvatarSize, type BadgeShape, type CrestTone, type Sport, type TeamAvatarData } from "@arena/api";
import { svgA11y } from "@arena/brand/native";
import { BADGE_NUDGE, BADGE_PATHS, SPORT_ICON } from "@arena/icons";
import { palette } from "@arena/tokens";
import { c, imageFade, layout, radius, space, type TypeName } from "./theme";
import { Icon, Press, Row, T } from "./primitives";
import { Avatar } from "./controls";
import { photoUri } from "./arena";
import { buzz } from "./now";

export { BADGE_SHAPES, CREST_TONES, type AvatarSize, type BadgeShape, type CrestTone, type TeamAvatarData };

/** Each tone's ground and the text on it. Light grounds take the dark ink (AA: pitch 5.7, stone 6.1, mint 16.5, chalk 17.4), Night takes Chalk. */
const TONE: Record<CrestTone, { bg: string; ink: "inverse" | "onPanel" }> = {
  pitch: { bg: palette.pitch, ink: "inverse" },
  night: { bg: c.surface.panel, ink: "onPanel" },
  chalk: { bg: palette.chalk, ink: "inverse" },
  mint: { bg: palette.mint, ink: "inverse" },
  stone: { bg: palette.stone, ink: "inverse" },
};
const inkColor = (t: CrestTone) => (TONE[t].ink === "onPanel" ? c.text.onPanel : c.text.inverse);

/** Up to two letters: the first of the first two words ("Surulere Stars" is SS), or the first two of a single word ("Ballers" is BA). */
export function crestInitials(name: string, max: 1 | 2 = 2): string {
  const w = name.split(/\s+/).filter((p) => /^[\p{L}\p{N}]/u.test(p));
  const letters = w.length > 1 ? w.slice(0, 2).map((p) => [...p][0] ?? "").join("") : [...(w[0] ?? "")].slice(0, 2).join("");
  return [...letters.toUpperCase()].slice(0, max).join("");
}

/** The type each size reads best in: display (Sora 800, never under 24) from 64 up, Sora 600 below. */
const MARK_TYPE: Record<AvatarSize, TypeName> = { 24: "label", 32: "label", 40: "titleM", 64: "displayM", 96: "displayL" };
/** Square avatars round their corners to the size: a tile at 24, a card at 96. */
const CORNER: Record<AvatarSize, number> = { 24: radius.xs, 32: radius.xs, 40: radius.sm, 64: radius.md, 96: radius.lg };
/** The sport icon's size inside a badge (the icon scale is 16 / 20 / 24 / 32; bigger goes in a tile). */
const SPORT_PX = { 24: 16, 32: 16, 40: 20, 64: 32, 96: 32 } as const;

/** The default avatar of a team that has not chosen: its initials on Night. */
export const NO_AVATAR: TeamAvatarData = { kind: "initials", tone: "night" };

export function TeamAvatar({ name, avatar = NO_AVATAR, sport, size = 40 }: { name: string; avatar?: TeamAvatarData; sport?: Sport; size?: AvatarSize }) {
  const label = { accessibilityRole: "image" as const, accessibilityLabel: name };
  if (avatar.kind === "image") {
    return (
      <View {...label} style={{ width: size, height: size, borderRadius: CORNER[size], borderCurve: "continuous", overflow: "hidden", backgroundColor: c.surface.raised }}>
        <Image source={photoUri(avatar.url, size)} accessible={false} alt="" style={{ width: size, height: size }} contentFit="cover" transition={imageFade()} />
      </View>
    );
  }
  const mark = (tone: CrestTone) => <T v={MARK_TYPE[size]} tone={TONE[tone].ink} accessible={false} numberOfLines={1} style={{ textAlign: "center" }}>{crestInitials(name, size <= 24 ? 1 : 2)}</T>;
  if (avatar.kind === "initials") {
    return (
      <View {...label} style={{ width: size, height: size, borderRadius: CORNER[size], borderCurve: "continuous", backgroundColor: TONE[avatar.tone].bg, alignItems: "center", justifyContent: "center" }}>
        {mark(avatar.tone)}
      </View>
    );
  }
  const icon = avatar.mark === "sport" && sport ? SPORT_ICON[sport] : undefined;
  return (
    <View {...label} style={{ width: size, height: size, alignItems: "center", justifyContent: "center" }}>
      <Svg width={size} height={size} viewBox="0 0 24 24" style={{ position: "absolute" }} {...svgA11y()}>
        <Path d={BADGE_PATHS[avatar.shape]} fill={TONE[avatar.tone].bg} />
      </Svg>
      <View style={{ marginTop: size * BADGE_NUDGE[avatar.shape] * 2, alignItems: "center", justifyContent: "center", maxWidth: size * 0.78 }}>
        {icon ? <Icon name={icon} size={SPORT_PX[size]} color={inkColor(avatar.tone)} /> : mark(avatar.tone)}
      </View>
    </View>
  );
}

/** A quiet placeholder for a side that isn't known yet ("Winner SF1"): the avatar's footprint on a raised tone, no letters. */
export function TeamAvatarBlank({ size = 24 }: { size?: AvatarSize }) {
  return <View accessible={false} style={{ width: size, height: size, borderRadius: CORNER[size], borderCurve: "continuous", backgroundColor: c.surface.raised }} />;
}

// ── Wherever a tournament shows a team by its name ───────────────────────────────────────────────────────────────
/** What the app knows about a team by name: its avatar and sport. The app root provides it; with none, every team shows its initials on Night. */
export type TeamLookup = (name: string) => { avatar?: TeamAvatarData; sport?: Sport } | undefined;
const Lookup = createContext<TeamLookup>(() => undefined);
export const TeamAvatarsProvider = ({ lookup, children }: { lookup: TeamLookup; children: ReactNode }) => <Lookup.Provider value={lookup}>{children}</Lookup.Provider>;

/** A team's avatar by name: the bracket, the table, the fixtures, the entries and "You're in as…" draw this. */
export function TeamFace({ name, size = 24 }: { name: string; size?: AvatarSize }) {
  const t = useContext(Lookup)(name);
  return <TeamAvatar name={name} avatar={t?.avatar} sport={t?.sport} size={size} />;
}

/** Up to five teams' avatars, overlapped with a canvas-coloured gap, then "+n": who has entered a tournament. */
export function TeamAvatarStack({ teams, total, more }: { teams: ReadonlyArray<string>; total: number; more: (n: number) => string }) {
  const shown = teams.slice(0, 5);
  const rest = total - shown.length;
  return (
    <Row style={{ gap: space[3] }}>
      <Row>
        {shown.map((n, i) => (
          <View key={n} style={{ marginLeft: i ? -space[2] : 0, borderRadius: radius.sm, borderWidth: 2, borderColor: c.surface.canvas }}>
            <TeamFace name={n} size={32} />
          </View>
        ))}
      </Row>
      {rest > 0 && <T v="label" tone="secondary">{more(rest)}</T>}
    </Row>
  );
}

const ROW_FACE = 40;
/** Where the dividers start in a list of TeamRows: where the text starts. */
export const TEAM_ROW_INSET = space[5] + ROW_FACE + space[4];

/** One team in a list: the avatar, the name, one grey line (the sport and the players), a chevron. */
export function TeamRow({ name, avatar, sport, line, onPress, label }: { name: string; avatar?: TeamAvatarData; sport?: Sport; line: string; onPress?: () => void; label?: string }) {
  return (
    <Press onPress={onPress} disabled={!onPress} accessibilityRole={onPress ? "button" : "summary"} accessibilityLabel={label ?? `${name}, ${line}`}
      style={{ minHeight: layout.rowMinHeight + space[2], flexDirection: "row", alignItems: "center", gap: space[4], paddingHorizontal: space[5], paddingVertical: space[3] }}>
      <TeamAvatar name={name} avatar={avatar} sport={sport} size={ROW_FACE} />
      <View style={{ flex: 1, gap: space[0.5] }}>
        <T v="bodyStrong" numberOfLines={2}>{name}</T>
        <T v="caption" tone="secondary" numberOfLines={2}>{line}</T>
      </View>
      {onPress && <Icon name="chevron" size={20} color={c.text.tertiary} />}
    </Press>
  );
}

const FACE = 40;
/** Where the dividers start in a list of MemberRows. */
export const MEMBER_ROW_INSET = space[5] + FACE + space[4];

/**
 * One person on a team: their face, their name, and their role as a symbol and a word (the captain's star, "Captain";
 * a member's none, "Member"). `you` adds "You". With `onPress` the row opens that person's options and ends in the
 * three dots.
 */
export function MemberRow({ name, avatarUrl, role, roleLabel, you, onPress, label }: { name: string; avatarUrl?: string; role: "captain" | "member"; roleLabel: string; you?: string; onPress?: () => void; label?: string }) {
  const body = (
    <>
      <Avatar name={name} src={avatarUrl ? photoUri(avatarUrl, FACE) : undefined} size={FACE} />
      <View style={{ flex: 1, gap: space[0.5] }}>
        <T v="bodyStrong" numberOfLines={2}>{you ? `${name} · ${you}` : name}</T>
        <Row style={{ gap: space[1.5] }}>
          {role === "captain" && <Icon name="star" size={16} color={c.text.secondary} />}
          <T v="caption" tone="secondary">{roleLabel}</T>
        </Row>
      </View>
      {onPress && <Icon name="more" size={20} color={c.text.tertiary} />}
    </>
  );
  const style = { minHeight: layout.rowMinHeight, flexDirection: "row", alignItems: "center", gap: space[4], paddingHorizontal: space[5], paddingVertical: space[3] } as const;
  const a11y = label ?? `${you ? `${name}, ${you}` : name}, ${roleLabel}`;
  return onPress
    ? <Press onPress={onPress} accessibilityLabel={a11y} style={style}>{body}</Press>
    : <View accessible accessibilityRole="summary" accessibilityLabel={a11y} style={style}>{body}</View>;
}

/**
 * A choice on a solid swatch row: the tones, or the badge shapes. The chosen one steps up in tone (a quiet plate behind
 * it) and carries a check, so the choice is a symbol, never colour alone. Each is a 56 point target.
 */
function Swatch({ on, label, onPress, children }: { on: boolean; label: string; onPress: () => void; children: ReactNode }) {
  return (
    <Press accessibilityRole="radio" accessibilityState={{ checked: on }} accessibilityLabel={label} onPress={() => { buzz("light"); onPress(); }}
      style={{ width: 56, height: 56, borderRadius: radius.md, alignItems: "center", justifyContent: "center", backgroundColor: on ? c.surface.selected : "transparent" }}>
      {children}
    </Press>
  );
}

/** The avatar's tone, one of five solid swatches. */
export function TonePicker({ value, onChange, label, names }: { value: CrestTone; onChange: (t: CrestTone) => void; label: string; names: Record<CrestTone, string> }) {
  return (
    <Row accessibilityRole="radiogroup" accessibilityLabel={label} style={{ gap: space[1], marginHorizontal: -space[2] }}>
      {CREST_TONES.map((t) => (
        <Swatch key={t} on={t === value} label={names[t]} onPress={() => onChange(t)}>
          <View style={{ width: 40, height: 40, borderRadius: radius.sm, borderCurve: "continuous", backgroundColor: TONE[t].bg, alignItems: "center", justifyContent: "center" }}>
            {t === value && <Icon name="check" size={20} color={inkColor(t)} />}
          </View>
        </Swatch>
      ))}
    </Row>
  );
}

/** The badge shapes, drawn in the chosen tone with the team's own mark, six in a row at the phone's width. */
export function ShapePicker({ value, tone, name, sport, mark, onChange, label, names }: { value: BadgeShape | undefined; tone: CrestTone; name: string; sport?: Sport; mark?: "initials" | "sport"; onChange: (s: BadgeShape) => void; label: string; names: Record<BadgeShape, string> }) {
  return (
    <Row accessibilityRole="radiogroup" accessibilityLabel={label} style={{ gap: space[1], marginHorizontal: -space[2], flexWrap: "wrap" }}>
      {BADGE_SHAPES.map((s) => (
        <Swatch key={s} on={s === value} label={names[s]} onPress={() => onChange(s)}>
          <TeamAvatar name={name} sport={sport} size={40} avatar={{ kind: "badge", shape: s, tone, mark }} />
        </Swatch>
      ))}
    </Row>
  );
}
