// The email kit (owner, 23 Dec 2026, 01:32: "email templates, for all email templates scenerios"): the building blocks
// every ARENA email is made of, as plain functions that return an HTML string and its plain-text twin. No React, no
// Next: the backend team can port this file and templates.ts as they are (docs/screens/emails.md).
//
// Email-safe by construction: one 600 px column, tables for layout, inline styles, bgcolor attributes, a dark ground
// that says so (color-scheme: dark), Sora where the mail app loads it and Helvetica or Arial where it doesn't, PNG
// images only (Gmail drops SVG). Colours, sizes and spacing come from @arena/tokens; translucent tokens are laid over
// their ground once, here, because mail apps can't be trusted to blend. No gradients, glows or fades anywhere.
//
// The blocks: header (the lockup) · headline · text · steps · ticket · rows · card (a share card image) · button ·
// link · note · facts · from + title + message (an arena's own news) · footer (the app tile, why you got it, help).
import { font, layout, palette, radius, space, themes } from "@arena/tokens";
import { emails } from "@arena/copy";

const T = themes.floodlight;
const X = emails.chrome;

/** Where an email's links and pictures point. */
export interface Ctx {
  /** The origin of the pictures and the font, no trailing slash: "" on the prototype's own page, a full origin in mail. */
  assets: string;
  /** A screen of the app ("/booking/abc"): the phone prototype in the demo, the app's universal links in production. */
  app: (route: string) => string;
  /** A page of the owners' web dashboard ("/m/payouts/"). */
  web: (path: string) => string;
  /** A page of the public website ("/"). */
  site: (path: string) => string;
  /** When the email is made: "Tonight" and "Tomorrow" are counted from here. */
  now: Date;
}

/** What a template returns: the subject line, the inbox preview, the HTML and the plain-text part. */
export interface Email {
  subject: string;
  preview: string;
  html: string;
  text: string;
}

/** A block of an email: its HTML, its plain text, and the space above it in px. */
export interface Part {
  html: string;
  text: string;
  gap: number;
}

// ── Colour: the Floodlight tokens, laid flat ───────────────────────────────────────────────────────────────────────

const hex = (n: number) => Math.round(n).toString(16).padStart(2, "0").toUpperCase();
function rgb(c: string): [number, number, number, number] {
  const m = c.match(/^rgba?\(([^)]+)\)$/);
  if (m?.[1]) {
    const [r = 0, g = 0, b = 0, a = 1] = m[1].split(",").map((v) => Number(v.trim()));
    return [r, g, b, a];
  }
  const h = c.replace("#", "");
  return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16), 1];
}
/** A token colour laid over a solid ground: "#RRGGBB", what the eye sees, for mail apps that can't blend rgba. */
export function over(color: string, ground: string): string {
  const [r, g, b, a] = rgb(color);
  const [R, G, B] = rgb(ground);
  return `#${hex(r * a + R * (1 - a))}${hex(g * a + G * (1 - a))}${hex(b * a + B * (1 - a))}`;
}

export const C = {
  /** Black: the ground the whole email sits on. */
  ground: T.surface.canvas,
  /** The email's panel, one tone up. */
  panel: T.surface.base,
  /** Blocks inside the panel (rows, steps), one more tone up. */
  raised: T.surface.raised,
  /** Night: the ticket's ground (player work, as in the app). */
  night: T.surface.panel,
  text: T.text.primary,
  muted: T.text.secondary,
  onNight: T.text.onPanel,
  onNightMuted: over(T.text.onPanelMuted, T.surface.panel),
  lineRaised: over(T.line.chalk, T.surface.raised),
  lineNight: over(T.line.strong, T.surface.panel),
  /** The one main button. */
  signal: T.action.primary.bg,
  onSignal: T.action.primary.fg,
  /** The two-tone foot, as on the hub's cards: a Signal third on Pitch. */
  pitch: palette.pitch,
} as const;

// ── Type: the six sizes, as inline style ───────────────────────────────────────────────────────────────────────────

const FAMILY = `${font.family.text},'Helvetica Neue',Helvetica,Arial,sans-serif`;
type Style = keyof typeof font.scale;
/** "font-family:…;font-size:17px;line-height:26px;font-weight:400;" for one style of the scale. */
export function type(style: Style): string {
  const s = font.scale[style];
  const caps = "case" in s && s.case === "uppercase" ? "text-transform:uppercase;" : "";
  const nums = "numeric" in s ? "font-variant-numeric:tabular-nums;" : "";
  const track = s.tracking ? `letter-spacing:${s.tracking}px;` : "";
  return `font-family:${FAMILY};font-size:${s.size}px;line-height:${s.line}px;font-weight:${s.weight};${track}${caps}${nums}mso-line-height-rule:exactly;`;
}

// ── Helpers ────────────────────────────────────────────────────────────────────────────────────────────────────────

/** Escapes text for HTML. Every value that reaches an email goes through it. */
export const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
/** "7 pm" never breaks across lines. */
const keep = (s: string) => esc(s).replace(/(\d) (am|pm)\b/g, "$1&nbsp;$2");
/** d•••@gmail.com from dasola@gmail.com. */
export const maskEmail = (email: string) => {
  const at = email.lastIndexOf("@");
  return at < 1 ? email : `${email[0]}•••${email.slice(at)}`;
};
const TABLE = `role="presentation" cellpadding="0" cellspacing="0" border="0"`;
const P = `margin:0;`;
const S = { pair: layout.stackPair, item: layout.stackItem, group: layout.stackGroup, block: layout.stackBlock, section: layout.stackSection } as const;

// ── Blocks ─────────────────────────────────────────────────────────────────────────────────────────────────────────

/** The headline: Sora ExtraBold capitals at 24, six words at most, no full stop. First under the lockup. */
export function headline(text: string): Part {
  return { gap: S.section, text: text.toUpperCase(), html: `<h1 style="${P}${type("displayM")}color:${C.text};">${keep(text)}</h1>` };
}

/** A paragraph. "body" for reading, "muted" for the line that supports it. */
export function text(t: string, tone: "body" | "muted" = "body", gap: number = S.item): Part {
  return { gap, text: t, html: `<p style="${P}${type("body")}color:${tone === "body" ? C.text : C.muted};">${keep(t)}</p>` };
}

/** A small line under a block: the refund's timing, the policy, what a link does. */
export function note(t: string, gap: number = S.item): Part {
  return { gap, text: t, html: `<p style="${P}${type("caption")}color:${C.muted};">${keep(t)}</p>` };
}

/** Small facts in one line, " · " between them (owner, 18 Dec 2026). */
export function facts(items: readonly string[], gap: number = S.item): Part {
  return note(items.filter(Boolean).join(" · "), gap);
}

/** A raised block: one tone up from the panel, radius 16, no outline. */
function raised(inner: string): string {
  return `<table ${TABLE} width="100%" bgcolor="${C.raised}" style="background-color:${C.raised};border-radius:${radius.md}px;"><tr><td style="padding:${space[2]}px ${layout.cardPadding}px;">${inner}</td></tr></table>`;
}

/** A short sequence (welcome emails): the number, the step, and one line under it. Hairlines between steps. */
export function steps(items: readonly { title: string; line: string }[]): Part {
  const rows = items
    .map((s, i) => {
      const line = i ? `border-top:1px solid ${C.lineRaised};` : "";
      return `<tr><td width="32" valign="top" style="${line}padding:${space[4] + 3}px 0 ${space[4]}px;${type("label")}color:${C.muted};">${i + 1}</td><td valign="top" style="${line}padding:${space[4]}px 0;"><p style="${P}${type("bodyStrong")}color:${C.text};">${esc(s.title)}</p><p style="margin:2px 0 0;${type("caption")}color:${C.muted};">${keep(s.line)}</p></td></tr>`;
    })
    .join("");
  return { gap: S.block, text: items.map((s, i) => `${i + 1}. ${s.title}: ${s.line}`).join("\n"), html: raised(`<table ${TABLE} width="100%">${rows}</table>`) };
}

export interface Row {
  label: string;
  value: string;
}
/** Label and value rows on a raised block, hairlines between them; an optional total, set bigger, closes it. */
export function rows(items: readonly Row[], total?: Row): Part {
  const cell = (i: number) => (i ? `border-top:1px solid ${C.lineRaised};` : "");
  const body = items
    .map((r, i) => `<tr><td valign="top" style="${cell(i)}padding:${space[4]}px ${space[4]}px ${space[4]}px 0;${type("body")}color:${C.muted};">${keep(r.label)}</td><td valign="top" align="right" style="${cell(i)}padding:${space[4]}px 0;${type("body")}color:${C.text};text-align:right;font-variant-numeric:tabular-nums;">${keep(r.value)}</td></tr>`)
    .join("");
  const end = total
    ? `<tr><td valign="bottom" style="${cell(items.length)}padding:${space[4]}px ${space[4]}px ${space[4]}px 0;${type("bodyStrong")}color:${C.text};">${keep(total.label)}</td><td valign="bottom" align="right" style="${cell(items.length)}padding:${space[4]}px 0;${type("scoreM")}color:${C.text};text-align:right;white-space:nowrap;">${keep(total.value)}</td></tr>`
    : "";
  const plain = [...items, ...(total ? [total] : [])].map((r) => `${r.label}: ${r.value}`).join("\n");
  return { gap: S.block, text: plain, html: raised(`<table ${TABLE} width="100%">${body}${end}</table>`) };
}

export interface TicketData {
  arena: string;
  venue?: string;
  /** The status in words, with the tick: "Booked". */
  status: string;
  time: string;
  until: string;
  rows: readonly Row[];
  codeLabel: string;
  code: string;
}
/** The matchday ticket, as the app draws it: Night ground, the arena, the time big, the facts, a perforation, the code. */
export function ticket(t: TicketData, ctx: Ctx): Part {
  const mute = `color:${C.onNightMuted};`;
  const facts = t.rows
    .map((r, i) => `<tr><td width="96" valign="top" style="padding:${i ? space[2] : 0}px ${space[3]}px 0 0;${type("caption")}${mute}">${esc(r.label)}</td><td valign="top" style="padding:${i ? space[2] : 0}px 0 0;${type("caption")}color:${C.onNight};">${keep(r.value)}</td></tr>`)
    .join("");
  const html = `<table ${TABLE} width="100%" bgcolor="${C.night}" style="background-color:${C.night};border-radius:${radius.md}px;">
<tr><td style="padding:${layout.cardPadding}px ${layout.cardPadding}px 0;"><table ${TABLE} width="100%"><tr>
<td valign="top"><p style="${P}${type("titleM")}color:${C.onNight};">${esc(t.arena)}</p>${t.venue ? `<p style="margin:2px 0 0;${type("body")}${mute}">${esc(t.venue)}</p>` : ""}</td>
<td valign="top" align="right" style="padding-left:${space[3]}px;white-space:nowrap;"><table ${TABLE} align="right"><tr><td valign="middle" style="padding:2px ${layout.stackPair}px 0 0;"><img src="${ctx.assets}/emails/check.png" width="16" height="16" alt="" style="display:block;border:0;"></td><td valign="middle" style="${type("label")}${mute}">${esc(t.status)}</td></tr></table></td>
</tr></table></td></tr>
<tr><td style="padding:${space[5]}px ${layout.cardPadding}px 0;"><span style="${type("scoreL")}color:${C.onNight};">${keep(t.time)}</span><span style="${type("body")}${mute}">&nbsp;&nbsp;${keep(t.until)}</span></td></tr>
<tr><td style="padding:${space[5]}px ${layout.cardPadding}px ${layout.cardPadding}px;"><table ${TABLE} width="100%">${facts}</table></td></tr>
<tr><td style="padding:0 ${layout.cardPadding}px;"><div style="border-top:1px dashed ${C.lineNight};height:0;line-height:0;font-size:0;">&nbsp;</div></td></tr>
<tr><td style="padding:${space[5]}px ${layout.cardPadding}px ${layout.cardPadding}px;"><p style="${P}${type("caption")}${mute}">${esc(t.codeLabel)}</p><p style="margin:${space[1]}px 0 0;${type("scoreM")}color:${C.onNight};letter-spacing:0.5px;">${esc(t.code)}</p></td></tr>
</table>`;
  const plain = [`${t.arena}${t.venue ? ` · ${t.venue}` : ""} · ${t.status}`, `${t.time} ${t.until}`, ...t.rows.map((r) => `${r.label}: ${r.value}`), `${t.codeLabel}: ${t.code}`].join("\n");
  return { gap: S.block, text: plain, html };
}

export interface ShareCard {
  /** The card's picture, a path on the site: /s/<kind>/<id>/og.png (1200 × 630). */
  image: string;
  /** The public page behind it (absolute). */
  href: string;
  alt: string;
}
/** A shared thing's own designed card (owner, 22 Dec 2026: "every share carries its design"), linked to its page. */
export function card(c: ShareCard, ctx: Ctx): Part {
  const w = 520;
  const h = Math.round((w * 630) / 1200);
  const html = `<a href="${esc(c.href)}" target="_blank" style="display:block;text-decoration:none;"><img src="${ctx.assets}${esc(c.image)}" width="${w}" height="${h}" alt="${esc(c.alt)}" style="display:block;width:100%;max-width:${w}px;height:auto;border:0;border-radius:${radius.md}px;background-color:${C.raised};${type("caption")}color:${C.muted};"></a>`;
  return { gap: S.block, text: `${c.alt}: ${c.href}`, html };
}

/** The one main action: a Signal pill, Black label, 56 tall. Full width on a phone. */
export function button(label: string, href: string, gap: number = S.block): Part {
  const pad = `${space[4]}px ${space[8]}px`;
  const html = `<table ${TABLE} class="x-btn"><tr><td align="center" bgcolor="${C.signal}" style="background-color:${C.signal};border-radius:${radius.pill}px;mso-padding-alt:${pad};"><a href="${esc(href)}" target="_blank" style="display:inline-block;padding:${pad};${type("button")}color:${C.onSignal};text-decoration:none;border-radius:${radius.pill}px;mso-padding-alt:0;">${esc(label)}</a></td></tr></table>`;
  return { gap, text: `${label}: ${href}`, html };
}

/** A quiet text link after a short lead-in, where a Signal button would shout (a security notice). */
export function link(lead: string, label: string, href: string, gap: number = S.group): Part {
  return {
    gap,
    text: `${lead} ${label}: ${href}`,
    html: `<p style="${P}${type("body")}color:${C.muted};">${esc(lead)} <a href="${esc(href)}" target="_blank" style="color:${C.text};font-weight:600;text-decoration:underline;">${esc(label)}</a></p>`,
  };
}

/** An arena's own news: who it's from, their subject as a title (their words, so sentence case), their message. */
export function from(venue: string): Part {
  return { gap: S.section, text: venue, html: `<p style="${P}${type("label")}color:${C.muted};">${esc(venue)}</p>` };
}
export function title(t: string): Part {
  return { gap: layout.stackPair, text: t, html: `<h1 style="${P}${type("titleL")}color:${C.text};">${esc(t)}</h1>` };
}
export function message(t: string): Part {
  const paras = t.split(/\n{2,}/).map((p) => `<p style="margin:${S.item}px 0 0;${type("body")}color:${C.text};">${esc(p).replace(/\n/g, "<br>")}</p>`);
  return { gap: S.item, text: t, html: paras.join("").replace(`margin:${S.item}px 0 0;`, P) };
}

// ── The frame ──────────────────────────────────────────────────────────────────────────────────────────────────────

export interface Frame {
  subject: string;
  preview: string;
  /** Why they got it, one line (emails.chrome.why). */
  why: string;
  /** Marketing mail (the waitlist, an arena's news) carries an unsubscribe link. */
  unsubscribe?: string;
  parts: readonly Part[];
}

/** Hides the preview text and stops the body from leaking into the inbox preview after it. */
const FILL = "&#847;&zwnj;&nbsp;".repeat(60);

/** Wraps the blocks in the shared frame: the panel with the lockup, the two-tone foot, the footer. */
export function render(f: Frame, ctx: Ctx): Email {
  const pad = (gap: number) => `padding:${gap}px 40px 0;`;
  const blocks = f.parts.map((p) => `<tr><td class="x-pad" style="${pad(p.gap)}">${p.html}</td></tr>`).join("\n");
  const helpLink = `<a href="mailto:${X.help}" style="color:${C.text};text-decoration:underline;">${X.help}</a>`;
  const unsub = f.unsubscribe ? ` · <a href="${esc(f.unsubscribe)}" target="_blank" style="color:${C.text};text-decoration:underline;">${X.unsubscribe}</a>` : "";
  const caption = `${P}${type("caption")}color:${C.muted};`;
  const html = `<!DOCTYPE html>
<html lang="en" dir="ltr" xmlns="http://www.w3.org/1999/xhtml" xmlns:v="urn:schemas-microsoft-com:vml" xmlns:o="urn:schemas-microsoft-com:office:office">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="X-UA-Compatible" content="IE=edge">
<meta name="x-apple-disable-message-reformatting">
<meta name="format-detection" content="telephone=no,date=no,address=no,email=no,url=no">
<meta name="color-scheme" content="dark">
<meta name="supported-color-schemes" content="dark">
<title>${esc(f.subject)}</title>
<!--[if mso]><noscript><xml><o:OfficeDocumentSettings><o:PixelsPerInch>96</o:PixelsPerInch></o:OfficeDocumentSettings></xml></noscript><style>td,th,div,p,a,h1,span{font-family:Arial,sans-serif!important;}</style><![endif]-->
<style>
@font-face{font-family:'Sora';font-style:normal;font-weight:100 800;font-display:swap;src:url('${ctx.assets}/emails/fonts/sora.woff2') format('woff2');}
:root{color-scheme:dark;supported-color-schemes:dark;}
body{margin:0!important;padding:0!important;width:100%!important;background-color:${C.ground};-webkit-text-size-adjust:100%;-ms-text-size-adjust:100%;}
table{border-collapse:collapse;mso-table-lspace:0pt;mso-table-rspace:0pt;}
img{border:0;outline:none;text-decoration:none;-ms-interpolation-mode:bicubic;}
a[x-apple-data-detectors]{color:inherit!important;text-decoration:none!important;}
@media only screen and (max-width:599px){
.x-wrap{padding:${space[3]}px ${space[2]}px ${space[8]}px!important;}
.x-pad{padding-left:${space[5]}px!important;padding-right:${space[5]}px!important;}
.x-btn{width:100%!important;}
.x-btn a{display:block!important;text-align:center!important;}
}
</style>
</head>
<body style="margin:0;padding:0;background-color:${C.ground};" bgcolor="${C.ground}">
<div style="display:none;font-size:1px;line-height:1px;max-height:0;max-width:0;opacity:0;overflow:hidden;mso-hide:all;color:${C.ground};">${esc(f.preview)}${FILL}</div>
<table ${TABLE} width="100%" bgcolor="${C.ground}" style="background-color:${C.ground};">
<tr><td class="x-wrap" align="center" style="padding:${space[8]}px 0 ${space[10]}px;">
<!--[if mso]><table ${TABLE} width="600" align="center"><tr><td><![endif]-->
<table ${TABLE} width="100%" style="max-width:600px;margin:0 auto;">
<tr><td bgcolor="${C.panel}" style="background-color:${C.panel};border-radius:${radius.lg}px ${radius.lg}px 0 0;">
<table ${TABLE} width="100%">
<tr><td class="x-pad" style="padding:40px 40px 0;"><img src="${ctx.assets}/emails/logo.png" width="116" height="28" alt="${X.logoAlt}" style="display:block;border:0;${type("label")}color:${C.text};"></td></tr>
${blocks}
<tr><td style="padding-top:${S.section}px;font-size:0;line-height:0;">&nbsp;</td></tr>
</table>
</td></tr>
<tr><td><table ${TABLE} width="100%"><tr><td width="33%" height="4" bgcolor="${C.signal}" style="background-color:${C.signal};height:4px;font-size:0;line-height:0;">&nbsp;</td><td height="4" bgcolor="${C.pitch}" style="background-color:${C.pitch};height:4px;font-size:0;line-height:0;">&nbsp;</td></tr></table></td></tr>
<tr><td class="x-pad" style="padding:${space[8]}px 40px 0;">
<table ${TABLE}><tr><td width="32" valign="middle"><img src="${ctx.assets}/emails/app-icon.png" width="32" height="32" alt="" style="display:block;border:0;border-radius:${radius.xs}px;"></td><td valign="middle" style="padding-left:${space[3]}px;"><p style="${P}${type("label")}color:${C.text};">${X.brand}</p><p style="${caption}">${X.line}</p></td></tr></table>
<p style="margin:${S.group}px 0 0;${type("caption")}color:${C.muted};">${esc(f.why)}</p>
<p style="margin:${space[2]}px 0 0;${type("caption")}color:${C.muted};">${X.helpLine(helpLink)} · ${X.place}${unsub}</p>
</td></tr>
</table>
<!--[if mso]></td></tr></table><![endif]-->
</td></tr>
</table>
</body>
</html>`;
  const plain = [X.brand, ...f.parts.map((p) => p.text), "—", f.why, `${X.helpLine(X.help)} · ${X.place}`, f.unsubscribe ? `${X.unsubscribe}: ${f.unsubscribe}` : ""].filter(Boolean).join("\n\n");
  return { subject: f.subject, preview: f.preview, html, text: plain };
}
