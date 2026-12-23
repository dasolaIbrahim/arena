// A guide as a visual card: a picture of the real screen it covers, then a label with its icon, the title, the one line and
// the step count. The whole card is one link. Hover and focus (gymix.framer.ai's "Blog Card", cloned): the picture grows to
// 1.05 inside its frame over 400 ms while the frame stays put; the label rolls up one line; the arrow slides 4 px. The
// picture is a capture of our own prototype on a Night ground (scripts/capture-help-cards.mjs), never a stock photo, and
// no words sit on it. Cards are 1 across on a phone, 2 from 640 and 3 from 1024 (a group's two cards: 2 from 760).
import Link from "next/link";
import { site } from "@arena/copy";
import type { IconName } from "@arena/icons";
import { Icon, cx } from "@arena/ui-web";
import { LabelRoll, Reveal } from "@/features/site/motion";
import { groupCard, type CardPicture, type GroupId, type GuideMeta } from "./data";
import c from "./help.module.css";

type Heading = "h2" | "h3";

export type CardProps = {
  href: string; picture: CardPicture; icon: IconName; label: string; title: string; line: string; count: string;
  /** The heading level of the title: h3 under a section's own h2, h2 on a page whose h1 is the group. */
  as?: Heading; size?: "m" | "l";
  /** The kit only: hold the card in its hover or focus look. */
  state?: "hover" | "focus";
};

export function Card({ href, picture, icon, label, title, line, count, as = "h3", size = "m", state }: CardProps) {
  const Title = as;
  return (
    <Link href={href} className={c.card} data-size={size} data-state={state}>
      <span className={c.cardPicture}>
        {/* eslint-disable-next-line @next/next/no-img-element -- a static export with unoptimized images; the file is ours, at its own size */}
        <img className={c.cardImg} src={picture.src} width={picture.width} height={picture.height} alt="" loading="lazy" decoding="async" />
      </span>
      <span className={c.cardBody}>
        <span className={c.cardLabel}>
          <Icon name={icon} size={16} />
          <LabelRoll>{label}</LabelRoll>
        </span>
        <Title className={c.cardTitle}>{title}</Title>
        <span className={c.cardLine}>{line}</span>
        <span className={c.cardFoot}>
          <span className={c.cardCount}>{count}</span>
          <Icon name="chevron" size={20} className={c.cardArrow} />
        </span>
      </span>
    </Link>
  );
}

export function GuideCard({ guide, as, state }: { guide: GuideMeta; as?: Heading; state?: CardProps["state"] }) {
  return (
    <Card href={guide.href} picture={guide.picture} icon={guide.icon} label={guide.topic} title={guide.title} line={guide.summary}
      count={site.help.guide.stepCount(guide.steps)} as={as} state={state} />
  );
}

/** Guides as a grid of cards. Each rises in as it scrolls into view, a row staggered by 75 ms a card. */
export function GuideCards({ guides, as, className }: { guides: readonly GuideMeta[]; as?: Heading; className?: string }) {
  return (
    <ul role="list" className={cx(c.cards, className)}>
      {guides.map((g, i) => (
        <Reveal key={g.href} as="li" index={i % 3} className={c.cardItem}>
          <GuideCard guide={g} as={as} />
        </Reveal>
      ))}
    </ul>
  );
}

/** The two doors of the help centre as cards: the player app and the owner dashboard. */
export function GroupCards({ groups }: { groups: readonly GroupId[] }) {
  return (
    <ul role="list" className={cx(c.cards, c.cardsTwo)}>
      {groups.map((g, i) => {
        const card = groupCard(g);
        return (
          <Reveal key={g} as="li" index={i} className={c.cardItem}>
            <Card href={card.href} picture={card.picture} icon={card.icon} label={card.label} title={card.title} line={card.line}
              count={site.help.guide.guideCount(card.count)} size="l" />
          </Reveal>
        );
      })}
    </ul>
  );
}

/** The guide before or after this one: a small card, the picture beside its words. */
export function PagerCard({ guide, direction }: { guide: GuideMeta; direction: "previous" | "next" }) {
  const t = site.help.guide;
  return (
    <Link href={guide.href} className={cx(c.pagerCard, direction === "next" && c.pagerNext)}>
      <span className={c.pagerThumb}>
        {/* eslint-disable-next-line @next/next/no-img-element -- see Card */}
        <img className={c.cardImg} src={guide.picture.src} width={guide.picture.width} height={guide.picture.height} alt="" loading="lazy" decoding="async" />
      </span>
      <span className={c.pagerText}>
        <span className={c.pagerLabel}>
          {direction === "previous" && <Icon name="back" size={16} className={c.pagerArrowBack} />}
          {direction === "previous" ? t.previous : t.next}
          {direction === "next" && <Icon name="chevron" size={16} className={c.pagerArrow} />}
        </span>
        <span className={c.pagerTitle}>{guide.title}</span>
      </span>
    </Link>
  );
}
