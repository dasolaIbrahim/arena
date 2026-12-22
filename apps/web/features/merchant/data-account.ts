// The account side of the dashboard (batch 5b): W13 Verified badge, W14 Analytics, W16 Settings & support.
// TODO(api): the ApiClient has no owner endpoints yet. The backend must add these, and this file then becomes thin calls
// on `api().merchant` (proposed paths, to go into HANDOFF.md §3 with data.ts's list):
//   GET    /merchant/badge                                   badge(): verification state, the badge and its validity, payments
//   POST   /merchant/badge/renew                             renewBadge()            (Paystack; extends a year from the current end)
//   POST   /merchant/badge  {nin}                            getVerified(nin)        (Paystack; the NIN goes to review)
//   POST   /merchant/verification  {nin}                     resubmitNin(nin)        (after a rejection; no second payment)
//   PATCH  /merchant/badge  {autoRenew}                      setAutoRenew(on)
//   GET    /merchant/analytics?days=7|30|90[&arena=id]       analytics(days, arena): fill by arena × weekday × hour, revenue by
//                                                                              day, no-shows, booking sources, top players
//   GET    /merchant/analytics.csv?days=7|30|90[&arena=id]   analyticsCsv(days, arena)
//   GET    /merchant/settings                                settings(): business, contacts, sign-in, devices, email audience, support thread
//   PUT    /merchant/business                                saveBusiness(b)
//   POST   /merchant/contacts  (PUT /:id, DELETE /:id)       saveContact(c) · removeContact(id) · restoreContact(c, at)
//   POST   /merchant/sign-in/phone  {phone}                  sendPhoneCode(phone)    (texts a 6-digit code to the new number)
//   POST   /merchant/sign-in/phone/verify  {code}            confirmPhoneCode(code)
//   DELETE /merchant/sessions/:id  (DELETE /merchant/sessions?others=1)   signOutDevice(id) · signOutOthers()
//   POST   /merchant/imports/check  (multipart CSV)          checkCsv(name, text):   rows ready and row errors; nothing is saved
//   POST   /merchant/imports  {rows}                         importBookings(rows)    (today through data.ts addOfflineBooking, one call a row)
//   POST   /merchant/emails/test  · POST /merchant/emails  · DELETE /merchant/emails/:id (undo window)
//   GET/POST /merchant/support                               the thread with ARENA; realtime "merchant:<ownerId>" should carry support.reply
// Until then this module serves @arena/mocks fixtures with the mock client's latency and scenarios, kept in memory for the
// session. Dev only: `?badge=expired` opens the badge screen on a badge that ran out 12 days ago.
import { useQuery } from "@tanstack/react-query";
import { ApiError, type BookingSource, type Money } from "@arena/api";
import {
  ANALYTICS, BADGE, OWNER_ARENAS, OWNER_TOURNAMENTS, SETTINGS, bookingsOn, dayFrom, is, showcase,
  type Contact, type RejectReason, type SupportMessage,
} from "@arena/mocks";
import { queryClient } from "@/lib/query";
import { addOfflineBooking, availability } from "./data";

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
/** Latency and the network scenarios, as data.ts does them. Writes land offline, marked `queued`; payments never do. */
async function net<T>(fn: () => T, write = false): Promise<T> {
  await wait(is("slow_network") ? 3000 + Math.random() * 2000 : 250 + Math.random() * 400);
  if (is("server_error")) throw new ApiError("server_error");
  if (is("offline") && !write) throw new ApiError("offline");
  return fn();
}
const empty = () => is("empty_everything");
const kobo = (amount: number): Money => ({ amount, currency: "NGN" });
const NOW = () => showcase.NOW.getTime();
const iso = (t: number) => new Date(t).toISOString();
const YEAR = 365 * 864e5;
const devParam = (k: string) => (typeof location === "undefined" ? null : new URLSearchParams(location.search).get(k));

// ── Session state (the mock's database for these three screens)
export interface BadgePayment { id: string; at: string; amount: Money; reference: string; kind: "new" | "renewal" }
export interface BadgeTerm { since: string; validTill: string; autoRenew: boolean; card: { brand: string; last4: string } }
const CARD = { brand: "Visa", last4: "4081" };
const acct = {
  ready: false,
  badge: { since: BADGE.since, validTill: BADGE.validTill, autoRenew: BADGE.autoRenew, card: CARD } as BadgeTerm | null,
  payments: [{ id: "bdp_1", at: BADGE.since, amount: BADGE.price, reference: "PSK-7H2Q9W", kind: "new" }] as BadgePayment[],
  /** A NIN sent in this session (a new badge, or a fix after a rejection): the screen shows it in review. */
  review: null as null | { at: string },
  business: { ...SETTINGS.business },
  contacts: SETTINGS.contacts.map((c) => ({ ...c })) as Contact[],
  phone: SETTINGS.security.phone,
  pendingPhone: null as string | null,
  devices: SETTINGS.security.devices.map((d) => ({ ...d })),
  lastEmail: { at: SETTINGS.marketing.lastSentAt, subject: "Christmas week: evening slots open" } as { at: string; subject: string } | null,
  support: SETTINGS.support.map((m) => ({ ...m })) as Array<SupportMessage & { queued?: boolean }>,
  replyPending: false,
};
function init() {
  if (acct.ready) return;
  acct.ready = true;
  if (devParam("badge") === "expired") {
    acct.badge = { since: iso(Date.parse(dayFrom(-377)) + 11 * 36e5), validTill: iso(Date.parse(dayFrom(-12)) + 11 * 36e5), autoRenew: false, card: CARD };
    acct.payments = [{ id: "bdp_1", at: acct.badge.since, amount: BADGE.price, reference: "PSK-3M8C1T", kind: "new" }];
  }
}
let seq = 0;
const ref = () => `PSK-${(Date.now() + ++seq).toString(36).toUpperCase().slice(-6)}`;

// ── W13 Verified badge
export type BadgeStatus = "active" | "expired" | "pending" | "rejected" | "none";
export interface BadgeView {
  status: BadgeStatus;
  price: Money;
  badge: BadgeTerm | null;
  submittedAt?: string;
  reason?: RejectReason;
  /** The arenas that carry (or would carry) the Verified mark. */
  arenas: string[];
  /** Tournaments published this year without ARENA's review. */
  tournamentsLive: number;
  payments: BadgePayment[];
}
export async function badge(): Promise<BadgeView> {
  return net(() => {
    init();
    const arenas = empty() ? [] : OWNER_ARENAS.map((a) => a.name);
    const base = { price: BADGE.price, arenas, tournamentsLive: empty() ? 0 : OWNER_TOURNAMENTS.filter((t) => ["published", "live", "finished"].includes(t.ownerStatus)).length };
    const sessionPaid = acct.payments.filter((p) => p.id.startsWith("bdp_s"));
    if (acct.review && (is("merchant_unverified") || is("merchant_rejected") || empty())) {
      return { ...base, status: "pending", badge: null, submittedAt: acct.review.at, payments: sessionPaid.length ? sessionPaid : [{ id: "bdp_r", at: iso(NOW() - 2 * 864e5), amount: BADGE.price, reference: "PSK-9KQ2LD", kind: "new" }] };
    }
    if (is("merchant_unverified") || empty()) return { ...base, status: "none", badge: null, payments: [] };
    if (is("merchant_pending")) return { ...base, status: "pending", badge: null, submittedAt: showcase.at(showcase.TODAY, "09:12"), payments: [{ id: "bdp_p", at: showcase.at(showcase.TODAY, "09:10"), amount: BADGE.price, reference: "PSK-4XW7RB", kind: "new" }] };
    if (is("merchant_rejected")) return { ...base, status: "rejected", badge: null, reason: "nin_mismatch", submittedAt: iso(NOW() - 2 * 864e5), payments: [{ id: "bdp_r", at: iso(NOW() - 2 * 864e5 - 6e5), amount: BADGE.price, reference: "PSK-9KQ2LD", kind: "new" }] };
    const b = acct.badge;
    if (!b) return { ...base, status: "none", badge: null, payments: [] };
    return { ...base, status: Date.parse(b.validTill) > NOW() ? "active" : "expired", badge: { ...b }, payments: [...acct.payments].sort((x, y) => y.at.localeCompare(x.at)) };
  });
}

/** Pay for another year through Paystack. A live badge extends from its end date; a lapsed one starts today. */
export async function renewBadge(): Promise<BadgeTerm> {
  return net(() => {
    if (is("payment_failed")) throw new ApiError("payment_failed");
    init();
    const b = acct.badge ?? { since: iso(NOW()), validTill: iso(NOW()), autoRenew: true, card: CARD };
    const from = Math.max(NOW(), Date.parse(b.validTill));
    acct.badge = { ...b, since: Date.parse(b.validTill) < NOW() ? iso(NOW()) : b.since, validTill: iso(from + YEAR) };
    acct.payments.push({ id: `bdp_s${++seq}`, at: iso(NOW()), amount: BADGE.price, reference: ref(), kind: "renewal" });
    return { ...acct.badge };
  });
}
/** A new owner: the NIN goes to review and the year is paid now; it starts the day ARENA approves. */
export async function getVerified(nin: string) {
  return net(() => {
    if (!/^\d{11}$/.test(nin)) throw new ApiError("server_error");
    if (is("payment_failed")) throw new ApiError("payment_failed");
    acct.review = { at: iso(NOW()) };
    acct.payments.push({ id: `bdp_s${++seq}`, at: iso(NOW()), amount: BADGE.price, reference: ref(), kind: "new" });
    return { ...acct.review };
  });
}
/** After a rejection: a corrected NIN goes back to review. The year is already paid. */
export async function resubmitNin(nin: string) {
  return net(() => {
    if (!/^\d{11}$/.test(nin)) throw new ApiError("server_error");
    acct.review = { at: iso(NOW()) };
    return { ...acct.review };
  });
}
export async function setAutoRenew(on: boolean) {
  return net(() => {
    init();
    if (acct.badge) acct.badge = { ...acct.badge, autoRenew: on };
    return on;
  }, true);
}

// ── W14 Analytics
export type Range = 7 | 30 | 90;
export const RANGES: Range[] = [7, 30, 90];
/** Columns of the heatmap: one per hour from 6 am, the last starting 10 pm. */
export const HOURS = Array.from({ length: 17 }, (_, i) => 6 + i);
/** Rows, Monday first (0 Sun … 6 Sat). */
export const WEEK = [1, 2, 3, 4, 5, 6, 0];
export interface FillRow { weekday: number; cells: Array<number | null> }
export interface AnalyticsView {
  range: Range;
  fill: Array<{ arenaId: string; name: string; rows: FillRow[] }>;
  revenue: { days: Array<{ date: string; amount: Money }>; total: Money; previous: Money | null };
  noShow: { rate: number; count: number; previousRate: number | null; weekly: number[] };
  sources: Array<{ source: BookingSource; count: number }>;
  players: Array<{ name: string; games: number; spent: Money }>;
}
const scale = (n: number, range: Range) => Math.max(1, Math.round((n * range) / 30));
export async function analytics(range: Range, arenaId: string | null = null): Promise<AnalyticsView> {
  const [hours, view] = await Promise.all([
    availability(),
    net(() => {
      if (empty()) return null;
      const days = ANALYTICS.revenue.slice(-range);
      const prev = ANALYTICS.revenue.length >= range * 2 ? ANALYTICS.revenue.slice(-range * 2, -range) : null;
      const sum = (xs: typeof days) => xs.reduce((t, d) => t + d.amount.amount, 0);
      const weeks = ANALYTICS.noShow.weekly;
      const take = Math.max(1, Math.round(range / 7));
      const recent = weeks.slice(-take);
      const before = weeks.length >= take * 2 ? weeks.slice(-take * 2, -take) : null;
      const avg = (xs: number[]) => xs.reduce((t, x) => t + x, 0) / xs.length / 100;
      const sources = (Object.entries(ANALYTICS.sources) as Array<[BookingSource, number]>).map(([source, n]) => ({ source, count: scale(n, range) })).sort((a, b) => b.count - a.count);
      const booked = sources.reduce((t, s) => t + s.count, 0);
      return {
        range,
        revenue: { days: days.map((d) => ({ date: d.date, amount: { ...d.amount } })), total: kobo(sum(days)), previous: prev ? kobo(sum(prev)) : null },
        noShow: { rate: range === 30 ? ANALYTICS.noShow.rate : avg(recent), count: range === 30 ? ANALYTICS.noShow.count : Math.max(1, Math.round(booked * avg(recent))), previousRate: before ? avg(before) : null, weekly: [...weeks] },
        sources,
        players: ANALYTICS.topPlayers.map((p) => {
          const games = scale(p.games, range);
          return { name: p.name, games, spent: kobo(Math.round(p.spent.amount / p.games) * games) };
        }),
      };
    }),
  ]);
  if (!view) return { range, fill: [], revenue: { days: [], total: kobo(0), previous: null }, noShow: { rate: 0, count: 0, previousRate: null, weekly: [] }, sources: [], players: [] };
  const all = OWNER_ARENAS.map((a) => {
    const av = hours.find((h) => h.arenaId === a.id);
    const open = (wd: number, h: number) => {
      const t0 = h * 60, t1 = t0 + 60;
      const inOpen = av?.weekly.some((w) => w.day === wd && w.kind === "open" && w.start <= t0 && w.end >= t1);
      const blocked = av?.weekly.some((w) => w.day === wd && w.kind === "blocked" && w.start < t1 && w.end > t0);
      return !!inOpen && !blocked;
    };
    // A small, steady wobble per period, so a different range reads as a different measurement.
    const wobble = (wd: number, h: number) => (((wd * 31 + h * 7 + range) % 5) - 2) / 100;
    return {
      arenaId: a.id,
      name: a.name,
      rows: WEEK.map((wd) => ({ weekday: wd, cells: HOURS.map((h) => (open(wd, h) ? Math.max(0, Math.min(1, Math.round((ANALYTICS.fill(a.id, wd, h) + wobble(wd, h)) * 100) / 100)) : null)) })),
    };
  });
  const fill = arenaId ? all.filter((f) => f.arenaId === arenaId) : all;
  if (!arenaId || fill.length === 0) return { ...view, fill: all };
  // One arena: the fixtures are venue totals, so the mock takes the arena's share of booked hours. The API answers this itself.
  const booked = (fs: typeof all) => fs.reduce((t, f) => t + f.rows.reduce((u, r) => u + r.cells.reduce<number>((v, c) => v + (c ?? 0), 0), 0), 0);
  const share = booked(fill) / Math.max(1e-9, booked(all));
  const part = (m: Money) => kobo(Math.round((m.amount * share) / 5000) * 5000);
  const count = (n: number) => Math.max(1, Math.round(n * share));
  return {
    ...view,
    fill,
    revenue: { days: view.revenue.days.map((d) => ({ date: d.date, amount: part(d.amount) })), total: kobo(view.revenue.days.reduce((t, d) => t + part(d.amount).amount, 0)), previous: view.revenue.previous && part(view.revenue.previous) },
    noShow: { ...view.noShow, count: count(view.noShow.count) },
    sources: view.sources.map((x) => ({ ...x, count: count(x.count) })),
    players: view.players.map((p) => {
      const games = count(p.games);
      return { ...p, games, spent: kobo(Math.round(p.spent.amount / p.games) * games) };
    }),
  };
}

/** Everything on the page as one CSV, for the owner's accountant or a spreadsheet. */
export async function analyticsCsv(range: Range, arenaId: string | null = null): Promise<string> {
  const a = await analytics(range, arenaId);
  const rows: string[][] = [["metric", "arena", "day", "hour", "value"]];
  a.revenue.days.forEach((d) => rows.push(["revenue_kobo", "", d.date, "", String(d.amount.amount)]));
  a.fill.forEach((f) => f.rows.forEach((r) => r.cells.forEach((v, i) => rows.push(["fill_rate", f.name, ["sun", "mon", "tue", "wed", "thu", "fri", "sat"][r.weekday]!, `${String(HOURS[i]).padStart(2, "0")}:00`, v === null ? "closed" : String(v)]))));
  rows.push(["no_show_rate", "", "", "", String(a.noShow.rate)], ["no_shows", "", "", "", String(a.noShow.count)]);
  a.sources.forEach((s) => rows.push([`bookings_${s.source}`, "", "", "", String(s.count)]));
  a.players.forEach((p) => rows.push(["top_player_games", "", "", "", `${p.name.replace(/,/g, " ")}: ${p.games}`]));
  return rows.map((r) => r.join(",")).join("\n");
}

// ── W16 Settings & support
export interface Business { name: string; legalName: string; rcNumber: string; address: string }
export interface Device { id: string; name: string; lastSeen: string; current: boolean }
export interface SettingsView {
  business: Business;
  contacts: Contact[];
  phone: string;
  devices: Device[];
  csvColumns: string[];
  marketing: { audience: number; lastSent: { at: string; subject: string } | null; nextAt: string | null; testTo: string };
  support: Array<SupportMessage & { queued?: boolean }>;
  replyPending: boolean;
}
const WEEK_MS = 7 * 864e5;
export async function settings(): Promise<SettingsView> {
  return net(() => {
    const owner = acct.contacts.find((c) => c.role === "owner");
    const last = empty() ? null : acct.lastEmail;
    const next = last && Date.parse(last.at) + WEEK_MS > NOW() ? iso(Date.parse(last.at) + WEEK_MS) : null;
    return {
      business: empty() ? { name: "", legalName: "", rcNumber: "", address: "" } : { ...acct.business },
      contacts: (empty() ? acct.contacts.filter((c) => c.role === "owner") : acct.contacts).map((c) => ({ ...c })),
      phone: acct.phone,
      devices: acct.devices.map((d) => ({ ...d })),
      csvColumns: [...SETTINGS.csv.columns],
      marketing: { audience: empty() ? 0 : SETTINGS.marketing.audience, lastSent: last ? { ...last } : null, nextAt: next, testTo: owner?.email ?? "" },
      support: empty() ? [] : acct.support.map((m) => ({ ...m })),
      replyPending: acct.replyPending,
    };
  });
}

export async function saveBusiness(next: Business): Promise<{ saved: Business; was: Business }> {
  return net(() => {
    const was = { ...acct.business };
    acct.business = { ...next };
    return { saved: { ...next }, was };
  }, true);
}

export async function saveContact(c: Omit<Contact, "id"> & { id?: string }): Promise<Contact> {
  return net(() => {
    if (c.id) {
      const i = acct.contacts.findIndex((x) => x.id === c.id);
      if (i < 0) throw new ApiError("not_found");
      acct.contacts[i] = { ...acct.contacts[i]!, ...c, id: c.id };
      return { ...acct.contacts[i]! };
    }
    const added: Contact = { ...c, id: `ct_s${++seq}` };
    acct.contacts.push(added);
    return { ...added };
  }, true);
}
export async function removeContact(id: string): Promise<{ contact: Contact; at: number }> {
  return net(() => {
    const at = acct.contacts.findIndex((x) => x.id === id);
    const contact = acct.contacts[at];
    if (!contact) throw new ApiError("not_found");
    acct.contacts.splice(at, 1);
    return { contact: { ...contact }, at };
  }, true);
}
export async function restoreContact(contact: Contact, at: number) {
  return net(() => { acct.contacts.splice(Math.min(at, acct.contacts.length), 0, { ...contact }); return contact.id; }, true);
}

/** Nigerian mobile numbers: 0803 123 4567 or +234 803 123 4567. Returns E.164 or null. */
export function toE164(raw: string): string | null {
  const d = raw.replace(/\D/g, "");
  if (/^0[789][01]\d{8}$/.test(d)) return `+234${d.slice(1)}`;
  if (/^234[789][01]\d{8}$/.test(d)) return `+${d}`;
  if (/^[789][01]\d{8}$/.test(d)) return `+234${d}`;
  return null;
}
export async function sendPhoneCode(phone: string) {
  return net(() => {
    const e = toE164(phone);
    if (!e) throw new ApiError("server_error");
    acct.pendingPhone = e;
    return e;
  });
}
/** Any six digits sign the number in on the demo (owner, 20 Dec); `otp_wrong` makes every code wrong. */
export async function confirmPhoneCode(code: string) {
  return net(() => {
    if (is("otp_wrong") || !/^\d{6}$/.test(code)) throw new ApiError("otp_wrong");
    if (!acct.pendingPhone) throw new ApiError("not_found");
    acct.phone = acct.pendingPhone;
    acct.pendingPhone = null;
    return acct.phone;
  });
}
export async function signOutDevice(id: string) {
  return net(() => { const d = acct.devices.find((x) => x.id === id); acct.devices = acct.devices.filter((x) => x.id !== id || x.current); return d?.name ?? ""; });
}
export async function signOutOthers() {
  return net(() => { const n = acct.devices.filter((d) => !d.current).length; acct.devices = acct.devices.filter((d) => d.current); return n; });
}

// CSV upload: the server reads the file and answers with the rows it can import and the ones to fix. Nothing is saved
// until the owner imports.
export interface CsvRow { row: number; arenaId: string; arena: string; date: string; hhmm: string; hours: number; player: string; phone: string; source: BookingSource; paid: boolean }
export type CsvProblem = "arena" | "date" | "start" | "hours" | "player" | "phone" | "source" | "paid" | "taken";
export interface CsvError { row: number; problem: CsvProblem; arena?: string; hhmm?: string }
export type CsvCheck =
  | { ok: true; file: string; ready: CsvRow[]; errors: CsvError[] }
  | { ok: false; file: string; problem: "type" | "empty" | "columns"; missing?: string[] };
export const CSV_COLUMNS = SETTINGS.csv.columns;
const SOURCE_WORDS: Record<string, BookingSource> = { offline: "offline", phone: "offline", whatsapp: "offline", walk_in: "walk_in", "walk-in": "walk_in", walkin: "walk_in", payment_link: "payment_link", "payment link": "payment_link", link: "payment_link" };
export async function checkCsv(file: string, text: string): Promise<CsvCheck> {
  return net(() => {
    if (!/\.csv$/i.test(file)) return { ok: false, file, problem: "type" };
    const all = text.replace(/^\uFEFF/, "").split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    if (all.length < 2) return { ok: false, file, problem: "empty" };
    const head = all[0]!.split(",").map((h) => h.trim().toLowerCase());
    const missing = CSV_COLUMNS.filter((c) => !head.includes(c));
    if (missing.length) return { ok: false, file, problem: "columns", missing };
    const col = (cells: string[], name: string) => (cells[head.indexOf(name)] ?? "").trim();
    const ready: CsvRow[] = [];
    const errors: CsvError[] = [];
    const seen = new Set<string>();
    all.slice(1).forEach((line, i) => {
      const row = i + 2;
      const cells = line.split(",");
      const arenaName = col(cells, "arena");
      const arena = OWNER_ARENAS.find((a) => a.name.toLowerCase() === arenaName.toLowerCase());
      const rawDate = col(cells, "date");
      const dm = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(rawDate);
      const date = dm ? `${dm[3]}-${dm[2]!.padStart(2, "0")}-${dm[1]!.padStart(2, "0")}` : rawDate;
      const start = col(cells, "start");
      const hhmm = /^\d{1,2}:\d{2}$/.test(start) ? start.padStart(5, "0") : "";
      const hours = Number(col(cells, "hours"));
      const player = col(cells, "player");
      const phone = toE164(col(cells, "phone"));
      const source = SOURCE_WORDS[col(cells, "source").toLowerCase()];
      const paidWord = col(cells, "paid").toLowerCase();
      const key = `${arena?.id}_${date}_${hhmm}`;
      const fail = (problem: CsvProblem, more?: Partial<CsvError>) => { errors.push({ row, problem, ...more }); };
      if (!arena) return fail("arena", { arena: arenaName });
      if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(Date.parse(date))) return fail("date");
      if (!hhmm || Number(hhmm.slice(0, 2)) > 23) return fail("start");
      if (!Number.isInteger(hours) || hours < 1 || hours > 4) return fail("hours");
      if (!player) return fail("player");
      if (!phone) return fail("phone");
      if (!source) return fail("source");
      if (!["yes", "no", "y", "n", "true", "false"].includes(paidWord)) return fail("paid");
      const startsAt = Date.parse(showcase.at(date, hhmm));
      const clash = seen.has(key) || bookingsOn(date).some((b) => b.arena.id === arena.id && b.status !== "cancelled" && Date.parse(b.start) < startsAt + hours * 36e5 && Date.parse(b.end) > startsAt);
      if (clash) return fail("taken", { arena: arena.name, hhmm });
      seen.add(key);
      ready.push({ row, arenaId: arena.id, arena: arena.name, date, hhmm, hours, player, phone, source, paid: ["yes", "y", "true"].includes(paidWord) });
    });
    return { ok: true, file, ready, errors };
  });
}
/** Each ready row becomes an offline booking on the calendar (data.ts), so the slot is blocked for players. */
export async function importBookings(rows: CsvRow[]) {
  const made = await Promise.all(rows.map((r) => addOfflineBooking({ arenaId: r.arenaId, date: r.date, hhmm: r.hhmm, hours: r.hours, name: r.player, phone: r.phone, paid: r.paid })));
  return made.length;
}
/** The template: the columns and two sample rows, dated this week. */
export function csvTemplate(): string {
  const a = OWNER_ARENAS[0]?.name ?? "Pitch A";
  const b = OWNER_ARENAS[1]?.name ?? a;
  return [CSV_COLUMNS.join(","), `${a},${dayFrom(2)},18:00,1,Tunde Alabi,08031234567,offline,no`, `${b},${dayFrom(3)},20:00,2,Yaba Ballers,08097654321,walk_in,yes`].join("\n");
}

export async function sendTestEmail(subject: string, body: string) {
  return net(() => { if (!subject.trim() || !body.trim()) throw new ApiError("server_error"); return acct.contacts.find((c) => c.role === "owner")?.email ?? ""; });
}
/** Sends to every past player who said yes to email. Undo within the toast's six seconds takes it back. */
export async function sendEmail(subject: string) {
  return net(() => {
    const was = acct.lastEmail;
    acct.lastEmail = { at: iso(NOW()), subject };
    return { audience: SETTINGS.marketing.audience, was };
  });
}
export async function cancelEmail(was: { at: string; subject: string } | null) {
  return net(() => { acct.lastEmail = was; return true; }, true);
}

export async function sendSupport(text: string, reply: string) {
  return net(() => {
    const m: SupportMessage & { queued?: boolean } = { id: `sp_s${++seq}`, from: "you", at: iso(Date.now()), text: text.trim(), ...(is("offline") ? { queued: true } : {}) };
    acct.support.push(m);
    if (!is("offline") && !acct.replyPending) {
      acct.replyPending = true;
      setTimeout(() => {
        acct.replyPending = false;
        acct.support.push({ id: `sp_s${++seq}`, from: "admin", at: iso(Date.now()), text: reply });
        void queryClient.invalidateQueries({ queryKey: ak.settings });
      }, 2600);
    }
    return m;
  }, true);
}

// ── Query hooks (under the dashboard's "m" key, so the shell's scenario refresh and useOwnerAction reach them)
export const ak = {
  badge: ["m", "acct", "badge"] as const,
  analytics: (range: Range, arenaId: string | null) => ["m", "acct", "analytics", range, arenaId ?? "all"] as const,
  settings: ["m", "acct", "settings"] as const,
};
export const useBadge = () => useQuery({ queryKey: ak.badge, queryFn: badge });
export const useAnalytics = (range: Range, arenaId: string | null) => useQuery({ queryKey: ak.analytics(range, arenaId), queryFn: () => analytics(range, arenaId), placeholderData: (prev) => prev });
export const useSettings = () => useQuery({ queryKey: ak.settings, queryFn: settings });
