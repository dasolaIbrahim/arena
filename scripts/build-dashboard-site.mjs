// Builds the ARENA merchant dashboard site: the owner's web dashboard (apps/web, routes under /m) as a static export,
// served from its own Netlify site, the third one beside Floodlight (design system) and arena-app (the phone app).
// Batch 5 (owner, 19 Dec 2026: "continue with the rest"; "deploy all in … netlify").
// Usage: node scripts/build-dashboard-site.mjs   then
//        node scripts/deploy-netlify.mjs --dir apps/web/out-dashboard --name arena-dashboard --site-file scripts/netlify-dashboard-site.json --env-file <.env with NETLIFY_AUTH_TOKEN>
import { execSync } from "node:child_process";
import { cpSync, existsSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const web = join(root, "apps/web");
const out = join(web, "out");
const site = join(web, "out-dashboard");

const run = (cmd, cwd, env = {}) => {
  console.log(`\n› ${cmd}`);
  execSync(cmd, { cwd, stdio: "inherit", env: { ...process.env, ...env } });
};

run("pnpm --filter @arena/tokens build", root);
rmSync(out, { recursive: true, force: true });
run("npx next build", web, { ARENA_EXPORT: "1", NEXT_TELEMETRY_DISABLED: "1" });

// The dashboard and what its pages load (/_next, 404, the files in apps/web/public); the other prototype routes stay out.
rmSync(site, { recursive: true, force: true });
cpSync(out, site, { recursive: true });
for (const p of ["index.html", "index.txt", "admin", "studio", "kitchen-sink", "design-system"]) rmSync(join(site, p), { recursive: true, force: true });

// The site root opens the dashboard. Every exported page has its own folder (trailingSlash), so no catch-all is needed.
writeFileSync(join(site, "_redirects"), ["/    /m/    302!", ""].join("\n"));
// A link for the team, not for search engines.
writeFileSync(join(site, "_headers"), ["/*", "  X-Robots-Tag: noindex, nofollow", ""].join("\n"));

if (!existsSync(join(site, "m/index.html"))) throw new Error("missing m/index.html");
const pages = readdirSync(join(site, "m"), { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name);
console.log(`\nDashboard site ready in ${site} (/m and ${pages.length} pages under it: ${pages.join(" · ")})`);
