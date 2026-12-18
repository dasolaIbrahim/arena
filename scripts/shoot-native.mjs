// Shoots the Expo web build of the mobile app. React Native web scrolls inside its own container, so a normal
// full-page shot only catches the first screen: this one also stretches the window to the content's full height.
// Usage: node scripts/shoot-native.mjs --base http://localhost:8081 --out studio/shots/phase2 name=/path@390 [--full]
// Prints console errors and warnings, so it doubles as the console check.
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { chromium } from "playwright";

const args = process.argv.slice(2);
const opt = (name, d) => { const i = args.indexOf(`--${name}`); return i >= 0 ? args[i + 1] : d; };
const base = opt("base", "http://localhost:8081");
const out = opt("out", "studio/shots");
const full = args.includes("--full");
const shots = args.filter((a) => !a.startsWith("--") && a.includes("=") && a !== base && a !== out);
mkdirSync(out, { recursive: true });

const browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {});
for (const s of shots) {
  const [name, rest] = s.split("=");
  const [path, w] = rest.split("@");
  const width = Number(w || 390);
  const page = await browser.newPage({ viewport: { width, height: 844 }, deviceScaleFactor: 2 });
  page.on("console", (m) => { if (m.type() === "error" || m.type() === "warning") console.log(`  [${m.type()}] ${m.text().slice(0, 300)}`); });
  page.on("pageerror", (e) => console.log(`  [pageerror] ${e.message.slice(0, 300)}`));
  await page.goto(base + path, { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(800);
  await page.screenshot({ path: join(out, `${name}-top.png`) });
  if (full) {
    const h = await page.evaluate(() => Math.max(...[...document.querySelectorAll("*")].filter((e) => /(auto|scroll)/.test(getComputedStyle(e).overflowY)).map((e) => e.scrollHeight), document.body.scrollHeight));
    await page.setViewportSize({ width, height: Math.min(h, 32000) });
    await page.waitForTimeout(1200);
    await page.screenshot({ path: join(out, `${name}.png`) });
    console.log(`${name}: ${width} × ${h}`);
  }
  await page.close();
}
await browser.close();
