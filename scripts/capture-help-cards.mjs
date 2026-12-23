// Captures the pictures on the help-centre cards from our own running prototype: the Expo app for the phone guides and
// the Next owner web for the web guides (never stock photos). Each screen sits on a solid tone ground, as a phone or a
// browser window that is cut off by the picture's edge (the product-shot framing of coorda.framer.website's cards),
// and is saved as a small JPEG at a fixed size. No gradient, shadow, glow or blur; no words on the picture.
//
// What each card shows is in apps/web/features/website/help/cards.ts. Run it again after the screens change:
//   node scripts/capture-help-cards.mjs                       every picture
//   node scripts/capture-help-cards.mjs --only players/book-a-slot,group/owners
//   node scripts/capture-help-cards.mjs --sheet studio/shots/website-help-cards/sheet.jpg   also one contact sheet
//   --phone http://localhost:8081  --web http://localhost:3000  (the Expo app and the Next app, both already running)
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";
import { CARDS, GROUP_CARDS, PICTURE, pictureName } from "../apps/web/features/website/help/cards.ts";
import { palette } from "../packages/tokens/src/generated.ts";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
const opt = (name, fallback) => { const i = args.indexOf(`--${name}`); return i >= 0 ? args[i + 1] : fallback; };
const phoneBase = opt("phone", "http://localhost:8081");
const webBase = opt("web", "http://localhost:3000");
const only = opt("only", "")?.split(",").filter(Boolean) ?? [];
const sheet = opt("sheet", "");
const outDir = resolve(root, "apps/web/public", PICTURE.dir);
mkdirSync(outDir, { recursive: true });

// The ground is one tone from the palette, Night, behind every picture.
const GROUND = palette.night;
const FRAME = palette.black;

const everything = [
  ...Object.entries(GROUP_CARDS).map(([g, spec]) => ({ key: `group/${g}`, group: g, spec })),
  ...Object.entries(CARDS).map(([k, spec]) => ({ key: k, group: k.split("/")[0], spec })),
].filter((x) => !only.length || only.includes(x.key));

const SAVED = { session: { token: "demo", user: { id: "u1", name: "Tobi Adeyemi" } }, seenWalkthrough: true, mode: "player", location: "granted", area: "Yaba" };
const stateFor = (state) => state === "first-visit" ? null : state === "merchant" ? { ...SAVED, mode: "merchant", merchantArenaId: "arena_01" } : SAVED;

const browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {});

/** One screen as a PNG (base64). */
async function grab({ device, route, state }) {
  const phone = device === "phone";
  const ctx = await browser.newContext({
    viewport: phone ? { width: 390, height: 844 } : { width: 1280, height: 800 },
    deviceScaleFactor: 2,
    reducedMotion: "reduce",
  });
  const saved = stateFor(state ?? "player");
  await ctx.addInitScript((s) => { try { if (s) localStorage.setItem("arena.app.v1", JSON.stringify(s)); else localStorage.removeItem("arena.app.v1"); } catch {} }, saved);
  const page = await ctx.newPage();
  const url = phone ? `${phoneBase}${route}` : `${webBase}${route}`;
  await page.goto(url, { waitUntil: "load", timeout: 120000 });
  await page.waitForLoadState("networkidle", { timeout: 30000 }).catch(() => {});
  await page.waitForFunction(() => !document.getElementById("arena-splash") || getComputedStyle(document.getElementById("arena-splash")).display === "none" || document.getElementById("arena-splash").hidden, null, { timeout: 20000 }).catch(() => {});
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(1600);
  // Dev-only badges (Next's "N", Expo's overlays) are not part of the product.
  await page.evaluate(() => document.querySelectorAll("nextjs-portal, #expo-dev-overlay, [data-expo-dev-overlay]").forEach((e) => e.remove()));
  const text = await page.evaluate(() => document.body.innerText.slice(0, 400));
  const broken = /unmatched route|this screen doesn.t exist|404|could not be found|application error/i.test(text);
  const png = await page.screenshot({ type: "png" });
  await ctx.close();
  return { b64: png.toString("base64"), broken, text: text.replace(/\s+/g, " ").slice(0, 80) };
}

/** The picture: the screen on its ground, cut off by the bottom edge (phone) or the right and bottom edges (window). */
function compose({ b64, device, ground, shift = 0 }) {
  const { w, h } = PICTURE;
  const phone = device === "phone";
  const shot = `data:image/png;base64,${b64}`;
  const body = phone
    ? (() => { const sw = 348, k = sw / 390; return `<div class="dev" style="left:${(w - (sw + 12)) / 2}px;top:32px;width:${sw + 12}px;border-radius:40px"><div class="scr" style="width:${sw}px;height:${Math.round(844 * k)}px;border-radius:34px"><img src="${shot}" style="width:${sw}px;margin-top:${-Math.round(shift * k)}px"></div></div>`; })()
    : (() => { const sw = 976, k = sw / 1280; return `<div class="dev" style="left:56px;top:52px;width:${sw + 12}px;border-radius:20px"><div class="scr" style="width:${sw}px;height:${Math.round(800 * k)}px;border-radius:14px"><img src="${shot}" style="width:${sw}px"></div></div>`; })();
  return `<!doctype html><meta charset="utf-8"><style>*{margin:0;box-sizing:border-box}html,body{width:${w}px;height:${h}px;overflow:hidden;background:${ground}}.dev{position:absolute;padding:6px;background:${FRAME}}.scr{overflow:hidden;background:${FRAME}}img{display:block}</style>${body}`;
}

const made = [];
const report = [];
const frame = await browser.newContext({ viewport: { width: PICTURE.w, height: PICTURE.h }, deviceScaleFactor: 1 });
for (const { key, group, spec } of everything) {
  const { shot } = spec;
  try {
    const g = await grab(shot);
    const page = await frame.newPage();
    await page.setContent(compose({ b64: g.b64, device: shot.device, ground: GROUND, shift: shot.shift }), { waitUntil: "load" });
    const jpg = await page.screenshot({ type: "jpeg", quality: 70 });
    await page.close();
    const file = resolve(outDir, pictureName(key));
    writeFileSync(file, jpg);
    made.push({ key, file, bytes: jpg.length });
    report.push(`${g.broken ? "CHECK " : "ok    "} ${key.padEnd(34)} ${String(Math.round(jpg.length / 1024)).padStart(3)} KB  ${shot.device} ${shot.route}${g.broken ? `   <- looks like an error page: "${g.text}"` : ""}`);
  } catch (e) {
    report.push(`FAIL  ${key.padEnd(34)} ${shot.route}  ${String(e.message).split("\n")[0]}`);
  }
}
console.log(report.join("\n"));
console.log(`\n${made.length} of ${everything.length} pictures in ${outDir}, ${Math.round(made.reduce((a, m) => a + m.bytes, 0) / 1024)} KB`);

// One contact sheet of every picture, to check them all in one look.
if (sheet && made.length) {
  const cols = 4, cw = 300, ch = Math.round((cw * PICTURE.h) / PICTURE.w), gap = 8;
  const rows = Math.ceil(made.length / cols);
  const imgs = made.map((m, i) => `<img src="data:image/jpeg;base64,${readFileSync(m.file).toString("base64")}" style="position:absolute;left:${(i % cols) * (cw + gap)}px;top:${Math.floor(i / cols) * (ch + gap)}px;width:${cw}px;height:${ch}px">`).join("");
  const sw = cols * (cw + gap) - gap, sh = rows * (ch + gap) - gap;
  const sp = await (await browser.newContext({ viewport: { width: sw, height: sh } })).newPage();
  await sp.setContent(`<!doctype html><body style="margin:0;background:${palette.black}">${imgs}`, { waitUntil: "load" });
  mkdirSync(dirname(resolve(root, sheet)), { recursive: true });
  writeFileSync(resolve(root, sheet), await sp.screenshot({ type: "jpeg", quality: 60 }));
  console.log(`contact sheet: ${sheet}`);
}
await browser.close();
