// Print console errors, warnings and page errors for a URL: node scripts/console.mjs http://localhost:3000/kitchen-sink
import { chromium } from "playwright";
const url = process.argv[2];
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
const seen = [];
page.on("console", (m) => { if (["error", "warning"].includes(m.type())) seen.push(`[${m.type()}] ${m.text().slice(0, 600)}`); });
page.on("pageerror", (e) => seen.push(`[pageerror] ${String(e).slice(0, 600)}`));
await page.goto(url, { waitUntil: "networkidle" });
await page.waitForTimeout(1500);
console.log(seen.length ? seen.join("\n---\n") : "clean");
await browser.close();
