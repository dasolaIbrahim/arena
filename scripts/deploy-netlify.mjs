// Deploys a static folder to Netlify with the file-digest API (no Netlify CLI needed).
// Drafted by the local model (qwen2.5-coder:14b, 19 Dec 2026) and corrected by hand.
// Usage: node scripts/deploy-netlify.mjs --dir apps/web/out --name arena-design-system --env-file <path to a .env with NETLIFY_AUTH_TOKEN>
//        (or leave out --env-file and set NETLIFY_AUTH_TOKEN in the environment, as the Deploy workflow does)
//        [--site-file scripts/netlify-site.json]
// The token is read from the env file at run time and never printed or stored here. The site id (not a secret) is kept
// in the site file so later deploys go to the same site.
import { createHash, randomBytes } from "node:crypto";
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, relative, resolve, sep } from "node:path";
import { setTimeout as sleep } from "node:timers/promises";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const API = "https://api.netlify.com/api/v1";

function args() {
  const a = process.argv.slice(2);
  const get = (k) => {
    const i = a.indexOf(`--${k}`);
    return i >= 0 ? a[i + 1] : undefined;
  };
  return { dir: get("dir"), name: get("name"), envFile: get("env-file"), siteFile: get("site-file") ?? join(here, "netlify-site.json") };
}

function readToken(envFile) {
  for (const line of readFileSync(envFile, "utf8").split(/\r?\n/)) {
    const m = line.match(/^\s*(?:export\s+)?NETLIFY_AUTH_TOKEN\s*=\s*(.*)\s*$/);
    if (m) return m[1].replace(/^['"]|['"]$/g, "").trim();
  }
  return undefined;
}

async function api(token, path, init = {}) {
  const r = await fetch(`${API}${path}`, { ...init, headers: { Authorization: `Bearer ${token}`, ...(init.headers ?? {}) } });
  const body = r.headers.get("content-type")?.includes("json") ? await r.json() : await r.text();
  // On 429 Netlify says when to come back: Retry-After (seconds) or X-RateLimit-Reset (epoch seconds).
  const reset = Number(r.headers.get("x-ratelimit-reset")) * 1000 - Date.now();
  const wait = Number(r.headers.get("retry-after")) * 1000 || (reset > 0 ? reset : 0);
  return { ok: r.ok, status: r.status, body, wait };
}

async function ensureSite(token, name, siteFile) {
  if (existsSync(siteFile)) {
    const s = JSON.parse(readFileSync(siteFile, "utf8"));
    if (s.id) return s;
  }
  const create = (n) => api(token, "/sites", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name: n }) });
  let r = await create(name);
  if (r.status === 422) r = await create(`${name}-${randomBytes(2).toString("hex")}`);
  if (!r.ok) throw new Error(`could not create the site (${r.status})`);
  const s = { id: r.body.id, name: r.body.name, url: r.body.ssl_url || r.body.url };
  writeFileSync(siteFile, JSON.stringify(s, null, 2) + "\n");
  console.log(`site created: ${s.name}`);
  return s;
}

function digest(root) {
  const files = {};
  const byHash = {};
  const walk = (d) => {
    for (const e of readdirSync(d)) {
      if (e === ".DS_Store") continue;
      const p = join(d, e);
      if (statSync(p).isDirectory()) walk(p);
      else {
        const h = createHash("sha1").update(readFileSync(p)).digest("hex");
        const key = "/" + relative(root, p).split(sep).join("/");
        files[key] = h;
        byHash[h] ??= p;
      }
    }
  };
  walk(root);
  return { files, byHash };
}

async function main() {
  const { dir, name, envFile, siteFile } = args();
  // The token comes from an env file outside the repo (a laptop) or from the NETLIFY_AUTH_TOKEN variable (CI's secret store).
  if (!dir || !name || (!envFile && !process.env.NETLIFY_AUTH_TOKEN)) throw new Error("usage: --dir <folder> --name <site-name> --env-file <.env path> (or NETLIFY_AUTH_TOKEN in the environment)");
  const token = envFile ? readToken(envFile) : process.env.NETLIFY_AUTH_TOKEN;
  if (!token) throw new Error("NETLIFY_AUTH_TOKEN not found in the env file");
  const root = resolve(dir);

  const site = await ensureSite(token, name, siteFile);
  const { files, byHash } = digest(root);
  console.log(`files: ${Object.keys(files).length}`);

  const dep = await api(token, `/sites/${site.id}/deploys`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ files }) });
  if (!dep.ok) throw new Error(`deploy not created (${dep.status})`);
  const required = dep.body.required ?? [];
  const keyOf = Object.fromEntries(Object.entries(files).map(([k, h]) => [h, k]));
  console.log(`deploy ${dep.body.id} · to upload: ${required.length}`);

  let done = 0;
  const queue = [...required];
  const worker = async () => {
    for (let h = queue.shift(); h; h = queue.shift()) {
      const key = keyOf[h];
      const url = `/deploys/${dep.body.id}/files${key.split("/").map(encodeURIComponent).join("/")}`;
      for (let attempt = 1; ; attempt++) {
        const r = await api(token, url, { method: "PUT", headers: { "Content-Type": "application/octet-stream" }, body: readFileSync(byHash[h]) }).catch((e) => ({ ok: false, status: e.message }));
        if (r.ok) break;
        if (attempt >= 8) throw new Error(`upload failed: ${key} (${r.status})`);
        const pause = r.status === 429 ? Math.min(Math.max(r.wait ?? 0, 5000 * attempt), 90000) : 1000 * attempt;
        if (r.status === 429) console.log(`rate limited, waiting ${Math.round(pause / 1000)} s`);
        await sleep(pause);
      }
      if (++done % 50 === 0 || done === required.length) console.log(`uploaded ${done}/${required.length}`);
    }
  };
  await Promise.all(Array.from({ length: 3 }, worker));

  for (let i = 0; i < 60; i++) {
    const s = await api(token, `/deploys/${dep.body.id}`);
    if (s.body?.state === "ready") {
      console.log(`ready: ${s.body.ssl_url || site.url}`);
      return;
    }
    if (s.body?.state === "error") throw new Error(`deploy error: ${s.body.error_message ?? "unknown"}`);
    await sleep(3000);
  }
  throw new Error("timed out waiting for the deploy");
}

main().catch((e) => {
  console.error(e.message);
  process.exit(1);
});
