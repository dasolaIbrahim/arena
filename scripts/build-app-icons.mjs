// Builds the app icon, splash mark and favicons from the Live Pin geometry (brand book ed. 2, pp 9, 33-35).
// Ground Night, Chalk pin at 59.5% of the icon's height (dot top to tip), Signal dot at every size.
// Placeholder until 07_Final_Assets/app-icon arrives: "the files win".
// Run: node scripts/build-app-icons.mjs
import sharp from "sharp";
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const C = { black: "#0A0B0A", night: "#0F3B2B", chalk: "#F3F1EA", signal: "#22E27A", white: "#FFFFFF" };
const HEAD = "M19.5 4H28.5A13.5 13.5 0 0 1 39.39 25.47L24 46.5L8.61 25.47A13.5 13.5 0 0 1 19.5 4Z";
// The pin's visible box on its 48 grid: x 4.5 to 44.75 (dot edge), y 1.25 (dot top) to 46.5 (tip).
const BOX = { x: 4.5, y: 1.25, w: 40.25, h: 45.25 };

let n = 0;
function pin({ fill = C.chalk, dot = C.signal, scale, cx, cy }) {
  const id = `m${n++}`;
  const tx = cx - (BOX.x + BOX.w / 2) * scale;
  const ty = cy - (BOX.y + BOX.h / 2) * scale;
  return `<g transform="translate(${tx} ${ty}) scale(${scale})">
    <mask id="${id}" maskUnits="userSpaceOnUse" x="0" y="-2" width="48" height="50">
      <path d="${HEAD}" fill="#fff"/><rect x="12" y="10.5" width="24" height="14" rx="7" fill="#000"/><circle cx="40.5" cy="5.5" r="6.5" fill="#000"/>
    </mask>
    <path d="${HEAD}" fill="${fill}" mask="url(#${id})"/>
    <rect x="16.5" y="15" width="15" height="5" rx="2.5" fill="${fill}"/>
    <circle cx="40.5" cy="5.5" r="4.25" fill="${dot}"/>
  </g>`;
}
const svg = (size, body, bg) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">${bg ? `<rect width="${size}" height="${size}" fill="${bg}"/>` : ""}${body}</svg>`;

/** A full-bleed icon tile: the pin's box is 59.5% of the height, centred. */
const tile = (size, bg, fill = C.chalk, dot = C.signal) => svg(size, pin({ fill, dot, scale: (size * 0.595) / BOX.h, cx: size / 2, cy: size / 2 }), bg);
/** Android adaptive layers: the pin sits inside the 66/108 safe circle so every launcher shape keeps it whole. */
const adaptive = (size, fill, dot) => {
  const safe = (size * 66) / 108;
  const diag = Math.hypot(BOX.w, BOX.h);
  return svg(size, pin({ fill, dot, scale: (safe * 0.94) / diag, cx: size / 2, cy: size / 2 }));
};

const root = fileURLToPath(new URL("..", import.meta.url));
const mobile = join(root, "apps/mobile/assets/images");
const web = join(root, "apps/web/app");
mkdirSync(mobile, { recursive: true });

const jobs = [
  [join(mobile, "icon.png"), tile(1024, C.night)],
  [join(mobile, "icon-dark.png"), tile(1024, C.black)],
  [join(mobile, "icon-tinted.png"), tile(1024, C.black, C.white, C.white)],
  [join(mobile, "android-icon-background.png"), svg(512, "", C.night)],
  [join(mobile, "android-icon-foreground.png"), adaptive(512, C.chalk, C.signal)],
  [join(mobile, "android-icon-monochrome.png"), adaptive(432, C.white, C.white)],
  // Splash: the mark alone on Black (the splash background), Chalk pin, Signal dot.
  [join(mobile, "splash-icon.png"), svg(512, pin({ scale: 480 / BOX.h, cx: 256, cy: 256 }))],
  [join(mobile, "favicon.png"), tile(48, C.night)],
  [join(web, "icon.png"), tile(512, C.night)],
  [join(web, "apple-icon.png"), tile(180, C.night)],
];

for (const [file, s] of jobs) {
  await sharp(Buffer.from(s)).png().toFile(file);
  console.log("wrote", file.replace(root, ""));
}
