// The page behind every shared link (owner, 22 Dec 2026, about 14:36: "whatever is sent should show in the way its been
// designed (ie the card visuals, etc)"). Link-preview bots read its tags and show the card (og:image, twitter:image);
// a person who taps the link lands here: the card (it carries the lockup and the words), what it is in one line, and the
// one way in, to the phone app. An invite also says what its code gives.
// TODO(api): GET /s/:kind/:id renders this page and GET /s/:kind/:id/og.png its card (HANDOFF.md, Sharing).
import type { Metadata } from "next";
import { SHARE_BASE, SHARE_SIZES, shareImagePath, shareKindImagePath, type ShareItem, type ShareKind } from "@arena/api";
import { en } from "@arena/copy";
import { Icon, cx } from "@arena/ui-web";
import { FallbackAction } from "./FallbackAction";
import s from "./share.module.css";

const P = en.share.page;
const abs = (path: string) => `${SHARE_BASE}${path}`;

/** The tags a preview reads: the card at 1200 × 630, the words, and the large-image card on X. */
export function shareMetadata(item: ShareItem, own: boolean): Metadata {
  const image = abs(own ? shareImagePath(item.kind, item.id, "og") : shareKindImagePath(item.kind, "og"));
  const { width, height } = SHARE_SIZES.og;
  const description = item.card.kind === "invite" ? en.share.invite.gives(item.card.name, item.card.reward) : item.line;
  return {
    title: item.title,
    description,
    robots: { index: false, follow: false },
    openGraph: { type: "website", siteName: en.brand.name, url: item.url, title: item.title, description, images: [{ url: image, width, height, alt: item.alt }] },
    twitter: { card: "summary_large_image", title: item.title, description, images: [{ url: image, alt: item.alt }] },
  };
}

/** The landing: the card, one line, one action. `own` is false on a kind's page (a link the build never drew). */
export function SharePage({ item, own }: { item: ShareItem; own: boolean }) {
  const { width, height } = SHARE_SIZES.og;
  const src = own ? shareImagePath(item.kind, item.id, "og") : shareKindImagePath(item.kind, "og");
  // The card already says its line; only an invite adds what the code gives.
  const gives = item.card.kind === "invite" ? en.share.invite.gives(item.card.name, item.card.reward) : null;
  return (
    <main className={s.page}>
      <div className={s.column}>
        {/* eslint-disable-next-line @next/next/no-img-element -- a static export: the card is a built PNG */}
        <img className={s.card} src={src} alt={item.alt} width={width} height={height} decoding="async" />
        <div className={s.words}>
          <h1 className={cx("t-title-l", s.title)}>{item.title}</h1>
          {gives && <p className={cx("t-body", s.line)}>{gives}</p>}
        </div>
        {own ? (
          <a className={cx("t-body-strong", s.action)} href={item.action.path}>{item.action.label}<Icon name="chevron" size={20} /></a>
        ) : (
          <FallbackAction kind={item.kind} label={item.action.label} className={cx("t-body-strong", s.action)} />
        )}
        <p className={cx("t-caption", s.from)}>{P.sharedFrom}</p>
      </div>
    </main>
  );
}

export type { ShareKind };
