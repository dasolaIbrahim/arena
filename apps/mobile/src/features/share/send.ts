// How a card leaves the phone. Web: the Web Share API with the story image as a file, the words and the link; a
// browser that can't send files sends the link (its preview is the card); one with no share sheet copies it. Native:
// the system sheet with the link and the words (no extra native modules: the preview carries the card).
import { Linking, Platform, Share } from "react-native";
import { SHARE_BASE, shareImagePath, type ShareItem, type ShareSize } from "@arena/api";
import { is } from "@arena/mocks";

export type Sent = "shared" | "dismissed" | "copied" | "failed";

type Nav = Navigator & { canShare?: (data: ShareData) => boolean };
const nav = (): Nav | undefined => (typeof navigator === "undefined" ? undefined : (navigator as Nav));
const fileName = (item: ShareItem) => `arena-${item.kind}-${item.id || "card"}.png`.toLowerCase();

/** The demo's offline scenario, or a browser that says it's offline. */
export const isOffline = () => is("offline") || (Platform.OS === "web" && nav()?.onLine === false);

/** Whether this browser can put a picture in its share sheet. */
export function canShareFiles(): boolean {
  if (Platform.OS !== "web" || typeof File === "undefined") return false;
  const n = nav();
  try {
    return !!n?.canShare?.({ files: [new File([new Uint8Array(1)], "card.png", { type: "image/png" })] });
  } catch {
    return false;
  }
}

/** The built card image, from this site (web) or the share site (native). */
export const imageUrl = (item: ShareItem, size: ShareSize) =>
  Platform.OS === "web" && typeof location !== "undefined" ? `${location.origin}${shareImagePath(item.kind, item.id, size)}` : `${SHARE_BASE}${shareImagePath(item.kind, item.id, size)}`;

/** Fetch the card image ahead of the tap, so Share can open inside the tap (browsers need the gesture). */
export async function fetchImage(item: ShareItem, size: ShareSize): Promise<Blob> {
  const r = await fetch(imageUrl(item, size));
  if (!r.ok || !(r.headers.get("content-type") ?? "").startsWith("image/")) throw new Error("no image");
  return r.blob();
}

async function copy(text: string): Promise<boolean> {
  try {
    await nav()?.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

/** Share: the picture and the link where the browser can, else the link, else a copy of it. */
export async function send(item: ShareItem, story?: Blob): Promise<Sent> {
  const words = `${item.text} ${item.url}`;
  if (Platform.OS !== "web") {
    try {
      // iOS takes the link on its own (the preview shows the card); Android reads one message.
      const r = await Share.share(Platform.OS === "ios" ? { message: item.text, url: item.url, title: item.title } : { message: words, title: item.title });
      return r.action === Share.dismissedAction ? "dismissed" : "shared";
    } catch {
      return "failed";
    }
  }
  const n = nav();
  if (story && n?.canShare && typeof File !== "undefined") {
    const file = new File([story], fileName(item), { type: "image/png" });
    if (n.canShare({ files: [file] })) {
      try {
        await n.share({ files: [file], title: item.title, text: words });
        return "shared";
      } catch (e) {
        if ((e as Error).name === "AbortError") return "dismissed";
      }
    }
  }
  if (typeof n?.share === "function") {
    try {
      await n.share({ title: item.title, text: item.text, url: item.url });
      return "shared";
    } catch (e) {
      if ((e as Error).name === "AbortError") return "dismissed";
    }
  }
  return (await copy(words)) ? "copied" : "failed";
}

/** Copy link. Native has no clipboard module in this build, so it opens the system sheet with the link (it has Copy). */
export async function copyLink(item: ShareItem): Promise<Sent> {
  if (Platform.OS !== "web") {
    try {
      const r = await Share.share({ message: item.url, url: item.url });
      return r.action === Share.dismissedAction ? "dismissed" : "shared";
    } catch {
      return "failed";
    }
  }
  return (await copy(item.url)) ? "copied" : "failed";
}

/** Save image: the story picture. Web downloads it; native opens it in the browser, where it can be saved. */
export async function saveImage(item: ShareItem, story?: Blob): Promise<Sent> {
  if (Platform.OS !== "web") {
    try {
      await Linking.openURL(imageUrl(item, "story"));
      return "shared";
    } catch {
      return "failed";
    }
  }
  try {
    const blob = story ?? (await fetchImage(item, "story"));
    const href = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = href;
    a.download = fileName(item);
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(href), 1000);
    return "shared";
  } catch {
    return "failed";
  }
}
