// Builds the ARENA app site: the phone app's web build, served at the root of its own Netlify site (owner, 19 Dec 2026:
// "how about arena itself" → "yes," a second site; "deploy all in … netlify"). On a wide browser the app shows in a
// phone-sized frame (apps/mobile/src/app/_layout.tsx); on a phone it fills the screen.
//
// After the export, the HTML shell gets what a first visit on a phone needs before the JavaScript has arrived
// (22 Dec 2026: the live site was blank for 8-16 s on a first visit):
//   1. the splash from scripts/app-splash.html (the Live Pin on Black, dot pulsing), which the root layout fades out;
//   2. <link rel="preload"> for the three Sora files, so the fonts download beside the bundles, not after them;
//   3. <link rel="preload"> for the first screen's route chunks, picked in the shell from the saved app state
//      (the walkthrough on a first visit, Home after it, the merchant's Today in merchant mode), so the three chained
//      chunk requests after mount become none.
// Usage: node scripts/build-app-site.mjs   then
//        node scripts/deploy-netlify.mjs --dir apps/mobile/dist-app --name arena-app --site-file scripts/netlify-app-site.json --env-file <.env with NETLIFY_AUTH_TOKEN>
import { execSync } from "node:child_process";
import { existsSync, readFileSync, readdirSync, rmSync, unlinkSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const mobile = join(root, "apps/mobile");
const out = join(mobile, "dist-app");
const web = join(out, "_expo/static/js/web");

const run = (cmd, cwd, env = {}) => {
  console.log(`\n› ${cmd}`);
  execSync(cmd, { cwd, stdio: "inherit", env: { ...process.env, ...env } });
};

run("pnpm --filter @arena/tokens build", root);
rmSync(out, { recursive: true, force: true });
// No base URL: the app lives at the site root. (The design-system site exports the same app under /phone separately.)
// Source maps only so the route chunks can be told apart below; they are removed before the site ships.
run("npx expo export --platform web --output-dir dist-app --source-maps", mobile, { CI: "1", EXPO_NO_TELEMETRY: "1" });

const indexPath = join(out, "index.html");
if (!existsSync(indexPath)) throw new Error("missing index.html");
let html = readFileSync(indexPath, "utf8");

// 1. The splash, filled from the token source (tokens/tokens.json, what @arena/tokens is built from).
const tokens = JSON.parse(readFileSync(join(root, "tokens/tokens.json"), "utf8"));
const get = (path) => path.split(".").reduce((o, k) => (o == null ? undefined : o[k]), tokens);
const token = (path) => {
  let v = get(path);
  while (typeof v === "string" && /^\{[^}]+\}$/.test(v)) v = get(v.slice(1, -1));
  if (v === undefined) throw new Error(`tokens.json: no value at ${path}`);
  return v;
};
const { duration, easing } = tokens.motion;
const splashValues = {
  canvas: token("themes.floodlight.surface.canvas"),
  pin: token("palette.chalk"),
  dot: token("palette.signal"),
  easing: `cubic-bezier(${easing.brand.join(", ")})`,
  change: duration.change,
  pulseEvery: duration.pulseEvery,
  // The pulse is 1 → 1.3 and back inside `pulse` ms, then rest until the next `pulseEvery` mark.
  pulseUp: (duration.pulse / 2 / duration.pulseEvery) * 100,
  pulseEnd: (duration.pulse / duration.pulseEvery) * 100,
};
const splash = readFileSync(join(root, "scripts/app-splash.html"), "utf8").replace(/\{\{(\w+)\}\}/g, (_, k) => {
  if (!(k in splashValues)) throw new Error(`app-splash.html: no value for {{${k}}}`);
  return String(splashValues[k]);
});
const rootTag = '<div id="root"></div>';
if (!html.includes(rootTag)) throw new Error('index.html: no <div id="root"></div> to put the splash after');
html = html.replace(rootTag, `${rootTag}\n${splash}`);

// 2. Font preloads: the three Sora weights the root layout waits for, by their hashed paths.
const soraDir = "assets/__node_modules/@expo-google-fonts/sora";
const fontLinks = ["400Regular", "600SemiBold", "800ExtraBold"].map((weight) => {
  const file = readdirSync(join(out, soraDir, weight)).find((f) => f.endsWith(".ttf"));
  if (!file) throw new Error(`no Sora ${weight} in the export`);
  return `<link rel="preload" href="/${soraDir}/${weight}/${file}" as="font" type="font/ttf" crossorigin>`;
});

// 3. Route chunk preloads. A chunk's source map names the route file it was split from.
const chunkFiles = readdirSync(web).filter((f) => f.endsWith(".js") && !f.startsWith("__") && !f.startsWith("entry-"));
const sourcesOf = (file) => {
  const map = JSON.parse(readFileSync(join(web, `${file}.map`), "utf8"));
  return (map.sections ?? [{ map }]).flatMap((s) => s.map.sources ?? []);
};
const chunkSources = new Map(chunkFiles.map((f) => [f, sourcesOf(f)]));
const chunkFor = (routeFile) => {
  const hit = chunkFiles.find((f) => chunkSources.get(f).some((s) => s.endsWith(`/apps/mobile/src/app/${routeFile}`)));
  if (!hit) throw new Error(`no route chunk for src/app/${routeFile}`);
  return `/_expo/static/js/web/${hit}`;
};
// What apps/mobile/src/app/index.tsx sends a visitor to, by the state apps/mobile/src/lib/store.ts keeps in localStorage.
const firstScreen = {
  index: [chunkFor("index.tsx")],
  onboarding: [chunkFor("(onboarding)/_layout.tsx"), chunkFor("(onboarding)/walkthrough.tsx")],
  player: [chunkFor("(player)/_layout.tsx"), chunkFor("(player)/home.tsx")],
  merchant: [chunkFor("(merchant)/_layout.tsx"), chunkFor("(merchant)/(tabs)/_layout.tsx"), chunkFor("(merchant)/(tabs)/today.tsx")],
};
const chunkPreload = `<script>(function(){var m=${JSON.stringify(firstScreen)},s={};try{s=JSON.parse(localStorage.getItem("arena.app.v1")||"{}")||{}}catch(e){}var k=s.seenWalkthrough?(s.mode==="merchant"?"merchant":"player"):"onboarding";m.index.concat(m[k]).forEach(function(h){var l=document.createElement("link");l.rel="preload";l.as="script";l.href=h;l.fetchPriority="low";document.head.appendChild(l)})})();</script>`;

if (!html.includes("</head>")) throw new Error("index.html: no </head>");
html = html.replace("</head>", `  ${fontLinks.join("\n  ")}\n  ${chunkPreload}\n</head>`);

if (!html.includes('id="arena-splash"')) throw new Error("the splash did not make it into index.html");
writeFileSync(indexPath, html);

// The maps have done their job; the comment that points at them goes too, so DevTools doesn't ask for them.
for (const f of readdirSync(web)) {
  const p = join(web, f);
  if (f.endsWith(".map")) unlinkSync(p);
  else if (f.endsWith(".js")) {
    const js = readFileSync(p, "utf8");
    const stripped = js.replace(/^\/\/# sourceMappingURL=.*$\n?/m, "");
    if (stripped !== js) writeFileSync(p, stripped);
  }
}

// Expo Router handles every path on the client (web.output "single"), so every URL serves index.html.
writeFileSync(join(out, "_redirects"), ["/*  /index.html  200", ""].join("\n"));
// A link for the team, not for search engines. Bundles, chunks and fonts carry a content hash in their names, so a
// returning visitor's browser keeps them without asking again.
writeFileSync(
  join(out, "_headers"),
  [
    "/*",
    "  X-Robots-Tag: noindex, nofollow",
    "/_expo/static/*",
    "  Cache-Control: public, max-age=31536000, immutable",
    "/assets/*",
    "  Cache-Control: public, max-age=31536000, immutable",
    "",
  ].join("\n"),
);

console.log(`\nApp site ready in ${out}`);
console.log(`  splash: Live Pin on ${splashValues.canvas}; fonts preloaded: ${fontLinks.length}; first-screen chunks: ${Object.values(firstScreen).flat().length}`);
