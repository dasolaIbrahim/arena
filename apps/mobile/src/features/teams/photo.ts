// The photo picker for a team's avatar. expo-image-picker is not a dependency yet, so: on the web a real file input,
// cropped to a square 256 and kept as a small JPEG in the page; on the phone a mock that hands out the next of the app's
// own pictures. TODO(api): upload what is chosen with POST /teams/:id/avatar (multipart) and use the url it returns;
// on a device, swap this for expo-image-picker's launchImageLibraryAsync({ allowsEditing: true, aspect: [1, 1] }).
import { Platform } from "react-native";
import { TEAM_PHOTOS } from "@arena/mocks";

const SIDE = 256;
let next = 0;

/** The photo chosen, or undefined when the player closes the picker. Throws when the file can't be read as a picture. */
export async function pickTeamPhoto(): Promise<string | undefined> {
  if (Platform.OS !== "web" || typeof document === "undefined") {
    await new Promise((r) => setTimeout(r, 250));
    return TEAM_PHOTOS[next++ % TEAM_PHOTOS.length];
  }
  const file = await new Promise<File | undefined>((resolve) => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = "image/*";
    input.onchange = () => resolve(input.files?.[0]);
    input.addEventListener("cancel", () => resolve(undefined));
    input.click();
  });
  return file ? squareCrop(file) : undefined;
}

/** Centre-crop to a square and shrink to 256 so it stays small in storage. */
async function squareCrop(file: File): Promise<string> {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((ok, bad) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => bad(new Error("not a picture")); i.src = url; });
    const side = Math.min(img.naturalWidth, img.naturalHeight);
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = SIDE;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("no canvas");
    ctx.drawImage(img, (img.naturalWidth - side) / 2, (img.naturalHeight - side) / 2, side, side, 0, 0, SIDE, SIDE);
    return canvas.toDataURL("image/jpeg", 0.85);
  } finally {
    URL.revokeObjectURL(url);
  }
}
