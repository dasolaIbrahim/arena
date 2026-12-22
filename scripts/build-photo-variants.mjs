// Writes the small photo sizes (perf pass, 22 Dec 2026): every /tiles/<name>.jpg (1600 px, up to 770 KB) gets a 480 px and a
// 960 px WebP next to it, <name>-480.webp and <name>-960.webp. The phone picks one with photoUri(url, px)
// (packages/ui-native/src/arena.tsx) and the web with srcset (packages/ui-web/src/photo.ts); the thumbhash still shows first.
// Both public folders get them (the dev servers read them, the export copies them). Skips files that are already up to date.
// Usage: node scripts/build-photo-variants.mjs
import { existsSync, readdirSync, statSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
export const SIZES = [480, 960];
let made = 0;
for (const dir of ["apps/web/public/tiles", "apps/mobile/public/tiles"].map((d) => join(root, d))) {
  if (!existsSync(dir)) continue;
  for (const f of readdirSync(dir).filter((n) => /^[\w-]+\.jpg$/.test(n))) {
    const src = join(dir, f);
    for (const w of SIZES) {
      const dest = join(dir, `${f.slice(0, -4)}-${w}.webp`);
      if (existsSync(dest) && statSync(dest).mtimeMs >= statSync(src).mtimeMs) continue;
      await sharp(src).resize({ width: w, withoutEnlargement: true }).webp({ quality: 76 }).toFile(dest);
      made += 1;
    }
  }
}
console.log(`  photo variants: ${made} written`);
