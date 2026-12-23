// The help centre's data, read from the website copy (`site.guides`, `site.help`): nothing is written twice here.
// A guide's `toConfirm` lines are for the studio and never reach a public page; nothing in this file reads them.
import type { IconName } from "@arena/icons";
import { site } from "@arena/copy";
import { CARDS, GROUP_CARDS, PICTURE, pictureSrc } from "./cards";

export type GroupId = "players" | "owners";
export const GROUPS: readonly GroupId[] = ["players", "owners"];
export type GuideData = (typeof site.guides)[GroupId][number];

export function isGroup(value: string): value is GroupId {
  return (GROUPS as readonly string[]).includes(value);
}

export const guidesOf = (group: GroupId): readonly GuideData[] => site.guides[group];
export const groupInfo = (group: GroupId) => site.help.groupInfo[group];
export const otherGroup = (group: GroupId): GroupId => (group === "players" ? "owners" : "players");

export function findGuide(group: GroupId, slug: string): GuideData | undefined {
  return guidesOf(group).find((g) => g.slug === slug);
}

/** The link to one guide, as the copy writes it: /website/help/players/book-a-slot/ */
export const guideHref = (group: GroupId, slug: string) => site.guideUrl(group, slug);

/** A picture on a card: its file, its fixed size, and whether it is a phone or a window. */
export type CardPicture = { src: string; width: number; height: number };

/** A guide as the lists, the cards and the search see it: what a row or a card shows. */
export type GuideMeta = {
  group: GroupId; groupTitle: string; slug: string; title: string; summary: string; steps: number; href: string;
  /** The card's label (a word or two) and its icon, and the picture of the screen the guide covers. */
  topic: string; icon: IconName; picture: CardPicture;
};

const picture = (key: string): CardPicture => ({ src: pictureSrc(key), width: PICTURE.w, height: PICTURE.h });

export function guideMeta(group: GroupId, guide: GuideData): GuideMeta {
  const key = `${group}/${guide.slug}`;
  const spec = CARDS[key];
  return {
    group, groupTitle: groupInfo(group).title, slug: guide.slug, title: guide.title, summary: guide.summary, steps: guide.steps.length,
    href: guideHref(group, guide.slug),
    topic: site.help.topics[group][guide.slug] ?? groupInfo(group).title,
    icon: spec?.icon ?? "document",
    picture: picture(key),
  };
}

/** A group as its card on the help index shows it: the app or dashboard it is about, an icon and a picture of it. */
export function groupCard(group: GroupId) {
  const info = groupInfo(group);
  return { group, title: info.title, label: info.label, line: info.line, href: info.url, count: guidesOf(group).length, icon: GROUP_CARDS[group].icon, picture: picture(`group/${group}`) };
}

export const groupGuides = (group: GroupId): GuideMeta[] => guidesOf(group).map((g) => guideMeta(group, g));
export const everyGuide = (): GuideMeta[] => GROUPS.flatMap(groupGuides);

/** The guides named in `related`, found in the same group (a slug can exist in both: "tournaments"). */
export function relatedGuides(group: GroupId, guide: GuideData): GuideMeta[] {
  return guide.related.flatMap((slug) => {
    const found = findGuide(group, slug);
    return found ? [guideMeta(group, found)] : [];
  });
}

/** The guides before and after this one in its group's order. */
export function neighbours(group: GroupId, slug: string): { previous?: GuideMeta; next?: GuideMeta } {
  const list = guidesOf(group);
  const i = list.findIndex((g) => g.slug === slug);
  const before = i > 0 ? list[i - 1] : undefined;
  const after = i >= 0 ? list[i + 1] : undefined;
  return {
    previous: before && guideMeta(group, before),
    next: after && guideMeta(group, after),
  };
}

/** The six "Start here" guides. */
export const startHere = (): GuideMeta[] =>
  site.help.popularGuides.flatMap(([group, slug]) => {
    const found = findGuide(group, slug);
    return found ? [guideMeta(group, found)] : [];
  });

/**
 * A step's route as a link into the live prototype (/phone/…, /m/…, /s/…). Two routes in the copy name a thing rather
 * than a fixture; they point at the nearest real one. Any other route that still holds a <placeholder> has no link.
 */
const FIXTURES: Record<string, string> = {
  "/m/tournaments/<id>": "/m/tournaments/t_1",
  "/phone/tournaments/<your tournament>": "/phone/tournaments/mine",
};
export function screenHref(route: string): string | null {
  const href = FIXTURES[route] ?? route;
  return /[<>]/.test(href) ? null : href;
}
