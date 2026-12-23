// Builds the ARENA design-system site (owner, 18 Dec 2026: "create a site where the design syetem can be accessed …
// so the whole team can access and view it and see how each componet works and interacts" · "host on netlify").
// One static folder, apps/web/out:
//   /design-system/   overview, foundations, phone components (Next.js static export)
//   /design-system/web/  every web component in every state, inside the side menu (the old /kitchen-sink/ redirects)
//   /                 the hub (owner, 22 Dec 2026, 11:52): one card per audience, each its one link, opening in a new tab
//   /phone/           the phone app (Expo web export of apps/mobile, base path /phone): players at /phone/home, arena
//                     owners at /phone/today, the Kitchen Sink at /phone/kitchen-sink; with the splash and preloads
//                     of scripts/app-shell.mjs
//   /m/               the arena owner's web dashboard
//   /s/<kind>/<id>/   a shared thing's page (owner, 22 Dec 2026, about 14:36: everything shared goes out as its designed
//                     card): its og.png (1200 × 630, the link preview) and story.png (1080 × 1920) drawn by
//                     scripts/build-share-images.mjs from the phone app's /share-card route; /s/<kind>/ is the kind's
//                     own page and card, where links the build never drew land
// Prototype routes that aren't for the team (/studio, the kitchen sinks) are left out of the site; /admin ships since 22 Dec 2026 (owner: the Admin console).
// Usage: node scripts/build-design-site.mjs [--web-only]   then   node scripts/deploy-netlify.mjs --dir apps/web/out …
//   --web-only  keeps the last phone export (apps/mobile/dist) when only the web app changed; the phone build is the slow part.
import { execSync } from "node:child_process";
import { cpSync, existsSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { finishAppShell } from "./app-shell.mjs";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const web = join(root, "apps/web");
const mobile = join(root, "apps/mobile");
const out = join(web, "out");

const run = (cmd, cwd, env = {}) => {
  console.log(`\n› ${cmd}`);
  execSync(cmd, { cwd, stdio: "inherit", env: { ...process.env, ...env } });
};

run("pnpm --filter @arena/tokens build", root);
// The 480 and 960 px WebP photo sizes, beside every /tiles jpg, before either app is built so the exports carry them.
run("node scripts/build-photo-variants.mjs", root);
rmSync(out, { recursive: true, force: true });
run("npx next build", web, { ARENA_EXPORT: "1", NEXT_TELEMETRY_DISABLED: "1" });
const webOnly = process.argv.includes("--web-only") && existsSync(join(mobile, "dist/index.html"));
if (webOnly) console.log("\n› keeping the last phone export (--web-only)");
else {
  rmSync(join(mobile, "dist"), { recursive: true, force: true });
  run("npx expo export --platform web --output-dir dist --source-maps", mobile, { EXPO_BASE_URL: "/phone", CI: "1", EXPO_NO_TELEMETRY: "1" });
  const shell = finishAppShell({ root, dir: join(mobile, "dist"), base: "/phone" });
  console.log(`  /phone shell: splash on ${shell.canvas}; fonts preloaded: ${shell.fonts}; first-screen chunks: ${shell.chunks}`);
}

// Keep the hub, the design system, the phone app and the web dashboard.
for (const p of ["studio", "kitchen-sink"]) rmSync(join(out, p), { recursive: true, force: true });
cpSync(join(mobile, "dist"), join(out, "phone"), { recursive: true });
// The tiles are served once: /phone/tiles/* is a rewrite to /tiles/* (the web build's own copy), not a second 3.5 MB folder.
rmSync(join(out, "phone", "tiles"), { recursive: true, force: true });
// Renders that ship only @2x and @3x (the medals): the web bundle asks for the plain file name, which the export never
// writes, so the picture fell through to the app shell. Each one is rewritten to its @2x (no second copy of the bytes).
const plainRules = [];
(function find(dir, urlDir) {
  const names = new Set(readdirSync(dir));
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    if (e.isDirectory()) { find(join(dir, e.name), `${urlDir}/${e.name}`); continue; }
    const m = e.name.match(/^(.+)@2x(\.[a-z0-9]+)$/i);
    if (m && !names.has(m[1] + m[2])) plainRules.push(`${urlDir}/${m[1]}${m[2]}  ${urlDir}/${e.name}  200`);
  }
})(join(out, "phone", "assets"), "/phone/assets");
if (plainRules.length) console.log(`  /phone assets: ${plainRules.length} @2x-only pictures rewritten from their plain name`);
// The share cards, drawn by the phone app itself so they are the app's own components.
run("node scripts/build-share-images.mjs --out apps/web/out", root);

writeFileSync(
  join(out, "_redirects"),
  [
    "/kitchen-sink    /design-system/web/   301!",
    "/kitchen-sink/*  /design-system/web/   301!",
    "/phone/tiles/*   /tiles/:splat         200",
    ...plainRules,
    "/phone/*         /phone/index.html     200",
    // A shared link the build never drew (made after it) shows its kind's page and card. Not forced: drawn ones win.
    "/s/:kind/:id/og.png     /s/:kind/og.png     200",
    "/s/:kind/:id/story.png  /s/:kind/story.png  200",
    "/s/:kind/:id/*          /s/:kind/           200",
    "/s/:kind/:id            /s/:kind/           200",
    // The website moved from /website/ to the root of the site (owner, 23 Dec 2026, 13:42: "go ahead"), so links shared
    // before then still land. A missing address gets 404.html, the offside page in the website's frame.
    "/website              /              301",
    "/website/players      /players       301",
    "/website/owners       /owners        301",
    "/website/tournaments  /tournaments   301",
    "/website/about        /about         301",
    "/website/help         /help          301",
    "/website/help/*       /help/:splat   301",
    "/website/privacy      /privacy       301",
    "/website/terms        /terms         301",
    "",
  ].join("\n"),
);
// Public link, but not for search engines. The phone app's bundles, chunks and fonts carry a content hash in their
// names, so a returning visitor's browser keeps them without asking again.
writeFileSync(
  join(out, "_headers"),
  ["/*", "  X-Robots-Tag: noindex, nofollow", "/phone/_expo/static/*", "  Cache-Control: public, max-age=31536000, immutable", "/phone/assets/*", "  Cache-Control: public, max-age=31536000, immutable", ""].join("\n"),
);

for (const p of ["index.html", "hub/players.jpg", "hub/emails.jpg", "emails/index.html", "players/index.html", "404.html", "hub/index.html", "hub/website.jpg", "m/index.html", "design-system/index.html", "design-system/foundations/index.html", "design-system/phone/index.html", "design-system/web/index.html", "design-system/brand/index.html", "brand-book/index.html", "brand-book/video/arena_launch_film.mp4", "phone/index.html", "s/arena/index.html", "s/arena/og.png", "s/arena/arena_01/index.html", "s/arena/arena_01/og.png", "s/arena/arena_01/story.png", "s/invite/TOBI284/index.html", "s/invite/TOBI284/og.png"]) {
  if (!existsSync(join(out, p))) throw new Error(`missing ${p}`);
}
console.log(`\nDesign-system site ready in ${out}`);
