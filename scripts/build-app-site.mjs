// Builds the ARENA app site: the phone app's web build, served at the root of its own Netlify site (owner, 19 Dec 2026:
// "how about arena itself" → "yes," a second site; "deploy all in … netlify"). On a wide browser the app shows in a
// phone-sized frame (apps/mobile/src/app/_layout.tsx); on a phone it fills the screen.
// Usage: node scripts/build-app-site.mjs   then
//        node scripts/deploy-netlify.mjs --dir apps/mobile/dist-app --name arena-app --site-file scripts/netlify-app-site.json --env-file <.env with NETLIFY_AUTH_TOKEN>
import { execSync } from "node:child_process";
import { existsSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const mobile = join(root, "apps/mobile");
const out = join(mobile, "dist-app");

const run = (cmd, cwd, env = {}) => {
  console.log(`\n› ${cmd}`);
  execSync(cmd, { cwd, stdio: "inherit", env: { ...process.env, ...env } });
};

run("pnpm --filter @arena/tokens build", root);
rmSync(out, { recursive: true, force: true });
// No base URL: the app lives at the site root. (The design-system site exports the same app under /phone separately.)
run("npx expo export --platform web --output-dir dist-app", mobile, { CI: "1", EXPO_NO_TELEMETRY: "1" });

// Expo Router handles every path on the client (web.output "single"), so every URL serves index.html.
writeFileSync(join(out, "_redirects"), ["/*  /index.html  200", ""].join("\n"));
// A link for the team, not for search engines.
writeFileSync(join(out, "_headers"), ["/*", "  X-Robots-Tag: noindex, nofollow", ""].join("\n"));

if (!existsSync(join(out, "index.html"))) throw new Error("missing index.html");
console.log(`\nApp site ready in ${out}`);
