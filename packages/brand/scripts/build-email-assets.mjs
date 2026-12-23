// The pictures and the font the emails carry (owner, 23 Dec 2026, 01:32: "the last card should me imail templates, for all
// email templates scenerios"). Gmail blocks SVG, so the logo goes out as a PNG drawn from the brand's own geometry: the pin
// numbers of src/web.tsx (keep them in step, as build-notification-icon.mjs does) and the Sora ExtraBold outlines of
// src/wordmark.ts, coloured from @arena/tokens. Everything at 3× so it stays sharp on phones.
//
//   apps/web/public/emails/logo.png       the lockup, Chalk pin with the Signal dot and the Chalk wordmark, transparent (28 px tall)
//   apps/web/public/emails/app-icon.png   the Night app tile (brand/svg/app-icon.svg), for the footer (32 px)
//   apps/web/public/emails/check.png      the ticket's Booked tick, Chalk at 72 % (16 px)
//   apps/web/public/emails/fonts/         Sora (SIL OFL 1.1), for the mail apps that load web fonts
//
// Run: node packages/brand/scripts/build-email-assets.mjs
import sharp from "sharp";
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { WORDMARK } from "../src/wordmark.ts";
import { palette, themes } from "../../tokens/src/generated.ts";

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, "../../..");
const out = join(root, "apps/web/public/emails");
const SCALE = 3;

// The Live Pin in its 48-unit grid (src/web.tsx).
const HEAD = "M19.5 4H28.5A13.5 13.5 0 0 1 39.39 25.47L24 46.5L8.61 25.47A13.5 13.5 0 0 1 19.5 4Z";
const PITCH_CUT = { x: 12, y: 10.5, w: 24, h: 14, r: 7 };
const CENTRE_BAR = { x: 16.5, y: 15, w: 15, h: 5, r: 2.5 };
const DOT = { cx: 40.5, cy: 5.5, r: 4.25, ring: 6.5 };
const MARK_BOX = { x: 6, y: 1.25, w: 38.75, h: 45.25 };
// The lockup (src/web.tsx LOCKUP): the mark is 1.75 C tall, 0.36 C from the dot to the A; the wordmark 5.4 C wide.
const LOCKUP = { markC: 1.75, gapC: 0.36 };

const chalk = palette.chalk;
const signal = palette.signal;

function lockup(markPx) {
  const C = markPx / LOCKUP.markC;
  const markW = (markPx * MARK_BOX.w) / MARK_BOX.h;
  const gap = LOCKUP.gapC * C;
  const wordW = WORDMARK.widthC * C;
  const w = markW + gap + wordW;
  const k = markPx / MARK_BOX.h;
  return {
    width: Math.ceil(w * SCALE),
    height: markPx * SCALE,
    svg: `<svg xmlns="http://www.w3.org/2000/svg" width="${Math.ceil(w * SCALE)}" height="${markPx * SCALE}" viewBox="0 0 ${w} ${markPx}">
  <defs>
    <mask id="pin" maskUnits="userSpaceOnUse" x="0" y="-2" width="48" height="50">
      <path d="${HEAD}" fill="#fff"/>
      <rect x="${PITCH_CUT.x}" y="${PITCH_CUT.y}" width="${PITCH_CUT.w}" height="${PITCH_CUT.h}" rx="${PITCH_CUT.r}" fill="#000"/>
      <circle cx="${DOT.cx}" cy="${DOT.cy}" r="${DOT.ring}" fill="#000"/>
    </mask>
  </defs>
  <g transform="scale(${k}) translate(${-MARK_BOX.x} ${-MARK_BOX.y})">
    <path d="${HEAD}" fill="${chalk}" mask="url(#pin)"/>
    <rect x="${CENTRE_BAR.x}" y="${CENTRE_BAR.y}" width="${CENTRE_BAR.w}" height="${CENTRE_BAR.h}" rx="${CENTRE_BAR.r}" fill="${chalk}"/>
    <circle cx="${DOT.cx}" cy="${DOT.cy}" r="${DOT.r}" fill="${signal}"/>
  </g>
  <g transform="translate(${markW + gap} ${(markPx - C) / 2}) scale(${C / WORDMARK.cap})">
    <path d="${WORDMARK.d}" fill="${chalk}"/>
  </g>
</svg>`,
  };
}

// The check icon of @arena/icons ("M5 12.5l4.5 4.5L19 7.5", stroke 1.75, round), in the ticket's muted Chalk.
const check = (px) => `<svg xmlns="http://www.w3.org/2000/svg" width="${px}" height="${px}" viewBox="0 0 24 24">
  <path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="${themes.floodlight.text.onPanel}" stroke-opacity="0.72" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/>
</svg>`;

const png = (input, w, h) => sharp(Buffer.from(input), { density: 72 }).resize(w, h).png({ compressionLevel: 9, palette: true, quality: 92, effort: 10 }).toBuffer();

mkdirSync(join(out, "fonts"), { recursive: true });

const logo = lockup(28);
writeFileSync(join(out, "logo.png"), await png(logo.svg, logo.width, logo.height));
writeFileSync(join(out, "app-icon.png"), await png(readFileSync(join(root, "brand/svg/app-icon.svg")), 32 * SCALE, 32 * SCALE));
writeFileSync(join(out, "check.png"), await png(check(16 * SCALE), 16 * SCALE, 16 * SCALE));
copyFileSync(join(root, "apps/web/public/brand-book/fonts/Sora.woff2"), join(out, "fonts/sora.woff2"));
copyFileSync(join(root, "apps/web/public/brand-book/fonts/Sora-OFL.txt"), join(out, "fonts/Sora-OFL.txt"));

console.log(`email assets: logo.png (${logo.width} × ${logo.height}), app-icon.png, check.png and Sora in apps/web/public/emails`);
