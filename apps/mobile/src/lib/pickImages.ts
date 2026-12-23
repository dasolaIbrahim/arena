// Real pictures from the device (owner, 23 Dec 2026, about 01:47: "you should be able to use ypur own pictures here also").
// On the web: the browser's own picker, several at once; each picture is scaled so its long side is at most `maxSide`
// and kept as a JPEG data URL, small enough for the prototype's local storage.
// TODO(device): expo-image-picker isn't a dependency yet. On iOS and Android, swap this for
// launchImageLibraryAsync({ mediaTypes: ["images"], allowsMultipleSelection: max > 1, selectionLimit: max, quality: 0.8 }).
// TODO(api): upload each picture to the arena's photos (multipart) and keep the url the API returns.
import { Platform } from "react-native";

/** True where this can open the device's own pictures (the web, for now). */
export const canPickImages = Platform.OS === "web" && typeof document !== "undefined";

/** Up to `max` pictures the person chooses, as data URLs; [] when they close the picker. Files that aren't pictures are skipped. */
export async function pickImages({ max, maxSide = 1080 }: { max: number; maxSide?: number }): Promise<string[]> {
  if (!canPickImages || max <= 0) return [];
  const files = await new Promise<File[]>((resolve) => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = "image/*";
    input.multiple = max > 1;
    input.onchange = () => resolve(Array.from(input.files ?? []));
    input.addEventListener("cancel", () => resolve([]));
    input.click();
  });
  const out: string[] = [];
  for (const f of files.slice(0, max)) {
    try { out.push(await shrink(f, maxSide)); } catch { /* not a picture: skip it */ }
  }
  return out;
}

/** Scale down (never up) so the long side is at most `maxSide`, as a JPEG at 0.78. */
async function shrink(file: File, maxSide: number): Promise<string> {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((ok, bad) => {
      const i = new Image();
      i.onload = () => ok(i);
      i.onerror = () => bad(new Error("not a picture"));
      i.src = url;
    });
    const k = Math.min(1, maxSide / Math.max(img.naturalWidth, img.naturalHeight));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(img.naturalWidth * k);
    canvas.height = Math.round(img.naturalHeight * k);
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("no canvas");
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL("image/jpeg", 0.78);
  } finally {
    URL.revokeObjectURL(url);
  }
}
