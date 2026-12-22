// The awards' contact sheet (one row per category, the owner's lines above, a 44 pt strip) and the side-by-side with
// the owner's reference, laid out as HTML with Sora in headless Chrome and saved as PNG. Run after render.mjs:
//   node packages/brand/scripts/medals/contact.mjs [out-folder]      (default studio/shots/awards-2026-12-22)
import { createRequire } from "node:module";
import { mkdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { ROOT, catalog } from "./catalog.mjs";
const require = createRequire(ROOT + "/package.json");
const { chromium } = require("playwright");
const OUT = process.argv[2] ?? ROOT + "/studio/shots/awards-2026-12-22";
mkdirSync(OUT, { recursive: true });
const TMP = join(tmpdir(), "arena-medals-contact");
mkdirSync(TMP, { recursive: true });
const A = ROOT + "/apps/mobile/assets/medals";
const F = ROOT + "/node_modules/@expo-google-fonts/sora";
const url = (p) => "file://" + encodeURI(p);
const all = catalog();
const cat = all.filter((m) => !m.sizes); // the awards rendered at every size
const months = all.filter((m) => m.id.startsWith("month_")); // the month's challenge medals, cell size only
const FAM = [
  ["games", "Games", "Hexagon · Pitch", "Surprise: the centre circle and the zeros are cut right through"],
  ["habits", "Habits", "Capsule · Mint", "Surprise: the line runs past its own frame"],
  ["explore", "Explore", "Live Pin · Chalk", "Surprise: the pin's own dot, always lit"],
  ["squad", "Squad", "Shield · Night", "Surprise: one part stands proud and crosses the ring"],
  ["tournaments", "Tournaments", "Disc · Signal", "Surprise: the final line runs off the face, over the rim"],
  ["accolades", "Accolades", "Rounded square · Stone", "Surprise: the one satin-polished drawing in the set"],
];
const css = `@font-face{font-family:Sora;font-weight:400;src:url(${url(F + "/400Regular/Sora_400Regular.ttf")})}
@font-face{font-family:Sora;font-weight:600;src:url(${url(F + "/600SemiBold/Sora_600SemiBold.ttf")})}
@font-face{font-family:Sora;font-weight:800;src:url(${url(F + "/800ExtraBold/Sora_800ExtraBold.ttf")})}
*{box-sizing:border-box;margin:0}body{background:#0A0B0A;color:#F3F1EA;font-family:Sora;padding:56px 56px 48px;width:1480px}
h1{font-weight:800;font-size:40px;letter-spacing:.01em}.sub{color:#8A918D;font-size:17px;margin-top:8px}
.q{margin-top:28px;display:grid;grid-template-columns:1fr 1fr;gap:10px 40px}.q p{font-size:14px;color:#AEB5AF;line-height:1.5}.q b{color:#F3F1EA;font-weight:600}
.row{margin-top:40px}.lab{display:flex;gap:14px;align-items:baseline}.lab b{font-weight:600;font-size:20px}.lab span{color:#8A918D;font-size:14px}.lab i{font-style:normal;color:#6EEDA6;font-size:14px;margin-left:auto}
.tiles{display:flex;gap:6px;margin-top:12px;align-items:flex-end}.t{width:128px;text-align:center}.t img{width:128px;height:128px;display:block}.t em{font-style:normal;font-size:11px;color:#858F89;display:block;margin-top:2px}
.sep{width:28px}.mo .tiles{gap:6px}.mo .tiles img{width:88px;height:88px}.small{margin-top:44px}.small .tiles img{width:44px;height:44px}.small .tiles{gap:14px;flex-wrap:wrap}`;
const tile = (m, state, size = "hero") => `<div class="t"><img src="${url(`${A}/${m.id}-${size}-${state}@2x.png`)}"><em>${m.id.replace(/_/g, " ")}${state === "locked" ? " · locked" : ""}</em></div>`;
const rows = FAM.map(([f, name, shape, surprise]) => {
  const ms = cat.filter((m) => m.family === f);
  return `<div class="row"><div class="lab"><b>${name}</b><span>${shape} · band steps by tier, the top tier reeded</span><i>${surprise}</i></div>
  <div class="tiles">${ms.map((m) => tile(m, "earned")).join("")}<div class="sep"></div>${ms.map((m) => tile(m, "locked")).join("")}</div></div>`;
}).join("");
const monthRow = `<div class="row mo"><div class="lab"><b>The month's challenge</b><span>the games hexagon with the month cut in · chalk band · one letter size for all twelve · at the 72 pt card size</span></div>
  <div class="tiles">${months.map((m) => `<img src="${url(`${A}/${m.id}-cell-earned@2x.png`)}">`).join("")}</div>
  <div class="tiles">${months.map((m) => `<img src="${url(`${A}/${m.id}-cell-locked@2x.png`)}">`).join("")}</div></div>`;
const small = `<div class="small"><div class="lab"><b>At 44 pt</b><span>every award as the MedalStack shows it, earned then locked</span></div>
  <div class="tiles">${cat.map((m) => `<img src="${url(`${A}/${m.id}-stack-earned@3x.png`)}">`).join("")}</div>
  <div class="tiles">${cat.map((m) => `<img src="${url(`${A}/${m.id}-stack-locked@3x.png`)}">`).join("")}</div></div>`;
const quotes = [
  ["14:35", "just like apple awards categrory reference, each award category should have different shape and different design"],
  ["14:47", "only the icon in the middle, the container and the color and outline... strip of anything else. simplicity is the ultimate sophictication"],
  ["14:53", "dont make it look too much like apple awards, in terms of the fihisning"],
  ["14:58", "all the badges should be in our brand colors, each categroy per shape and brand color"],
  ["15:25", "when i say depth i dont mean shadows.. i mean the details in each award"],
  ["15:35", "award: visual rules... focal point, supporting element, element of surprise, balance heierchy etc, and finishing touches · the surprise doest always have to come from the brand itself"],
];
const html = `<!doctype html><meta charset="utf-8"><style>${css}</style><h1>ARENA AWARDS</h1>
<div class="sub">22 Dec 2026 · ${cat.length} awards and ${months.length} month medals, each earned and locked · solid 3D, a floodlit matte cast · the owner's lines that shaped them</div>
<div class="q">${quotes.map(([t, q]) => `<p><b>${t}</b> “${q}”</p>`).join("")}</div>${rows}${monthRow}${small}`;
const browser = await chromium.launch({ channel: "chrome" });
const page = await browser.newPage({ deviceScaleFactor: 2, viewport: { width: 1480, height: 1000 } });
writeFileSync(TMP + "/contact.html", html);
await page.goto(url(TMP + "/contact.html"));
await page.evaluate(() => document.fonts.ready);
await page.waitForTimeout(300);
await page.screenshot({ path: OUT + "/awards-contact-sheet.png", fullPage: true });
// beside the reference: the owner's Apple screenshot, then ours, so the difference in finishing is plain
const ref = ROOT + "/references/badges-2026-12-22/01-awards-shelf.png";
const pick = ["first_game", "streak_4", "three_sports", "team_player", "finalist", "mvp"].map((id) => cat.find((m) => m.id === id));
const html2 = `<!doctype html><meta charset="utf-8"><style>${css} .cmp{display:flex;gap:56px;margin-top:28px;align-items:flex-start}.cmp img.ref{width:430px;border-radius:24px}.grid{display:grid;grid-template-columns:repeat(3,240px);gap:12px}.grid img{width:240px;height:240px}</style>
<h1>REFERENCE AND OURS</h1><div class="sub">Left: the owner's Apple Fitness reference (shapes per category). Right: ARENA's, a matte cast in brand colours, no chrome, no gloss.</div>
<div class="cmp"><img class="ref" src="${url(ref)}"><div class="grid">${pick.map((m) => `<img src="${url(`${A}/${m.id}-hero-earned@2x.png`)}">`).join("")}</div></div>`;
writeFileSync(TMP + "/ref.html", html2);
await page.goto(url(TMP + "/ref.html"));
await page.evaluate(() => document.fonts.ready);
await page.waitForTimeout(300);
await page.screenshot({ path: OUT + "/awards-beside-reference.png", fullPage: true });
await browser.close();
console.log("ok");
