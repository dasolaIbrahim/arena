// @arena/format: naira, time, date, distance and phone formatting (docs/07, brand book pp 20 and 56).
// Money arrives in kobo from the API. Times are written the way people say them: "7 pm", "7:30 pm".

/** ₦12,500 · kobo only when non-zero (₦6,437.50). ₦ before the number, no space. */
export function naira(kobo: number): string {
  const sign = kobo < 0 ? "-" : "";
  const abs = Math.abs(kobo);
  const whole = Math.floor(abs / 100);
  const rest = abs % 100;
  const base = `${sign}₦${whole.toLocaleString("en-NG")}`;
  return rest === 0 ? base : `${base}.${String(rest).padStart(2, "0")}`;
}

/** Symbol and amount apart, so the ₦ can be set smaller in display sizes (SYNTHESIS §4). */
export function nairaParts(kobo: number): { symbol: "₦"; amount: string } {
  const s = naira(kobo);
  return { symbol: "₦", amount: s.replace(/^-?₦/, "") };
}

function parts(hhmm: string): { h: number; m: number; suffix: "am" | "pm"; hour12: number } {
  const [h = 0, m = 0] = hhmm.split(":").map(Number);
  return { h, m, suffix: h >= 12 ? "pm" : "am", hour12: h % 12 === 0 ? 12 : h % 12 };
}

/** "7 pm" · "7:30 pm" · 12:00 → "midday", 00:00 → "midnight". Input "HH:MM", 24 h. */
export function time(hhmm: string): string {
  const { h, m, suffix, hour12 } = parts(hhmm);
  if (h === 12 && m === 0) return "midday";
  if (h === 0 && m === 0) return "midnight";
  return m === 0 ? `${hour12} ${suffix}` : `${hour12}:${String(m).padStart(2, "0")} ${suffix}`;
}

/** "7 pm to 8 pm" */
export function timeRange(start: string, end: string): string {
  return `${time(start)} to ${time(end)}`;
}

/** "7 pm" for slot chips, minutes dropped. */
export function hour(hhmm: string): string {
  const { suffix, hour12 } = parts(hhmm);
  return `${hour12} ${suffix}`;
}

const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"] as const;
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"] as const;
const dayName = (d: Date): string => DAYS[d.getDay()] ?? "";
const month = (d: Date): string => MONTHS[d.getMonth()] ?? "";

/** "Fri 18 Dec" for chips, cards and tickets. */
export function dateShort(d: Date): string {
  return `${dayName(d).slice(0, 3)} ${d.getDate()} ${month(d).slice(0, 3)}`;
}

/** "Friday 18 December" for confirmations and receipts. */
export function dateLong(d: Date): string {
  return `${dayName(d)} ${d.getDate()} ${month(d)}`;
}

/** "Thursday, 7 pm" the way a teammate says it. */
export function dayTime(d: Date, hhmm: string): string {
  return `${dayName(d)}, ${time(hhmm)}`;
}

/** 2.4 km under 10 km · 13 km from 10 km up · 640 m under 1 km (check-in only, pass metres). */
export function km(value: number): string {
  if (value >= 10) return `${Math.round(value)} km`;
  return `${value.toFixed(1)} km`;
}
export function metres(value: number): string {
  return `${Math.round(value)} m`;
}

/** 0803 123 4417 for display. */
export function phone(e164: string): string {
  const digits = e164.replace(/\D/g, "").replace(/^234/, "0");
  return digits.replace(/(\d{4})(\d{3})(\d{4})/, "$1 $2 $3");
}

// ── Instants from the API (ISO, UTC) shown in Lagos time. Lagos is UTC+1 all year, no daylight saving, so the
// result is the same on any device in any timezone.
const WAT = 60 * 60 * 1000;
const pad = (n: number) => String(n).padStart(2, "0");
const inLagos = (t: string | Date) => new Date((typeof t === "string" ? Date.parse(t) : t.getTime()) + WAT);
const lagosDayKey = (t: string | Date) => Math.floor(inLagos(t).getTime() / 86_400_000);

/** "19:00": the Lagos wall-clock time of an instant. */
export function lagosHHMM(iso: string): string {
  const d = inLagos(iso);
  return `${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}`;
}

/** "7 pm" from an ISO instant. */
export function clock(iso: string): string {
  return time(lagosHHMM(iso));
}

/** "7 pm to 8 pm" from two ISO instants. */
export function clockRange(start: string, end: string): string {
  return timeRange(lagosHHMM(start), lagosHHMM(end));
}

/** "Fri 19 Dec" for an ISO instant, on the Lagos calendar. */
export function day(iso: string): string {
  const d = inLagos(iso);
  return `${(DAYS[d.getUTCDay()] ?? "").slice(0, 3)} ${d.getUTCDate()} ${(MONTHS[d.getUTCMonth()] ?? "").slice(0, 3)}`;
}

/** "November" for a calendar month key ("2026-11"). */
export function monthName(ym: string): string {
  return MONTHS[Number(ym.slice(5, 7)) - 1] ?? "";
}

/** "Saturday" for an ISO instant, on the Lagos calendar (the posters: "Who takes it on Saturday"). */
export function weekday(iso: string): string {
  return DAYS[inLagos(iso).getUTCDay()] ?? "";
}

/** "19 Dec" for an ISO instant, on the Lagos calendar: where the weekday doesn't matter (when a strike clears). */
export function dayMonth(iso: string): string {
  const d = inLagos(iso);
  return `${d.getUTCDate()} ${(MONTHS[d.getUTCMonth()] ?? "").slice(0, 3)}`;
}

/** "Tonight" (today, from 5 pm) · "Today" · "Tomorrow" · "Fri 19 Dec" (docs/07: relative within 2 days). */
export function when(iso: string, now: Date = new Date()): string {
  const diff = lagosDayKey(iso) - lagosDayKey(now);
  if (diff === 0) return inLagos(iso).getUTCHours() >= 17 ? "Tonight" : "Today";
  if (diff === 1) return "Tomorrow";
  return day(iso);
}

/** "9:41" for the hold timer and check-in windows; never below "0:00". */
export function countdown(ms: number): string {
  const s = Math.max(0, Math.ceil(ms / 1000));
  return `${Math.floor(s / 60)}:${pad(s % 60)}`;
}

/** "₦12,500/hr" */
export function perHour(kobo: number): string {
  return `${naira(kobo)}/hr`;
}

/** "Pitch A · Legends Court" at a venue with several arenas; "The Cage" when the arena is the venue (docs/14). */
export function arenaName(a: { name: string; venueName?: string }): string {
  return a.venueName ? `${a.name} · ${a.venueName}` : a.name;
}

/** "4.8" */
export function rating(avg: number): string {
  return avg.toFixed(1);
}
