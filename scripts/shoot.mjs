// Screenshots of studio pages with Playwright (chromium), for the shots in studio/shots/<phase>/.
// Usage: node scripts/shoot.mjs --base http://localhost:3000 --out studio/shots/phase1 name=/path?x=y@390 name2=/path@1440 [--full]
// Waits for fonts and the network to settle; device scale 2; reduced motion off so the live dot is caught mid-pulse.
import { mkdirSync } from "node:fs";
import { resolve } from "node:path";
import { chromium } from "playwright";

const args = process.argv.slice(2);
const opt = (name, fallback) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? args[i + 1] : fallback;
};
const base = opt("base", "http://localhost:3000");
const out = resolve(opt("out", "studio/shots"));
const full = args.includes("--full");
const shots = args.filter((a) => !a.startsWith("--") && a.includes("=") && a !== opt("base") && a !== opt("out"));
mkdirSync(out, { recursive: true });

// CHROME_PATH lets an already-cached chromium stand in when the matching build has not been downloaded.
const browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {});
try {
  for (const spec of shots) {
    const eq = spec.indexOf("=");
    const name = spec.slice(0, eq);
    const rest = spec.slice(eq + 1);
    const at = rest.lastIndexOf("@");
    const path = at >= 0 ? rest.slice(0, at) : rest;
    const w = at >= 0 ? rest.slice(at + 1) : undefined;
    const width = Number(w ?? 1440);
    const height = width <= 500 ? 844 : 900;
    const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 2 });
    await page.goto(base + path, { waitUntil: "networkidle" });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(400);
    const file = resolve(out, `${name}.png`);
    await page.screenshot({ path: file, fullPage: full });
    console.log(`shot ${file}`);
    await page.close();
  }
} finally {
  await browser.close();
}
