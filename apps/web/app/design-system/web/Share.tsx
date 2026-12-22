"use client";
// Sharing on the web, for Floodlight's web components page (owner, 22 Dec 2026, about 14:36: "whenever user, merchants
// etc share anything from arena to anywhere else, whatever is sent should show in the way its been designed (ie the
// card visuals, etc)"). Every kind's card as the link preview draws it, the kind's own card for things made after the
// build, and the dialog the desk opens to share. The story size and the phone's sheet are in the phone kit
// (apps/mobile/src/dev/kit/Share.tsx). The cards are the build's PNGs (scripts/build-share-images.mjs), so they show
// on the built site; the dev server has none and shows each card's words instead.
import { useState } from "react";
import { SHARE_KINDS, SHARE_SIZES, type ShareItem } from "@arena/api";
import { shareFallback, shareFor, shareItems } from "@arena/mocks";
import { Button, ShareDialog, shareImageSrc } from "@arena/ui-web";
import { tournamentShare } from "@/features/merchant/share";
import { Section, Spec } from "../../kitchen-sink/Section";
import s from "./share.module.css";

const FIRST = SHARE_KINDS.map((k) => shareItems(k)[0]).filter((i): i is ShareItem => !!i);
const OPEN: { label: string; item: ShareItem }[] = [
  { label: "A drawn card", item: FIRST[0] ?? shareFallback("arena") },
  { label: "Made on the desk today", item: tournamentShare({ id: "t_new_1", name: "Lekki Friday 5s" }) },
  { label: "An owner's invite", item: shareFor.invite({ role: "owner", name: "Legends Court", code: "LEGENDS284" }) },
];

function Card({ item, caption }: { item: ShareItem; caption: string }) {
  const [missing, setMissing] = useState(false);
  const { width, height } = SHARE_SIZES.og;
  return (
    <figure className={s.card}>
      {missing ? (
        <div className={s.words}><span className="t-title-m">{item.headline}</span><span className="t-caption">{item.line}</span></div>
      ) : (
        // eslint-disable-next-line @next/next/no-img-element -- the build's PNG
        <img className={s.image} src={shareImageSrc(item, "og")} alt={item.alt} width={width} height={height} loading="lazy" decoding="async" onError={() => setMissing(true)} />
      )}
      <figcaption className={`t-caption ${s.cap}`}>{caption}</figcaption>
    </figure>
  );
}

export function ShareWeb() {
  const [open, setOpen] = useState<ShareItem | null>(null);
  return (
    <Section id="share" title="Sharing" note="Every share carries its card · link preview 1200 × 630 · the dialog">
      <div className={s.grid}>
        {FIRST.map((i) => <Card key={i.kind} item={i} caption={`${i.kind} · ${i.title}`} />)}
        <Card item={shareFallback("tournament")} caption="Made after the build · the kind's card" />
      </div>
      <Spec label="Share dialog · the card, the words and link, Copy link, Save image, Share · focus stays inside, Escape closes" wide>
        <div className={s.row}>
          {OPEN.map((o) => <Button key={o.label} variant="secondary" size="m" icon="share" onClick={() => setOpen(o.item)}>{o.label}</Button>)}
        </div>
      </Spec>
      <ShareDialog open={!!open} item={open} onClose={() => setOpen(null)} />
    </Section>
  );
}
