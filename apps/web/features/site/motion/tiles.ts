// The website's photos, with their sizes, so every <img> carries its width and height (no layout shift).
//  · PHOTOS, used first: the brand book's own photography (the owner's "ARENA brand identity", 19 Dec 2026,
//    public/brand-book/assets), resized to WebP in public/website/photos, never cropped in the file or tinted.
//  · TILES: the /tiles stand-ins (Unsplash, public/tiles/PHOTOS.md) at 480 and 960 wide.
// TODO(photos): the owner's real Lagos arenas replace both before launch.
export const PHOTOS = {
  "court-floodlight": { size: [1920, 1280], widths: [640, 1280, 1920] },
  "courts-above": { size: [1920, 1631], widths: [640, 1280, 1920] },
  "hoop-night": { size: [960, 1037], widths: [480, 960] },
  "hoop-shot": { size: [960, 1066], widths: [480, 960] },
  "ball-head": { size: [900, 1261], widths: [480, 900] },
  "phone-wall": { size: [960, 1200], widths: [480, 960] },
  "phone-wall-top": { size: [960, 840], widths: [480, 960] },
} as const;

export const TILES = {
  "night-run": [960, 1440],
  "night-stride": [960, 1440],
  "night-trophy": [960, 640],
  "day-touch": [960, 1440],
  "hoops-night": [960, 640],
  "pitch-lights": [960, 638],
  "pitch-aerial": [960, 594],
  "pitch-player": [960, 640],
  "padel-aerial": [960, 539],
  "turf-calm": [960, 720],
} as const;

export type PhotoName = keyof typeof PHOTOS;
export type TileName = keyof typeof TILES;
export type PictureName = PhotoName | TileName;

const isPhoto = (n: PictureName): n is PhotoName => n in PHOTOS;

export const tileSrc = (tile: TileName, w: 480 | 960 = 960) => `/tiles/${tile}-${w}.webp`;
export const tileSrcSet = (tile: TileName) => `${tileSrc(tile, 480)} 480w, ${tileSrc(tile, 960)} 960w`;

/** Width and height of the largest file, for the <img>'s own size. */
export function pictureSize(n: PictureName): readonly [number, number] {
  return isPhoto(n) ? PHOTOS[n].size : TILES[n];
}
/** One file: the given width, or the middle one. */
export function pictureSrc(n: PictureName, w?: number): string {
  if (!isPhoto(n)) return tileSrc(n, w === 480 ? 480 : 960);
  const ws: readonly number[] = PHOTOS[n].widths;
  const pick = w && ws.includes(w) ? w : ws[Math.floor((ws.length - 1) / 2) + (ws.length > 2 ? 0 : 1)]!;
  return `/website/photos/${n}-${pick}.webp`;
}
export function pictureSrcSet(n: PictureName): string {
  if (!isPhoto(n)) return tileSrcSet(n);
  return PHOTOS[n].widths.map((w) => `/website/photos/${n}-${w}.webp ${w}w`).join(", ");
}
