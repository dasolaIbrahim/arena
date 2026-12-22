// The capture page for share images (scripts/build-share-images.mjs). Never linked from the app: one card at its canvas
// size, top left, on a bare page; the build shoots it on a 2× screen for 1200 × 630 and 1080 × 1920. Address:
// /share-card?kind=arena&id=arena_01&size=og (no id: the kind's own card). The build switches cards through
// window.__arenaShare rather than reloading, and waits for <body data-share-ready="kind/id/size">.
import { useCallback, useEffect, useState } from "react";
import { View } from "react-native";
import { useLocalSearchParams } from "expo-router";
import { isShareKind, type ShareKind, type ShareSize } from "@arena/api";
import { shareFallback, shareItem, shareItems } from "@arena/mocks";
import { ShareCard, c } from "@arena/ui-native";
import "@/features/share/store";

type Sel = { kind: ShareKind; id: string; size: ShareSize };
const mark = (v: string | null) => {
  if (typeof document === "undefined") return;
  if (v === null) document.body.removeAttribute("data-share-ready");
  else document.body.setAttribute("data-share-ready", v);
};

export default function ShareCapture() {
  const q = useLocalSearchParams<{ kind?: string; id?: string; size?: string }>();
  const [sel, setSel] = useState<Sel>(() => ({ kind: isShareKind(q.kind ?? "") ? (q.kind as ShareKind) : "arena", id: q.id ?? "", size: q.size === "story" ? "story" : "og" }));
  useEffect(() => {
    if (typeof window === "undefined") return;
    (window as unknown as { __arenaShare: unknown }).__arenaShare = {
      list: () => shareItems().map((i) => ({ kind: i.kind, id: i.id })),
      show: (kind: ShareKind, id: string, size: ShareSize) => { mark(null); setSel({ kind, id, size }); },
    };
  }, []);
  const key = `${sel.kind}/${sel.id}/${sel.size}`;
  const item = sel.id ? shareItem(sel.kind, sel.id) : shareFallback(sel.kind);
  const ready = useCallback(() => mark(key), [key]);
  useEffect(() => { if (!item) mark(`missing:${key}`); }, [item, key]);
  if (!item) return null;
  return (
    <View style={{ flex: 1, backgroundColor: c.surface.sunken }}>
      <ShareCard key={key} item={item} size={sel.size} onReady={ready} />
    </View>
  );
}
