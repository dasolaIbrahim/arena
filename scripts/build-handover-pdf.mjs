// Builds the handover PDF (owner, 22 Dec 2026, about 19:17: "put the handover in a PDF.. everything you already have in the
// handover doc, plus steps to clone to their own github, ... the master prompt ... and the Arena Studio kit").
// Markdown parts → one HTML book in the brand's type (Sora) → A4 PDF through Playwright. No third-party markdown library:
// the converter below covers what our docs use (headings, lists, tables, code, quotes, rules, bold, code spans, links).
// Usage: node scripts/build-handover-pdf.mjs [--out docs/handover/ARENA-Handover.pdf] [--html /tmp/x.html]
import { readFileSync, writeFileSync, existsSync, readdirSync } from "node:fs";
import { resolve, join } from "node:path";
import { homedir } from "node:os";
import { pathToFileURL } from "node:url";
import { chromium } from "playwright";

const ROOT = resolve(import.meta.dirname, "..");
const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const OUT = resolve(ROOT, opt("--out", "docs/handover/ARENA-Handover.pdf"));
const HTML_OUT = opt("--html", "");
const DATE = opt("--date", new Date().toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }));

// ---------- the parts, in order (docs/handover/parts.json lists them; a part is a markdown file or a literal) ----------
const BOOK = JSON.parse(readFileSync(resolve(ROOT, "docs/handover/parts.json"), "utf8"));
const PARTS = BOOK.parts, META = BOOK.meta;

// ---------- markdown → html ----------
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const slug = (s) => s.toLowerCase().replace(/<[^>]+>/g, "").replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
function inline(s) {
  const codes = [];
  s = esc(s).replace(/`([^`]+)`/g, (_, c) => { codes.push(c); return `\u0000${codes.length - 1}\u0000`; });
  s = s.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  s = s.replace(/(^|[\s(])\*([^*\n]+)\*(?=[\s).,;:]|$)/g, "$1<em>$2</em>");
  s = s.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, '<a href="$2">$1</a>');
  s = s.replace(/(^|[\s(])(https?:\/\/[^\s<)]+)/g, '$1<a href="$2">$2</a>');
  // Code may break after punctuation (never mid-word): long calls and paths then wrap at natural points in narrow cells.
  return s.replace(/\u0000(\d+)\u0000/g, (_, i) => `<code>${codes[+i].replace(/([./(,_?=:|])/g, "$1<wbr>")}</code>`);
}
function md(text, headingShift = 0, idPrefix = "") {
  const lines = text.replace(/\r/g, "").split("\n");
  const out = [], toc = [];
  let i = 0, para = [];
  const flush = () => { if (para.length) { out.push(`<p>${inline(para.join(" "))}</p>`); para = []; } };
  while (i < lines.length) {
    const l = lines[i];
    if (/^```/.test(l)) { flush(); const buf = []; i++; while (i < lines.length && !/^```/.test(lines[i])) buf.push(lines[i++]); i++; out.push(`<pre><code>${esc(buf.join("\n"))}</code></pre>`); continue; }
    const h = /^(#{1,6})\s+(.*)$/.exec(l);
    if (h) { flush(); const lvl = Math.min(6, h[1].length + headingShift); const txt = inline(h[2].replace(/\s+#+$/, "")); const id = idPrefix + slug(h[2]); if (lvl <= 2) toc.push({ lvl, txt, id }); out.push(`<h${lvl} id="${id}">${txt}</h${lvl}>`); i++; continue; }
    if (/^\s*(-{3,}|\*{3,})\s*$/.test(l)) { flush(); out.push("<hr>"); i++; continue; }
    if (/^\|/.test(l) && i + 1 < lines.length && /^\|?\s*:?-{2,}/.test(lines[i + 1])) {
      flush(); const cells = (r) => r.replace(/\\\|/g, "\u0001").replace(/^\||\|$/g, "").split("|").map((c) => inline(c.trim().replace(/\u0001/g, "|")));
      const head = cells(l); i += 2; const rows = [];
      while (i < lines.length && /^\|/.test(lines[i])) rows.push(cells(lines[i++]));
      out.push(`<table><thead><tr>${head.map((c) => `<th>${c}</th>`).join("")}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join("")}</tr>`).join("")}</tbody></table>`);
      continue;
    }
    if (/^\s*>/.test(l)) { flush(); const buf = []; while (i < lines.length && /^\s*>/.test(lines[i])) buf.push(lines[i++].replace(/^\s*>\s?/, "")); out.push(`<blockquote>${md(buf.join("\n"), headingShift, idPrefix).html}</blockquote>`); continue; }
    const li = /^(\s*)([-*]|\d+[.)])\s+(.*)$/.exec(l);
    if (li) {
      flush();
      const items = []; // [{indent, ordered, text, children: []}]
      while (i < lines.length) {
        const m = /^(\s*)([-*]|\d+[.)])\s+(.*)$/.exec(lines[i]);
        if (m) { items.push({ indent: m[1].length, ordered: /\d/.test(m[2]), text: m[3] }); i++; }
        else if (/^\s{2,}\S/.test(lines[i]) && items.length) { const t = lines[i].trim(), it = items[items.length - 1]; if (t.startsWith(">")) (it.quote ??= []).push(t.replace(/^>\s?/, "")); else it.text += " " + t; i++; }
        else break;
      }
      const render = (list, depth) => {
        let html = "", k = 0;
        while (k < list.length) {
          const it = list[k]; const base = it.indent;
          const ordered = it.ordered; const kids = [];
          html += `<${ordered ? "ol" : "ul"}>`;
          while (k < list.length && list[k].indent >= base) {
            if (list[k].indent === base) {
              const cur = list[k]; k++; const sub = [];
              while (k < list.length && list[k].indent > base) sub.push(list[k++]);
              const t = cur.text.replace(/^\[( |x)\]\s*/i, (_, c) => (c === " " ? "☐ " : "☑ "));
              html += `<li>${inline(t)}${cur.quote ? `<blockquote>${inline(cur.quote.join(" "))}</blockquote>` : ""}${sub.length ? render(sub, depth + 1) : ""}</li>`;
            } else k++;
          }
          html += `</${ordered ? "ol" : "ul"}>`;
        }
        return html;
      };
      out.push(render(items, 0)); continue;
    }
    if (!l.trim()) { flush(); i++; continue; }
    para.push(l.trim()); i++;
  }
  flush();
  return { html: out.join("\n"), toc };
}

// ---------- the book ----------
const FONT = (w, f) => `@font-face{font-family:Sora;font-weight:${w};src:url('${pathToFileURL(resolve(homedir(), "Library/Fonts", f)).href}')}`;
const CSS = `
${FONT(400, "Sora-Regular.ttf")}${FONT(600, "Sora-SemiBold.ttf")}${FONT(800, "Sora-ExtraBold.ttf")}
:root{--black:#0A0B0A;--night:#0F3B2B;--pitch:#1F9D63;--signal:#22E27A;--chalk:#F3F1EA;--stone:#8A918D;--ink:#2A302C;--line:rgba(10,11,10,.12);--soft:#E8E6DE;--red:#B4261F}
*{box-sizing:border-box}
@page{size:A4;margin:22mm 18mm 20mm 18mm}
html,body{margin:0;font-family:Sora,sans-serif;font-weight:400;font-size:10.5pt;line-height:1.55;color:var(--black);background:#fff;-webkit-font-smoothing:antialiased}
@page :first{margin:0}
.cover{break-after:page;width:210mm;height:297mm;margin:0;padding:24mm 18mm 20mm;background:var(--black);color:var(--chalk);display:flex;flex-direction:column}
.cover .mark{width:56px;height:56px}
.cover h1{font-weight:800;text-transform:uppercase;letter-spacing:-.01em;line-height:.95;font-size:56pt;margin:auto 0 0}
.cover .sub{font-size:14pt;line-height:1.5;color:rgba(243,241,234,.72);margin-top:18pt;max-width:420pt}
.cover .meta{margin-top:auto;display:flex;gap:28pt;font-size:9.5pt;color:rgba(243,241,234,.56)}
.cover .meta b{display:block;color:var(--chalk);font-weight:600;font-size:10.5pt}
.toc{break-after:page}
.toc h2{margin-top:0}
.toc ol{list-style:none;padding:0;margin:0}
.toc li{display:flex;justify-content:space-between;gap:12pt;padding:5pt 0;border-bottom:1px solid var(--line)}
.toc li.l2{padding-left:16pt;color:var(--ink)}
.toc a{color:inherit;text-decoration:none;border:0}
.part{break-before:page}
.part:first-of-type{break-before:auto}
h1,h2,h3,h4{font-weight:600;line-height:1.2;letter-spacing:-.01em;margin:22pt 0 8pt;break-after:avoid}
h1{font-size:22pt;font-weight:800;text-transform:uppercase;letter-spacing:-.01em;margin-top:0;padding-bottom:10pt;border-bottom:2px solid var(--black)}
h2{font-size:15pt;margin-top:26pt}
h3{font-size:12pt}
h4{font-size:10.5pt;color:var(--ink)}
p{margin:0 0 8pt}
ul,ol{margin:0 0 10pt;padding-left:18pt}
li{margin:2pt 0}
li>ul,li>ol{margin:3pt 0 0}
code{font-family:"SF Mono",Menlo,Consolas,monospace;font-size:9pt;background:var(--soft);border-radius:3pt;padding:1pt 4pt;overflow-wrap:break-word}
p,li{overflow-wrap:break-word}
pre{background:var(--black);color:var(--chalk);border-radius:8pt;padding:10pt 12pt;font-size:8.5pt;line-height:1.5;overflow:hidden;white-space:pre-wrap;word-break:break-word;margin:0 0 12pt;break-inside:avoid}
pre code{background:none;color:inherit;padding:0;font-size:inherit}
table{width:100%;border-collapse:collapse;margin:6pt 0 14pt;font-size:9pt;line-height:1.4;break-inside:auto}
th,td{text-align:left;vertical-align:top;padding:5pt 8pt 5pt 0;border-bottom:1px solid var(--line);overflow-wrap:break-word}
th{font-weight:600;border-bottom:1.5px solid var(--black)}
tr{break-inside:avoid}
blockquote{margin:0 0 10pt;padding:6pt 0 6pt 12pt;border-left:2px solid var(--pitch);color:var(--ink)}
li>blockquote{margin:4pt 0 8pt}
hr{border:0;border-top:1px solid var(--line);margin:16pt 0}
a{color:var(--night);text-decoration:none;border-bottom:1px solid rgba(15,59,43,.3)}
strong{font-weight:600}
.note{background:var(--soft);border-radius:8pt;padding:10pt 12pt;margin:0 0 12pt}
.warn{background:var(--red);color:#fff;border-radius:8pt;padding:12pt 14pt;margin:0 0 14pt;break-inside:avoid}
.warn p{margin:0}
.warn .warn-h{font-size:9pt;font-weight:600;text-transform:uppercase;letter-spacing:.06em;margin:0 0 4pt}
.kicker{font-size:9pt;font-weight:600;color:var(--pitch);text-transform:uppercase;letter-spacing:.06em;margin:0 0 6pt}
`;

const markSvg = (() => { const f = resolve(ROOT, "brand/svg/pin-mark-dark.svg"); return existsSync(f) ? readFileSync(f, "utf8").replace(/<\?xml[^>]*>/, "") : ""; })();
const parts = PARTS.map((p, n) => {
  const text = p.file ? readFileSync(resolve(ROOT, p.file), "utf8") : (p.text ?? "");
  const idp = `p${n}-`;
  return { ...p, id: `${idp}title`, body: md(text, p.shift ?? 0, idp) };
});
const tocHtml = parts.map((p) =>
  `<li><a href="#${p.id}">${esc(p.title)}</a><span>${esc(p.kicker || "")}</span></li>` +
  p.body.toc.filter((t) => t.lvl === 2).slice(0, 14).map((t) => `<li class="l2"><a href="#${t.id}">${t.txt}</a></li>`).join("")
).join("");
const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>ARENA · Handover</title><style>${CSS}</style></head><body>
<section class="cover">${markSvg ? `<div class="mark">${markSvg}</div>` : ""}<h1>ARENA<br>Handover</h1><p class="sub">${esc(META.sub)}</p>
<div class="meta"><div><b>${esc(META.from)}</b>${esc(META.fromLine)}</div><div><b>${esc(DATE)}</b>${esc(META.dateLine)}</div><div><b>${esc(META.site)}</b>${esc(META.siteLine)}</div></div></section>
<section class="toc"><h2>Contents</h2><ol>${tocHtml}</ol></section>
${parts.map((p) => `<section class="part">${p.kicker ? `<p class="kicker">${esc(p.kicker)}</p>` : ""}<h1 id="${p.id}">${esc(p.title)}</h1>${p.warn ? `<div class="warn" role="note"><p class="warn-h">Please note</p><p>${inline(p.warn)}</p></div>` : ""}${p.lead ? `<p class="note">${inline(p.lead)}</p>` : ""}${p.body.html}</section>`).join("\n")}
</body></html>`;

if (HTML_OUT) writeFileSync(HTML_OUT, html);
const browser = await chromium.launch();
const page = await browser.newPage();
await page.setContent(html, { waitUntil: "load" });
await page.evaluate(() => document.fonts.ready);
const foot = `<div style="width:100%;font-family:Sora,sans-serif;font-size:7.5pt;color:#8A918D;padding:0 18mm;display:flex;justify-content:space-between"><span>ARENA · Handover · ${esc(DATE)}</span><span><span class="pageNumber"></span> / <span class="totalPages"></span></span></div>`;
await page.pdf({ path: OUT, format: "A4", printBackground: true, preferCSSPageSize: true, displayHeaderFooter: true, headerTemplate: "<span></span>", footerTemplate: foot });
await browser.close();
console.log("wrote", OUT);
