// The share sheet: exactly what will be sent (the card, its words and its link), then Copy link and Save image, and
// Share, the one action, at the foot. States: the picture loading (Share waits for it, a moment), sharing, shared (a
// quiet note), failed (say so, Copy link still there), offline (Copy link still works) and a thing made after the build
// (the live card here; the link shows the kind's card until its own exists).
import { useContext, useEffect, useState } from "react";
import { View, useWindowDimensions } from "react-native";
import type { ShareItem, ShareSize } from "@arena/api";
import { en } from "@arena/copy";
import { Banner, BottomSheet, Button, PhoneFrame, Rise, Row, SHARE_CANVAS, ShareCard, T, space, stack } from "@arena/ui-native";
import { useNote } from "@/features/shared/actions";
import { canShareFiles, copyLink, fetchImage, isOffline, saveImage, send, type Sent } from "./send";
import { useShareSheet } from "./store";

const S = en.share.sheet;
const shortUrl = (url: string) => url.replace(/^https?:\/\//, "").replace(/\/$/, "");

export function ShareHost() {
  const item = useShareSheet((s) => s.item);
  const open = useShareSheet((s) => s.open);
  const close = useShareSheet((s) => s.close);
  return item ? <ShareSheet key={`${item.kind}/${item.id}`} item={item} open={open} onClose={close} /> : null;
}

type Picture = { state: "loading" } | { state: "ready"; blob: Blob } | { state: "none" };

function ShareSheet({ item, open, onClose }: { item: ShareItem; open: boolean; onClose: () => void }) {
  const note = useNote((s) => s.show);
  const frame = useContext(PhoneFrame);
  const win = useWindowDimensions();
  const room = (frame?.width ?? win.width) - space[6] * 2;
  // A browser that can send a picture sends the story; everything else sends the link, whose preview is the card.
  const files = canShareFiles();
  const size: ShareSize = files ? "story" : "og";
  const scale = size === "story" ? Math.min(0.42, room / SHARE_CANVAS.story.width) : room / SHARE_CANVAS.og.width;
  const [offline] = useState(isOffline);
  const [picture, setPicture] = useState<Picture>(() => (files && item.built && !offline ? { state: "loading" } : { state: "none" }));
  const [phase, setPhase] = useState<"idle" | "sharing" | "failed">("idle");

  useEffect(() => {
    if (picture.state !== "loading") return;
    let live = true;
    fetchImage(item, "story").then((blob) => live && setPicture({ state: "ready", blob }), () => live && setPicture({ state: "none" }));
    return () => { live = false; };
  }, [item, picture.state]);

  const after = (r: Sent, done: string) => {
    if (r === "failed") { setPhase("failed"); return; }
    setPhase("idle");
    if (r === "copied") note(S.copied);
    else if (r === "shared") { onClose(); note(done); }
  };
  const blob = picture.state === "ready" ? picture.blob : undefined;
  const share = async () => { setPhase("sharing"); after(await send(item, blob), S.shared); };
  const copy = async () => after(await copyLink(item), S.copied);
  const save = async () => after(await saveImage(item, blob), S.saved);
  // Saving needs the built picture: not for a thing made just now, nor offline.
  const canSave = item.built && !offline;

  return (
    <BottomSheet open={open} onClose={onClose} title={S.title} closeLabel={S.close}
      footer={<Button icon="share" loading={phase === "sharing" || picture.state === "loading"} onPress={() => void share()}>{S.share}</Button>}>
      <Rise style={{ alignItems: "center" }}>
        <ShareCard item={item} size={size} scale={scale} label={S.cardA11y(item.alt)} />
      </Rise>
      <View style={{ gap: stack.pair }}>
        <T v="body">{item.text}</T>
        <T accessibilityRole="text" v="caption" tone="tertiary" numberOfLines={1} accessibilityLabel={S.linkA11y(item.url)}>{shortUrl(item.url)}</T>
      </View>
      {!item.built && <T v="caption" tone="secondary">{S.noImage}</T>}
      {offline && <Banner tone="offline">{S.offline}</Banner>}
      {phase === "failed" && <Rise><Banner tone="warning">{S.failed}</Banner></Rise>}
      {picture.state === "loading" && <T v="caption" tone="secondary" accessibilityLiveRegion="polite">{S.preparing}</T>}
      <Row style={{ gap: space[3] }}>
        <Button variant="secondary" size="m" full={false} style={{ flex: 1 }} onPress={() => void copy()}>{S.copy}</Button>
        {canSave && <Button variant="secondary" size="m" full={false} style={{ flex: 1 }} onPress={() => void save()}>{S.save}</Button>}
      </Row>
    </BottomSheet>
  );
}
