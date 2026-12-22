// Share images (owner, 22 Dec 2026, about 14:36: "whenever user, merchants etc share anything from arena to anywhere
// else, whatever is sent should show in the way its been designed (ie the card visuals, etc)"). For every demo item of
// every kind, two pictures drawn by the phone app's own components: the link preview and the story.
//
//   out/s/<kind>/<id>/og.png      1200 × 630   (og:image, twitter:image)
//   out/s/<kind>/<id>/story.png   1080 × 1920  (the picture the share sheet sends, Save image)
//   out/s/<kind>/og.png, story.png              the kind's own card, for things made after the build
//
// How: serve the static export (apps/web/out, with the phone app at /phone), open the bare capture page
// /phone/share-card in Chromium on a 2× screen at the card's canvas size (600 × 315, 540 × 960), switch cards through
// window.__arenaShare, wait for <body data-share-ready> and the photos, and screenshot. PNGs are palette-quantised
// with sharp when that makes them smaller (WhatsApp drops previews over about 300 KB).
//
// node scripts/build-share-images.mjs [--out apps/web/out] [--base http://localhost:8081 --app /share-card] [--only kind[/id][,kind[/id]…]] [--workers 3]
import { createServer } from "node:http";
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { dirname, extname, join, normalize, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
const opt = (name, fallback) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 && args[i + 1] !== undefined ? args[i + 1] : fallback;
};
const out = resolve(root, opt("out", "apps/web/out"));
const only = opt("only", "");
const workers = Number(opt("workers", "3"));
const CANVAS = { og: { width: 600, height: 315 }, story: { width: 540, height: 960 } };
const t0 = Date.now();

// ── A small static server over the export: the phone app's routes fall back to its shell, as on Netlify. ──────────
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".json": "application/json", ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".webp": "image/webp", ".svg": "image/svg+xml", ".ico": "image/x-icon", ".ttf": "font/ttf", ".otf": "font/otf", ".woff": "font/woff", ".woff2": "font/woff2", ".mp4": "video/mp4", ".txt": "text/plain", ".map": "application/json" };
function serve(dir) {
  const file = (p) => {
    const full = normalize(join(dir, decodeURIComponent(p)));
    if (!full.startsWith(dir + sep) && full !== dir) return null;
    if (existsSync(full) && statSync(full).isFile()) return full;
    if (existsSync(join(full, "index.html"))) return join(full, "index.html");
    if (existsSync(full + ".html")) return full + ".html";
    return null;
  };
  const server = createServer((req, res) => {
    const path = new URL(req.url ?? "/", "http://x").pathname;
    const hit = file(path) ?? (path.startsWith("/phone/") ? join(dir, "phone", "index.html") : null);
    if (!hit) { res.writeHead(404, { "content-type": "text/plain" }); res.end("not found"); return; }
    res.writeHead(200, { "content-type": TYPES[extname(hit).toLowerCase()] ?? "application/octet-stream" });
    res.end(readFileSync(hit));
  });
  return new Promise((ok) => server.listen(0, "127.0.0.1", () => ok(server)));
}

let server = null;
let base = opt("base", "");
const appPath = opt("app", "/phone/share-card");
if (!base) {
  if (!existsSync(join(out, "phone", "index.html"))) throw new Error(`No phone app in ${out}/phone: run the Expo export first (scripts/build-design-site.mjs does).`);
  server = await serve(out);
  base = `http://127.0.0.1:${server.address().port}`;
}

// sharp is optional (it comes with Next); without it the PNGs are kept as Chromium wrote them.
let sharp = null;
try { sharp = (await import("sharp")).default; } catch { sharp = null; }
async function squeeze(buf) {
  if (!sharp) return buf;
  try {
    const small = await sharp(buf).png({ palette: true, quality: 92, effort: 8, dither: 0.6, compressionLevel: 9 }).toBuffer();
    return small.length < buf.length * 0.9 ? small : buf;
  } catch {
    return buf;
  }
}

const browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {});
let shots = 0;
let bytes = 0;
const failed = [];
try {
  for (const size of ["og", "story"]) {
    const { width, height } = CANVAS[size];
    const open = async () => {
      const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 2, reducedMotion: "reduce" });
      await page.goto(`${base}${appPath}?kind=arena&size=${size}`, { waitUntil: "load" });
      await page.waitForFunction(() => !!window.__arenaShare && !document.getElementById("arena-splash"), null, { timeout: 60_000 });
      await page.evaluate(() => document.fonts.ready);
      return page;
    };
    const first = await open();
    const list = await first.evaluate(() => window.__arenaShare.list());
    const kinds = [...new Set(list.map((i) => i.kind))];
    const jobs = [...list, ...kinds.map((kind) => ({ kind, id: "" }))].filter((j) => !only || only.split(",").some((o) => o === j.kind || o === `${j.kind}/${j.id}`));
    const pages = [first, ...(await Promise.all(Array.from({ length: Math.max(0, Math.min(workers, jobs.length) - 1) }, open)))];
    let next = 0;
    await Promise.all(pages.map(async (page) => {
      while (next < jobs.length) {
        const job = jobs[next++];
        const key = `${job.kind}/${job.id}/${size}`;
        try {
          await page.evaluate(({ kind, id, size: s }) => window.__arenaShare.show(kind, id, s), { ...job, size });
          await page.waitForFunction((k) => { const v = document.body.getAttribute("data-share-ready"); return v === k || v === `missing:${k}`; }, key, { timeout: 20_000 });
          if ((await page.evaluate(() => document.body.getAttribute("data-share-ready"))).startsWith("missing:")) throw new Error("no such item");
          await page.waitForFunction(() => [...document.images].every((i) => i.complete), null, { timeout: 20_000 }).catch(() => {});
          await page.waitForTimeout(450); // the photos' 250 ms fade and the fitted layout settle
          const png = await squeeze(await page.screenshot({ clip: { x: 0, y: 0, width, height }, type: "png" }));
          const file = job.id ? join(out, "s", job.kind, job.id, `${size}.png`) : join(out, "s", job.kind, `${size}.png`);
          mkdirSync(dirname(file), { recursive: true });
          writeFileSync(file, png);
          shots += 1;
          bytes += png.length;
        } catch (e) {
          failed.push(`${key}: ${e.message.split("\n")[0]}`);
        }
      }
    }));
    await Promise.all(pages.map((p) => p.close()));
  }
} finally {
  await browser.close();
  server?.close();
}

const secs = ((Date.now() - t0) / 1000).toFixed(1);
console.log(`Share images: ${shots} in ${secs} s, ${(bytes / 1024 / 1024).toFixed(1)} MB${sharp ? " (palette PNG where smaller)" : ""}`);
if (failed.length) {
  console.error(`Share images failed (${failed.length}):\n  ${failed.join("\n  ")}`);
  process.exitCode = 1;
}
