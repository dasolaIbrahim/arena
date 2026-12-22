// Renders every ARENA award, earned and locked, at the sizes the screens use, as transparent PNGs (@2x and @3x).
//   pnpm --filter @arena/brand medals                      everything: apps/mobile/assets/medals + medal-art.ts
//   node packages/brand/scripts/medals/render.mjs --only games_10,mvp --sizes hero --out /tmp/x --raw   (a quick look)
// Headless Chrome (Playwright, channel "chrome", ANGLE on Metal, as the Reddington stills are made) runs engine.js in a
// page; each award is rendered at twice its @3x size, then sharp downsamples it (Lanczos) and quantises it (libimagequant).
import http from "node:http";
import { mkdirSync, readFileSync, writeFileSync, readdirSync, statSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, extname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { ROOT, catalog, colours, paint, reeded } from "./catalog.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const require = createRequire(join(ROOT, "package.json"));
const { chromium } = require("playwright");
const sharp = require("sharp");

const FONT = join(ROOT, "node_modules/@expo-google-fonts/sora/800ExtraBold/Sora_800ExtraBold.ttf");
const ASSETS = join(ROOT, "apps/mobile/assets/medals");
const ART_TS = join(ROOT, "apps/mobile/src/features/game/medal-art.ts");

/** Where each size shows: the cabinet's cells (88 pt), stacks (44 to 56 pt), the sheet and the unlock (up to 176 pt).
 *  The drawing's stroke is in its own grid (the brand's 1.75 at the hero, a touch bolder smaller, so it holds); the reeded
 *  edge's pitch is in medal units (2 tall), coarser smaller so it never shimmers. */
export const SIZES = {
  hero: { pt: 176, N: 1024, stroke: 1.75, reed: 0.03 },
  cell: { pt: 88, N: 768, stroke: 1.95, reed: 0.042 },
  stack: { pt: 56, N: 640, stroke: 2.25, reed: 0.06 },
};

const args = process.argv.slice(2);
const opt = (name, dflt) => { const i = args.indexOf(`--${name}`); return i < 0 ? dflt : args[i + 1]; };
const flag = (name) => args.includes(`--${name}`);
const only = opt("only", "")?.split(",").filter(Boolean);
const sizes = opt("sizes", "hero,cell,stack").split(",");
const states = opt("states", "earned,locked").split(",");
const out = opt("out", ASSETS);
const raw = flag("raw");
const px = Number(opt("px", 0)); // a single look: render at twice this, save one PNG this wide on --bg
const bg = opt("bg", "");
const tier = opt("tier", ""); // show another tier's band (a look only)
const test = out !== ASSETS;

const MIME = { ".html": "text/html", ".js": "text/javascript", ".ttf": "font/ttf" };
const look = opt("look", ""); // JSON for medalLook({ view, light }) while tuning
const server = http.createServer((req, res) => {
  const url = decodeURIComponent(req.url.split("?")[0]);
  const file = url === "/font.ttf" ? FONT : join(HERE, url === "/" ? "page.html" : url.slice(1));
  if (!file.startsWith(HERE) && file !== FONT) { res.writeHead(403); return res.end(); }
  try { const body = readFileSync(file); res.writeHead(200, { "content-type": MIME[extname(file)] ?? "application/octet-stream" }); res.end(body); }
  catch { res.writeHead(404); res.end(); }
});
await new Promise((ok) => server.listen(0, "127.0.0.1", ok));

const browser = await chromium.launch({ channel: "chrome", args: ["--use-angle=metal", "--enable-unsafe-swiftshader"] });
const page = await browser.newPage();
page.on("console", (m) => { if (m.type() === "error") console.error("page:", m.text()); });
page.on("pageerror", (e) => console.error("page error:", e.message));
await page.goto(`http://127.0.0.1:${server.address().port}/`);
await page.evaluate(() => window.medalInit("/font.ttf"));
if (look) await page.evaluate((o) => window.medalLook(o), JSON.parse(look));

const medals = catalog().filter((m) => !only?.length || only.includes(m.id)).map((m) => (tier ? { ...m, tier } : m));
const palette = colours();
mkdirSync(out, { recursive: true });
const t0 = Date.now();
let n = 0;
for (const m of medals) {
  for (const size of sizes.filter((sz) => !m.sizes || m.sizes.includes(sz))) {
    const z = SIZES[size], S = px ? px * 2 : z.pt * 3 * 2;
    for (const state of states) {
      const spec = { family: m.family, parts: m.parts, number: m.number, numberFit: m.numberFit, cut: m.cut, earned: state === "earned", N: z.N, S, stroke: z.stroke, reed: reeded(m) ? z.reed : 0, colours: paint(m, palette) };
      const r = await page.evaluate((s) => window.renderMedal(s), spec);
      const png = Buffer.from(r.png.split(",")[1], "base64");
      const base = `${m.id}-${size}-${state}${tier ? `-${tier}` : ""}`;
      if (raw) writeFileSync(join(out, `${base}-raw.png`), png);
      if (px) {
        let img = sharp(png).resize(px, px, { kernel: "lanczos3" });
        if (bg) img = img.flatten({ background: bg });
        writeFileSync(join(out, `${base}-${px}.png`), await img.png().toBuffer());
        n++; process.stdout.write(`${base} ${r.ms} ms\n`); continue;
      }
      for (const [scale, px] of [[3, z.pt * 3], [2, z.pt * 2]]) {
        let img = sharp(png).resize(px, px, { kernel: "lanczos3" });
        img = img.png({ palette: true, quality: 92, effort: 10, dither: 0.9, compressionLevel: 9 });
        writeFileSync(join(out, `${base}@${scale}x.png`), await img.toBuffer());
      }
      n++;
      process.stdout.write(`${base} ${r.ms} ms (field ${r.build} ms)\n`);
    }
  }
}
await browser.close();
server.close();
console.log(`${n} renders in ${((Date.now() - t0) / 1000).toFixed(1)} s → ${relative(ROOT, out)}`);

// ── medal-art.ts: a static require for every file, so Metro bundles them and picks @2x or @3x. ───────────────────────
if (!test && !only?.length && sizes.length === 3 && states.length === 2) {
  const rel = relative(dirname(ART_TS), ASSETS).split("\\").join("/");
  const rows = catalog().map((m) => {
    const req = (size, state) => `require("${rel}/${m.id}-${size}-${state}.png")`;
    const sz = Object.keys(SIZES).filter((size) => !m.sizes || m.sizes.includes(size)).map((size) => `    ${size}: { earned: ${req(size, "earned")}, locked: ${req(size, "locked")} },`).join("\n");
    return `  ${m.id}: {\n${sz}\n  },`;
  });
  const src = readFileSync(ART_TS, "utf8"), head = "const ART: Partial<Record<MedalArtId, Sizes>> = {";
  const start = src.indexOf(head), lineEnd = src.indexOf("\n", start);
  if (start < 0) throw new Error("medals: medal-art.ts has no ART table");
  const end = src.slice(start, lineEnd).endsWith("{};") ? lineEnd + 1 : src.indexOf("\n};\n", start) + 4;
  const next = (src.slice(0, start) + `${head}\n${rows.join("\n")}\n};\n` + src.slice(end)).replace(/\/\*\* Filled as the renders land\. \*\/\n/, "");
  writeFileSync(ART_TS, next);
  let bytes = 0, cell3 = 0, files = 0;
  for (const f of readdirSync(ASSETS)) { const b = statSync(join(ASSETS, f)).size; bytes += b; files++; if (f.includes("-cell-") && f.endsWith("@3x.png")) cell3 = Math.max(cell3, b); }
  console.log(`medal-art.ts: ${catalog().length} awards · ${files} files, ${(bytes / 1024).toFixed(0)} KB in all, largest @3x cell ${(cell3 / 1024).toFixed(1)} KB`);
}
