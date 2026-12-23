// TODO(api): the ApiClient (packages/api/src/client.ts) has no admin endpoints yet. The backend must add these, and this
// file then becomes thin calls on `api().admin` (HANDOFF.md §3, Admin, lists them with their shapes):
//   POST   /admin/auth/google  {idToken}                          signInWithWorkspace(): the team member, or `not_on_team`
//   GET    /admin/me                                              me()
//   GET    /admin/overview                                        overview(): queue counts, bookings today, payment alerts, health, today's decisions
//   GET    /admin/moderation?state=waiting|decided                moderation()
//   POST   /admin/moderation/decide {ids, outcome, reason, note}  decideModeration(ids, outcome, reason, note)   (approve · delete · ban, one or many)
//   DELETE /admin/moderation/decide {ids}                         undoModeration(ids)                           (inside the toast window)
//   GET    /admin/disputes?state=open|decided                     disputes()
//   POST   /admin/disputes/:id/decide {outcome, reason, note}     decideDispute(id, outcome, reason, note)      (uphold · remove)
//   POST   /admin/disputes/:id/escalate {note}                    escalateDispute(id, note)
//   GET    /admin/payments/transactions?from&to&venue&state       transactions()  (the mock sends all; the screen filters)
//   GET    /admin/payments/payouts                                payoutReports()        the daily payout runs, one a day, date and what each pays
//   GET    /admin/payments/escrow                                 escrowHeld()           what players have paid for games not yet played
//   POST   /admin/payments/:id/resolve {how, reason, note}        resolveTransaction(id, how, reason, note)    (refunded · matched · written_off)
//   POST   /admin/payments/:id/replay-webhook                     replayWebhook(id)
//   GET    /admin/people?q=                                       people(q)       (empty q: the standing-to-watch list)
//   GET    /admin/people/:id                                      person(id)
//   POST   /admin/people/:id/suspend {reason, note}  (+ DELETE)   suspendPerson(id, reason, note) · liftSuspension(id)
//   POST   /admin/arenas/:id/suspend {reason, note}  (+ DELETE)   suspendArena(personId, arenaId, reason, note) · restoreArena(personId, arenaId)
//   GET    /admin/reports/daily?date=YYYY-MM-DD                   dailyReport()
//   GET    /admin/reports?metric&dimension&from&to                customReport(metric, dimension, range)
//   GET    /admin/reports/schedules · PATCH …/:id {paused}        schedules() · setSchedulePaused(id, paused)
//   GET    /admin/health                                          (part of overview() here)
// Every write is stamped server-side with the admin and the time; the mock stamps it here (`stamp`). Until then this
// module serves @arena/mocks fixtures with the mock client's latency and network scenarios, kept in memory for the
// session so a decision on one screen shows on the next. Offline, reads fail with `offline` (the screens keep what they
// had and say so) and writes fail too: a decision must reach the server.
import { useMutation, useQuery } from "@tanstack/react-query";
import { ApiError, type Money } from "@arena/api";
import {
  ADMINS, ADMIN_ME, BOOKINGS_TODAY, DAILY_REPORT, DISPUTES, ESCROW_HELD, HEALTH_INCIDENT, HEALTH_OK, MODERATION, PAYOUT_REPORTS, PEOPLE, SCHEDULED_REPORTS, TRANSACTIONS,
  buildReport, is, showcase,
  type AdminUser, type DailyReport, type Decision, type DisputeCase, type DisputeOutcome, type HealthRow, type ModItem, type ModOutcome, type PaystackTx,
  type PayoutReport, type Person, type ReportDimension, type ReportMetric, type ReportRange, type ReportRow, type Resolution, type ScheduledReport,
} from "@arena/mocks";
import { queryClient } from "@/lib/query";
import { readSession, writeSession } from "./session";

// ── The clock. Pinned to the showcase evening (5:20 pm Lagos) like the dashboard's, so the fixtures' "today" holds;
// decisions are stamped from that moment on, moving with real time, so two minutes in reads 5:22 pm.
const loadedAt = Date.now();
export const PINNED_NOW = showcase.NOW.getTime();
export const nowIso = () => new Date(PINNED_NOW + (Date.now() - loadedAt)).toISOString();

export class AdminError extends Error {
  constructor(readonly reason: "not_on_team") { super(reason); }
}

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
/** Latency and the network scenarios, as the mock client does them. */
async function net<T>(fn: () => T): Promise<T> {
  await wait(is("slow_network") ? 3000 + Math.random() * 2000 : 250 + Math.random() * 400);
  if (is("server_error")) throw new ApiError("server_error");
  if (is("offline")) throw new ApiError("offline");
  return fn();
}
/** A quiet day: every queue is clear. */
const quiet = () => is("admin_quiet") || is("empty_everything");
/** Nothing at all: no bookings, no people, no transactions. */
const nothing = () => is("empty_everything");
const clone = <T,>(x: T): T => structuredClone(x);

// ── Session state (the mock's database)
export type ActivityWhat = "approved" | "deleted" | "banned" | "upheld" | "removed" | "escalated" | "refunded" | "matched" | "written_off" | "suspended" | "restored";
export type ActivityKind = "moderation" | "dispute" | "transaction" | "person";
/** One line of the activity feed: what was decided, about what, by whom and when. */
export interface Activity { id: string; at: string; by: string; what: ActivityWhat; subject: string; kind: ActivityKind; caseId: string }

function seedLog(): Activity[] {
  const out: Activity[] = [];
  for (const m of MODERATION) if (m.decision) out.push({ id: `act_${m.id}`, at: m.decision.at, by: m.decision.by, what: m.decision.outcome, subject: m.decision.outcome === "banned" ? m.user.name : m.id, kind: "moderation", caseId: m.id });
  for (const d of DISPUTES) if (d.decision) out.push({ id: `act_${d.id}`, at: d.decision.at, by: d.decision.by, what: d.decision.outcome, subject: `${d.id} · ${d.player.name}`, kind: "dispute", caseId: d.id });
  for (const t of TRANSACTIONS) if (t.resolution) out.push({ id: `act_${t.id}`, at: t.resolution.at, by: t.resolution.by, what: t.resolution.how, subject: t.reference, kind: "transaction", caseId: t.id });
  for (const p of PEOPLE) {
    if (p.standing.suspended) out.push({ id: `act_${p.id}`, at: p.standing.suspended.at, by: p.standing.suspended.by, what: "suspended", subject: p.name, kind: "person", caseId: p.id });
    for (const a of p.arenas ?? []) if (a.decision) out.push({ id: `act_${a.id}`, at: a.decision.at, by: a.decision.by, what: "suspended", subject: `${a.venue} · ${a.name}`, kind: "person", caseId: p.id });
  }
  return out.sort((x, y) => y.at.localeCompare(x.at));
}

const state = {
  moderation: MODERATION.map(clone),
  disputes: DISPUTES.map(clone),
  transactions: TRANSACTIONS.map(clone),
  people: PEOPLE.map(clone),
  schedules: SCHEDULED_REPORTS.map(clone),
  log: seedLog(),
};
let actSeq = 0;
const log = (what: ActivityWhat, subject: string, kind: ActivityKind, caseId: string, d: Decision) => {
  state.log.unshift({ id: `act_s${++actSeq}`, at: d.at, by: d.by, what, subject, kind, caseId });
};
const unlog = (caseId: string) => { state.log = state.log.filter((a) => !(a.caseId === caseId && a.id.startsWith("act_s"))); };

// ── Who is signed in
const firstName = (n: string) => n.split(" ")[0] ?? n;
export function me(): AdminUser {
  const s = readSession();
  return ADMINS.find((a) => a.id === s?.adminId) ?? ADMIN_ME;
}
/** Who and when, on every decision. */
const stamp = (reason?: string, note?: string): Decision => ({ by: firstName(me().name), at: nowIso(), reason: reason || undefined, note: note?.trim() || undefined });

export async function signInWithWorkspace(): Promise<AdminUser> {
  return net(() => {
    if (is("admin_not_on_team")) throw new AdminError("not_on_team");
    writeSession({ adminId: ADMIN_ME.id, at: nowIso() });
    return ADMIN_ME;
  });
}
export function signOut(): void {
  writeSession(null);
  queryClient.removeQueries({ queryKey: ak.all });
}

// ── A02 Overview
export interface AdminOverview {
  queues: { moderation: number; disputes: number; oldestModeration?: string; oldestDispute?: string };
  bookingsToday: { count: number; live: number; delta: number };
  payments: { failedWebhooks: number; mismatches: number };
  health: readonly HealthRow[];
  /** Today's decisions across the queues, newest first. */
  recent: Activity[];
}
const lagosDate = (iso: string) => new Date(Date.parse(iso) + 36e5).toISOString().slice(0, 10);
const waitingModeration = () => (quiet() ? [] : state.moderation.filter((m) => !m.decision));
const openDisputes = () => (quiet() ? [] : state.disputes.filter((d) => !d.decision));
const txAll = () => (nothing() ? [] : state.transactions);

export async function overview(): Promise<AdminOverview> {
  return net(() => {
    const waiting = waitingModeration();
    const open = openDisputes();
    const tx = txAll();
    const incident = is("admin_incident");
    return {
      queues: { moderation: waiting.length, disputes: open.length, oldestModeration: waiting[waiting.length - 1]?.postedAt, oldestDispute: open[open.length - 1]?.openedAt },
      bookingsToday: nothing() ? { count: 0, live: 0, delta: 0 } : BOOKINGS_TODAY,
      payments: { failedWebhooks: tx.filter((t) => t.webhook.status === "failed").length + (incident ? 9 : 0), mismatches: tx.filter((t) => t.state === "mismatch" && !t.resolution).length },
      health: incident ? HEALTH_INCIDENT : HEALTH_OK,
      recent: (nothing() ? [] : state.log).filter((a) => lagosDate(a.at) === showcase.TODAY).slice(0, 8),
    };
  });
}

// ── A05 Moderation
export async function moderation(): Promise<ModItem[]> {
  return net(() => (nothing() ? [] : quiet() ? state.moderation.filter((m) => m.decision).map(clone) : state.moderation.map(clone)));
}
export async function decideModeration(ids: string[], outcome: ModOutcome, reason?: string, note?: string): Promise<ModItem[]> {
  return net(() => {
    const d = { ...stamp(reason, note), outcome };
    const done: ModItem[] = [];
    for (const id of ids) {
      const m = state.moderation.find((x) => x.id === id);
      if (!m) continue;
      m.decision = d;
      log(outcome, outcome === "banned" ? m.user.name : m.id, "moderation", m.id, d);
      if (outcome === "banned") {
        const p = state.people.find((x) => x.id === m.user.id);
        if (p) p.standing.suspended = d;
      }
      done.push(clone(m));
    }
    return done;
  });
}
export async function undoModeration(ids: string[]): Promise<void> {
  return net(() => {
    for (const id of ids) {
      const m = state.moderation.find((x) => x.id === id);
      if (!m) continue;
      if (m.decision?.outcome === "banned") {
        const p = state.people.find((x) => x.id === m.user.id);
        if (p && p.standing.suspended?.at === m.decision.at) delete p.standing.suspended;
      }
      delete m.decision;
      unlog(m.id);
    }
  });
}

// ── A06 Strike disputes
export async function disputes(): Promise<DisputeCase[]> {
  return net(() => (nothing() ? [] : quiet() ? state.disputes.filter((d) => d.decision).map(clone) : state.disputes.map(clone)));
}
export async function decideDispute(id: string, outcome: DisputeOutcome, reason?: string, note?: string): Promise<DisputeCase> {
  return net(() => {
    const d = state.disputes.find((x) => x.id === id);
    if (!d) throw new ApiError("not_found");
    const dec = { ...stamp(reason, note), outcome };
    d.decision = dec;
    log(outcome, `${d.id} · ${d.player.name}`, "dispute", d.id, dec);
    if (outcome === "removed") {
      const p = state.people.find((x) => x.id === d.player.id);
      if (p && p.standing.strikesIn30Days > 0) {
        p.standing.strikesIn30Days = (p.standing.strikesIn30Days - 1) as 0 | 1 | 2;
      }
    }
    return clone(d);
  });
}
export async function undoDispute(id: string): Promise<void> {
  return net(() => {
    const d = state.disputes.find((x) => x.id === id);
    if (!d) return;
    if (d.decision?.outcome === "removed") {
      const p = state.people.find((x) => x.id === d.player.id);
      if (p && p.standing.strikesIn30Days < 2) p.standing.strikesIn30Days = (p.standing.strikesIn30Days + 1) as 0 | 1 | 2;
    }
    delete d.decision;
    unlog(d.id);
  });
}
export async function escalateDispute(id: string, note: string): Promise<DisputeCase> {
  return net(() => {
    const d = state.disputes.find((x) => x.id === id);
    if (!d) throw new ApiError("not_found");
    d.escalated = stamp(undefined, note);
    log("escalated", `${d.id} · ${d.player.name}`, "dispute", d.id, d.escalated);
    return clone(d);
  });
}

// ── A07 Payments
export async function transactions(): Promise<PaystackTx[]> {
  return net(() => txAll().map(clone));
}
export async function payoutReports(): Promise<PayoutReport[]> {
  return net(() => (nothing() ? [] : PAYOUT_REPORTS.map(clone)));
}
export async function escrowHeld(): Promise<Money> {
  return net(() => (nothing() ? { amount: 0, currency: "NGN" } : { ...ESCROW_HELD }));
}
export async function resolveTransaction(id: string, how: Resolution, reason?: string, note?: string): Promise<PaystackTx> {
  return net(() => {
    const t = state.transactions.find((x) => x.id === id);
    if (!t) throw new ApiError("not_found");
    const dec = { ...stamp(reason, note), how };
    t.resolution = dec;
    if (how === "refunded") t.state = "refunded";
    if (how === "matched") { t.state = "matched"; delete t.mismatch; }
    log(how, t.reference, "transaction", t.id, dec);
    return clone(t);
  });
}
export async function replayWebhook(id: string): Promise<PaystackTx> {
  return net(() => {
    const t = state.transactions.find((x) => x.id === id);
    if (!t) throw new ApiError("not_found");
    t.webhook = { status: "ok", attempts: t.webhook.attempts + 1, lastAt: nowIso() };
    if (t.state === "pending") t.state = "matched";
    return clone(t);
  });
}

// ── A08 People
const digits = (x: string) => x.replace(/\D/g, "");
export async function people(q: string): Promise<Person[]> {
  return net(() => {
    if (nothing()) return [];
    const t = q.trim().toLowerCase();
    const list = state.people.filter((p) => {
      if (!t) return true;
      const d = digits(t);
      const local = d.startsWith("0") ? `234${d.slice(1)}` : d;
      return p.name.toLowerCase().includes(t) || p.id.toLowerCase() === t || (p.email?.toLowerCase().includes(t) ?? false) || (d.length >= 3 && digits(p.phone).includes(local)) || p.area.toLowerCase().includes(t);
    });
    // With no search: the people whose standing needs an eye first (suspended, then strikes), then the rest by name.
    const weight = (p: Person) => (p.standing.suspended ? 3 : 0) + p.standing.strikesIn30Days;
    return list.sort((a, b) => (t ? a.name.localeCompare(b.name) : weight(b) - weight(a) || a.name.localeCompare(b.name))).map(clone);
  });
}
/** The console has a profile for this id (moderation users are not all people fixtures yet). */
export const knownPerson = (id: string) => state.people.some((p) => p.id === id);
export async function person(id: string): Promise<Person | null> {
  return net(() => clone(state.people.find((p) => p.id === id) ?? null));
}
export async function suspendPerson(id: string, reason?: string, note?: string): Promise<Person> {
  return net(() => {
    const p = state.people.find((x) => x.id === id);
    if (!p) throw new ApiError("not_found");
    p.standing.suspended = stamp(reason, note);
    p.history.unshift({ id: `h_s${++actSeq}`, at: p.standing.suspended.at, kind: "suspension", line: `Suspended by ${p.standing.suspended.by}${reason ? ` · ${reason}` : ""}` });
    log("suspended", p.name, "person", p.id, p.standing.suspended);
    return clone(p);
  });
}
export async function liftSuspension(id: string): Promise<Person> {
  return net(() => {
    const p = state.people.find((x) => x.id === id);
    if (!p) throw new ApiError("not_found");
    delete p.standing.suspended;
    const d = stamp();
    p.history.unshift({ id: `h_s${++actSeq}`, at: d.at, kind: "suspension", line: `Suspension lifted by ${d.by}` });
    log("restored", p.name, "person", p.id, d);
    return clone(p);
  });
}
export async function suspendArena(personId: string, arenaId: string, reason?: string, note?: string): Promise<Person> {
  return net(() => {
    const p = state.people.find((x) => x.id === personId);
    const a = p?.arenas?.find((x) => x.id === arenaId);
    if (!p || !a) throw new ApiError("not_found");
    a.listing = "suspended";
    a.decision = stamp(reason, note);
    p.history.unshift({ id: `h_s${++actSeq}`, at: a.decision.at, kind: "arena", line: `${a.name} suspended by ${a.decision.by}${reason ? ` · ${reason}` : ""}` });
    log("suspended", `${a.venue} · ${a.name}`, "person", p.id, a.decision);
    return clone(p);
  });
}
export async function restoreArena(personId: string, arenaId: string): Promise<Person> {
  return net(() => {
    const p = state.people.find((x) => x.id === personId);
    const a = p?.arenas?.find((x) => x.id === arenaId);
    if (!p || !a) throw new ApiError("not_found");
    a.listing = "live";
    delete a.decision;
    const d = stamp();
    p.history.unshift({ id: `h_s${++actSeq}`, at: d.at, kind: "arena", line: `${a.name} restored by ${d.by}` });
    log("restored", `${a.venue} · ${a.name}`, "person", p.id, d);
    return clone(p);
  });
}

// ── A09 Reports
export async function dailyReport(): Promise<DailyReport> {
  return net(() => clone(DAILY_REPORT));
}
export async function customReport(metric: ReportMetric, dimension: ReportDimension, range: ReportRange): Promise<ReportRow[]> {
  return net(() => (nothing() ? [] : buildReport(metric, dimension, range)));
}
export async function schedules(): Promise<ScheduledReport[]> {
  return net(() => (nothing() ? [] : state.schedules.map(clone)));
}
export async function setSchedulePaused(id: string, paused: boolean): Promise<ScheduledReport> {
  return net(() => {
    const r = state.schedules.find((x) => x.id === id);
    if (!r) throw new ApiError("not_found");
    r.paused = paused || undefined;
    return clone(r);
  });
}

// ── Query keys and hooks
export const ak = {
  all: ["admin"] as const,
  overview: ["admin", "overview"] as const,
  moderation: ["admin", "moderation"] as const,
  disputes: ["admin", "disputes"] as const,
  transactions: ["admin", "transactions"] as const,
  payouts: ["admin", "payouts"] as const,
  escrow: ["admin", "escrow"] as const,
  people: (q: string) => ["admin", "people", q] as const,
  person: (id: string) => ["admin", "person", id] as const,
  daily: ["admin", "reports", "daily"] as const,
  custom: (m: ReportMetric, d: ReportDimension, r: ReportRange) => ["admin", "reports", "custom", m, d, r] as const,
  schedules: ["admin", "reports", "schedules"] as const,
};
export const invalidateAdmin = () => queryClient.invalidateQueries({ queryKey: ak.all });

export const useAdminOverview = () => useQuery({ queryKey: ak.overview, queryFn: overview });
export const useModeration = (enabled = true) => useQuery({ queryKey: ak.moderation, queryFn: moderation, enabled });
export const useDisputes = (enabled = true) => useQuery({ queryKey: ak.disputes, queryFn: disputes, enabled });
export const useTransactions = (enabled = true) => useQuery({ queryKey: ak.transactions, queryFn: transactions, enabled });
export const usePayoutReports = () => useQuery({ queryKey: ak.payouts, queryFn: payoutReports });
export const useEscrowHeld = () => useQuery({ queryKey: ak.escrow, queryFn: escrowHeld });
export const usePeople = (q: string, enabled = true) => useQuery({ queryKey: ak.people(q), queryFn: () => people(q), enabled, placeholderData: (prev) => prev });
export const usePerson = (id: string | null) => useQuery({ queryKey: ak.person(id ?? ""), queryFn: () => person(id!), enabled: !!id });
export const useDailyReport = () => useQuery({ queryKey: ak.daily, queryFn: dailyReport });
export const useCustomReport = (m: ReportMetric, d: ReportDimension, r: ReportRange, enabled: boolean) => useQuery({ queryKey: ak.custom(m, d, r), queryFn: () => customReport(m, d, r), enabled });
export const useSchedules = () => useQuery({ queryKey: ak.schedules, queryFn: schedules });

/** One mutation shape for every console action: run, then refresh everything admin. `mutate` takes the call's arguments as a tuple. */
type AdminFn = (...args: never[]) => Promise<unknown>;
export function useAdminAction<F extends AdminFn>(fn: F, onDone?: (r: Awaited<ReturnType<F>>, ...args: Parameters<F>) => void, onFail?: (e: unknown) => void) {
  const run = fn as unknown as (...args: unknown[]) => Promise<Awaited<ReturnType<F>>>;
  return useMutation({
    mutationFn: (args: Parameters<F>) => run(...args),
    onSuccess: (r, args) => {
      void invalidateAdmin();
      onDone?.(r, ...args);
    },
    onError: (e) => onFail?.(e),
  });
}
/** A toast's Undo: the reverse call, then the screens refresh. */
export const undoAction = <A extends unknown[]>(fn: (...args: A) => Promise<unknown>, ...args: A) => () => { void fn(...args).then(() => invalidateAdmin()); };

/** The error code of a failed query, for the state views. */
export const errorCode = (e: unknown) => (e instanceof ApiError ? e.code : "server_error");
