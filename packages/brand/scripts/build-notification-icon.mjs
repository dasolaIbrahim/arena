// Writes Android's notification small icon: the Live Pin as a white silhouette on transparent, the one-colour mark the
// brand book puts in the Android status bar (docs/15 §6). Android reads only the alpha channel and tints the shape
// itself (white in the status bar; cut out of the Signal circle in the shade). Same numbers as src/web.tsx (HEAD_PATH,
// PITCH_CUT, CENTRE_BAR, DOT); keep them in step. Research and sizes: docs/research/notifications.md.
// Run: node packages/brand/scripts/build-notification-icon.mjs
import sharp from "sharp";
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const out = resolve(here, "../../../apps/mobile/assets/notification");

const HEAD = "M19.5 4H28.5A13.5 13.5 0 0 1 39.39 25.47L24 46.5L8.61 25.47A13.5 13.5 0 0 1 19.5 4Z";
const PITCH_CUT = { x: 12, y: 10.5, w: 24, h: 14, r: 7 };
const CENTRE_BAR = { x: 16.5, y: 15, w: 15, h: 5, r: 2.5 };
const DOT = { cx: 40.5, cy: 5.5, r: 4.25, ring: 6.5 };
const TOP = DOT.cy - DOT.r; // 1.25, the dot's top
const TIP = 46.5;
const AXIS = 24; // the head's centre line; the dot reaches 20.75 units right of it, the head 18 left

// Android's 24 dp icon keeps its shape inside the middle 22 dp (archived iconography guide, in the research doc).
const CANVAS = 24;
const SAFE = 22;
const s = SAFE / (TIP - TOP);
const tx = CANVAS / 2 - AXIS * s;
const ty = (CANVAS - SAFE) / 2 - TOP * s;

const svg = (px) => `<svg xmlns="http://www.w3.org/2000/svg" width="${px}" height="${px}" viewBox="0 0 ${CANVAS} ${CANVAS}">
  <defs>
    <mask id="pin" maskUnits="userSpaceOnUse" x="0" y="-2" width="48" height="50">
      <path d="${HEAD}" fill="#fff"/>
      <rect x="${PITCH_CUT.x}" y="${PITCH_CUT.y}" width="${PITCH_CUT.w}" height="${PITCH_CUT.h}" rx="${PITCH_CUT.r}" fill="#000"/>
      <circle cx="${DOT.cx}" cy="${DOT.cy}" r="${DOT.ring}" fill="#000"/>
    </mask>
  </defs>
  <g transform="translate(${tx.toFixed(4)} ${ty.toFixed(4)}) scale(${s.toFixed(6)})" fill="#fff">
    <path d="${HEAD}" mask="url(#pin)"/>
    <rect x="${CENTRE_BAR.x}" y="${CENTRE_BAR.y}" width="${CENTRE_BAR.w}" height="${CENTRE_BAR.h}" rx="${CENTRE_BAR.r}"/>
    <circle cx="${DOT.cx}" cy="${DOT.cy}" r="${DOT.r}"/>
  </g>
</svg>
`;

// mdpi 1×, hdpi 1.5×, xhdpi 2×, xxhdpi 3×, xxxhdpi 4× of 24 dp.
const DENSITIES = { mdpi: 24, hdpi: 36, xhdpi: 48, xxhdpi: 72, xxxhdpi: 96 };

mkdirSync(out, { recursive: true });
writeFileSync(join(out, "icon.svg"), svg(CANVAS));
const png = (px) => sharp(Buffer.from(svg(px))).png({ compressionLevel: 9 }).toBuffer();
// Expo's config plugin takes one 96 × 96 file and writes the five densities itself.
writeFileSync(join(out, "icon.png"), await png(96));
for (const [d, px] of Object.entries(DENSITIES)) {
  const dir = join(out, "android", `drawable-${d}`);
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, "ic_stat_arena.png"), await png(px));
}
console.log(`notification icon: icon.svg, icon.png (96) and ${Object.keys(DENSITIES).length} densities in apps/mobile/assets/notification`);
