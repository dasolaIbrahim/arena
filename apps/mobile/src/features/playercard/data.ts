// The player card's words and numbers (owner, 22 Dec 2026, about 14:33: the card redone as the matchday poster you
// carry). Read through useProgress() (features/game/data.ts) and the account; the form, the best streak, the favourite
// arena and the year they started are worked out from the fixtures, so every screen agrees.
// TODO(api): GET /me/card → { form, bestStreakWeeks, favouriteArenaId, since, photo: { url, cutoutUrl } } beside the
// rating and numbers. The server makes the card photo (1080 square) and its cut-out from the player's upload; until it
// does, the demo player's pair lives in apps/mobile/public/cards.
import type { ImageSourcePropType } from "react-native";
import { en } from "@arena/copy";
import { arenaName } from "@arena/format";
import { SPORT_ICON } from "@arena/icons";
import { ACCOLADE_ART, ARENAS, BADGES, ME, PLAYER_MONTHS, PLAYER_STATS, POINTS, TOURNAMENTS, levelFor, showcase, type MedalTier, type PlayerProgress } from "@arena/mocks";
import { photoUri, type FormResult, type MedalArtProp, type PlayerCardBackContent, type PlayerCardFinish, type PlayerCardFrontContent, type PlayerCardPhoto } from "@arena/ui-native";
import { artOf } from "@/features/game/data";
import { medalArt } from "@/features/game/medal-art";

const k = en.playerCard;
const card = en.progress.card;

/** The finish: the tier's material, or "new" before the first game. */
export const finishOf = (p: PlayerProgress): PlayerCardFinish => (p.card.games === 0 ? "new" : levelFor(p.score).tier);

/** The last five results across the tournaments they've played in, newest last. */
export function formOf(p: PlayerProgress): FormResult[] {
  if (p.card.games === 0) return [];
  const out: Array<{ at: number; r: FormResult }> = [];
  for (const t of TOURNAMENTS) {
    const team = t.joinedAs;
    if (!team || t.status === "cancelled") continue;
    const start = Date.parse(t.start);
    const end = Date.parse(t.end);
    const row = t.standings?.find((s) => s.team === team);
    if (row?.form?.length) {
      // A league keeps its own form, newest last; spread it over the tournament's dates.
      const n = row.form.length;
      row.form.forEach((r, i) => out.push({ at: start + ((i + 1) / (n + 1)) * Math.max(0, end - start), r }));
      continue;
    }
    for (const round of t.rounds ?? []) {
      for (const m of round.matches) {
        const side = m.a.name === team ? "a" : m.b.name === team ? "b" : undefined;
        if (!side || m.live) continue;
        const drawn = !m.winner && m.a.score !== undefined && m.b.score !== undefined && m.a.score === m.b.score;
        const r: FormResult | undefined = m.winner ? (m.winner === side ? "W" : "L") : drawn ? "D" : undefined;
        if (r) out.push({ at: m.at ? Date.parse(m.at) : start, r });
      }
    }
  }
  return out.sort((a, b) => a.at - b.at).slice(-5).map((x) => x.r);
}

/** The longest run of weeks with a game in them. */
export function bestStreakOf(p: PlayerProgress): number {
  if (p.card.games === 0) return 0;
  let best = 0;
  let run = 0;
  for (const n of [...PLAYER_MONTHS].reverse().flatMap((m) => m.weeks)) {
    run = n > 0 ? run + 1 : 0;
    best = Math.max(best, run);
  }
  return best;
}

/** The year of their first game; this year for a new player. */
export function sinceOf(p: PlayerProgress): number {
  const now = Number(showcase.TODAY.slice(0, 4));
  if (p.card.games === 0) return now;
  return Math.min(now, ...PLAYER_MONTHS.map((m) => Number(m.month.slice(0, 4))));
}

export interface CardAward { key: string; name: string; tier: MedalTier; art: MedalArtProp; image?: ImageSourcePropType }

/** The three best awards: the most points first, an accolade before a badge at a tie, then the newest. */
export function bestAwardsOf(p: PlayerProgress): CardAward[] {
  const badges = p.badges.flatMap((s) => {
    const d = BADGES.find((b) => b.id === s.id);
    if (!d || !s.earnedAt) return [];
    return [{ key: d.id, name: en.progress.badges[d.id].name, tier: d.tier, art: artOf(d.art), image: medalArt(d.id, true, "stack"), points: POINTS.badge[d.tier], at: Date.parse(s.earnedAt), rank: 1 }];
  });
  const accolades = p.accolades.filter((a) => a.count > 0).map((a) => ({
    key: a.kind, name: en.progress.accolades[a.kind].name, tier: "signal" as const, art: { glyph: ACCOLADE_ART[a.kind] }, image: medalArt(a.kind, true, "stack"),
    points: a.count * POINTS.accolade[a.kind], at: 0, rank: 0,
  }));
  return [...badges, ...accolades]
    .sort((x, y) => y.points - x.points || x.rank - y.rank || y.at - x.at)
    .slice(0, 3)
    .map(({ key, name, tier, art, image }) => ({ key, name, tier, art, image }));
}

/** The card's photo. The demo player's comes at card size with its cut-out; any other photo runs full bleed. */
export type CardPhotoMode = "cutout" | "full" | "none";
export function cardPhoto(avatarUrl: string | undefined, mode: CardPhotoMode = "cutout"): PlayerCardPhoto | undefined {
  if (!avatarUrl || mode === "none") return undefined;
  if (avatarUrl === ME.avatarUrl) return mode === "full" ? { uri: photoUri("/cards/avatar-card.jpg") } : { uri: photoUri("/cards/avatar-cutout.webp"), cutout: true };
  return { uri: photoUri(avatarUrl) };
}

export const initialsOf = (name: string) => name.trim().split(/\s+/).slice(0, 2).map((w) => w[0] ?? "").join("").toUpperCase();

export interface CardModel {
  finish: PlayerCardFinish;
  front: Omit<PlayerCardFrontContent, "photo">;
  back: Omit<PlayerCardBackContent, "awards"> & { awards: { title: string; none: string; items: CardAward[] } };
  label: { front: string; back: string };
}

/** Everything the card says, worded, and what a screen reader reads for each face. */
export function cardModel(p: PlayerProgress, user: { name: string; area?: string }): CardModel {
  const fresh = p.card.games === 0;
  const lv = levelFor(p.score);
  const tier = fresh ? k.new : en.progress.level.tiers[lv.tier];
  const c = p.card;
  const s = card.stats;
  const area = user.area ?? ME.area ?? "Lagos";
  const since = sinceOf(p);
  const scoring = c.sport === "basketball" || c.sport === "volleyball";
  const num = (n: number) => (fresh ? k.empty : String(n));
  const goals = { value: num(c.goals), label: scoring ? k.points : s.goals };
  const three = [
    { value: num(c.games), label: s.games },
    goals,
    { value: fresh ? k.empty : card.pct(c.onTimePct), label: s.onTime },
  ];
  const six = [
    { value: num(c.games), label: s.games },
    { value: num(c.hours), label: s.hours },
    { value: fresh ? k.empty : card.pct(c.onTimePct), label: s.onTime },
    { value: num(c.arenas), label: s.arenas },
    goals,
    { value: num(c.assists), label: s.assists },
  ];
  const form = formOf(p);
  const awards = bestAwardsOf(p);
  const streak = bestStreakOf(p);
  const fav = fresh ? undefined : ARENAS.find((a) => a.id === PLAYER_STATS.favouriteArenaId);
  const favName = fav ? arenaName(fav) : k.noneYet;
  const streakWords = streak ? k.weeks(streak) : k.noneYet;
  const sp = k.spoken;
  const spokenFront = fresh ? sp.none : [sp.games(c.games), scoring ? sp.points(c.goals) : sp.goals(c.goals), sp.onTime(c.onTimePct)].join(", ");
  const spokenSix = fresh ? [sp.none] : [sp.games(c.games), sp.hours(c.hours), sp.onTime(c.onTimePct), sp.arenas(c.arenas), scoring ? sp.points(c.goals) : sp.goals(c.goals), sp.assists(c.assists)];
  const formWords = form.map((r) => k.form.words[r]).join(", ");
  return {
    finish: finishOf(p),
    front: {
      rating: String(c.rating), tier, sport: SPORT_ICON[c.sport], name: user.name, meta: k.meta(area, since), stats: three,
      initials: initialsOf(user.name), invite: fresh ? k.invite : undefined,
    },
    back: {
      stats: six,
      form: { title: k.form.title, results: form, words: k.form.words, none: k.form.none },
      awards: { title: k.awards.title, none: k.awards.none, items: awards },
      facts: [{ label: k.favourite, value: favName }, { label: k.streak, value: streakWords }],
      line: fresh ? k.invite : k.ratingLine,
    },
    label: {
      front: k.a11y.front(card.a11y(user.name, c.rating, tier), k.metaA11y(area, since), spokenFront),
      back: k.a11y.back([
        spokenSix.join(", "),
        form.length ? k.form.a11y(formWords) : k.form.none,
        awards.length ? k.awards.a11y(awards.map((a) => a.name).join(", ")) : k.awards.none,
        k.a11y.pair(k.favourite, favName),
        k.a11y.pair(k.streak, streakWords),
        fresh ? k.invite : k.ratingLine,
      ]),
    },
  };
}
