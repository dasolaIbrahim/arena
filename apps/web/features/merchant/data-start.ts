// The owner start on the web (/m/start, 22 Dec 2026): an account, then the business, the NIN (checked with NIMC on the
// spot), an ID photo (checked as it uploads), review and finish; then the dashboard's setup list (Overview) tells the
// truth about what's done. The account is Google, Apple, a social account (Facebook, X, Instagram, TikTok), or a phone
// number or an email with a password, never a code (owner, 22 Dec 2026, 14:10, 14:21 and about 14:54). KYC is NIN only. Nothing waits for
// ARENA's review (owner, 22 Dec 2026, 13:33: "arena owners doesnt need initiator and authorizer"): finishing means
// verified at once, and "needs a fix" only ever comes from an instant check, fixed there and then.
// The ways in are on the ApiClient already (packages/api: POST /auth/signup, /auth/login, /auth/{provider},
// /auth/password/reset, /auth/password). TODO(api): the backend must add these (HANDOFF.md §3 should list them):
//   GET    /merchant/onboarding                             loadStart()              the saved sign-up: step reached, business, NIN, photo
//   PUT    /merchant/onboarding                             saveStart(state)         autosave, a moment after each change
//   DELETE /merchant/onboarding                             clearStart()             "Start over"
//   POST   /merchant/kyc/nin  {nin}                         checkNin(nin)            NIMC: { match: true, name } or { match: false }
//   POST   /merchant/kyc/id-photo  (multipart, JPEG/PNG)    uploadIdPhoto(file)      progress; the answer carries the check: { quality: "ok" | "blurry" }
//   POST   /merchant/kyc                                    finishStart()            verified at once: { status: "verified", verifiedAt }
//   GET    /merchant/kyc                                    verification state for the setup list (verified or not yet)
//   PATCH  /merchant/onboarding  {setupHidden}              dismissSetup() · restoreSetup()
// Until then it lives in localStorage under `arena.m.start.v1`, with the mock client's latency and network scenarios.
// Mock rules: any password of 8 or more characters makes an account and any password logs in (the password_wrong,
// account_exists and provider_cancelled scenarios make each fail); Google, Apple and the social accounts take about
// 0.8 s for the company's sheet and count as new unless returning_user is on; a NIN ending in 0 doesn't match; the first ID photo of a visit is "too blurry"; finishing never queues offline (it fails and says so). A draft
// saved on this device opens offline too, so ?scenario=offline or server_error on a saved draft shows each step's own
// failure (NIMC, the upload, finishing); with no draft they show the page's offline and error states.
import { useMemo, useSyncExternalStore } from "react";
import { ApiError, type AuthProvider, type SignInId } from "@arena/api";
import { en } from "@arena/copy";
import { phone as phoneText } from "@arena/format";
import { SETTINGS, is, onScenarios, scenarios } from "@arena/mocks";
import type { PhoneOrEmail } from "@arena/ui-web";
import { api } from "@/lib/api";
import { uploadPhoto, useLocalArenas } from "./data-arenas";
import { readLocal, thumbOf, useLocalRaw, writeLocal } from "./local-store";

export const START_KEY = "arena.m.start.v1";
export const START_STEPS = ["account", "business", "nin", "photo", "review"] as const;
export type StartStep = (typeof START_STEPS)[number];
export const ID_TYPES = ["image/jpeg", "image/png"] as const;
export const ID_MAX_BYTES = 10 * 1024 * 1024;

export interface StartBusiness { name: string; type: string; phone: string; email: string; address: string }
export interface StartPhoto { name: string; thumb: string | null }
export interface StartState {
  v: 1;
  /** The sign-in number, 11 digits from 0; empty when the owner came in with an email or a company. */
  phone: string;
  /** The sign-in email; empty when the owner came in with a number or a company. */
  email: string;
  /** Google, Apple or a social account, when the owner came in that way; null for a phone number or email and a password. */
  provider: AuthProvider | null;
  /** When the account was made; nothing is saved before it. */
  signedInAt: string | null;
  step: StartStep;
  /** The furthest step opened (an index into START_STEPS). */
  reached: number;
  business: StartBusiness;
  nin: string;
  /** NIMC's name for a matched NIN; null until it matches. */
  ninName: string | null;
  /** An ID photo that passed the quality check. */
  photo: StartPhoto | null;
  savedAt: string | null;
  /** Finished: verified at once. */
  verifiedAt: string | null;
  setupHiddenAt: string | null;
}

export const blankStart = (): StartState => ({
  v: 1, phone: "", email: "", provider: null, signedInAt: null, step: "account", reached: 0,
  business: { name: "", type: "", phone: "", email: "", address: "" },
  nin: "", ninName: null, photo: null, savedAt: null, verifiedAt: null, setupHiddenAt: null,
});

// ── Rules the screens and the mock share
/** Digits only, 11 from a leading 0 (a +234 or 234 start becomes 0). */
export function localPhone(raw: string): string {
  const d = raw.replace(/\D/g, "").replace(/^234/, "0");
  return (d.length === 10 && !d.startsWith("0") ? `0${d}` : d).slice(0, 11);
}
export const phoneOk = (p: string) => /^0[789][01]\d{8}$/.test(p);
export const emailOk = (e: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e.trim());
export const showPhone = (p: string) => phoneText(p);
/** "0803 ••• 4567": where the reset link went, without the whole number. */
export const maskPhone = (p: string) => `${p.slice(0, 4)} ••• ${p.slice(-4)}`;
/** "t•••@gmail.com": the same for an email. */
export function maskEmail(e: string): string {
  const [user = "", domain = ""] = e.trim().split("@");
  return `${user.slice(0, 1)}•••@${domain}`;
}
/** The phone-or-email field, checked: a Nigerian mobile number (0803…, 803… after +234, or +234…), or an email. */
export const idOk = (v: PhoneOrEmail) => (v.mode === "phone" ? phoneOk(localPhone(v.phone)) : emailOk(v.email));
/** Where a reset link went, masked for the mode. */
export const maskId = (v: PhoneOrEmail) => (v.mode === "phone" ? maskPhone(localPhone(v.phone)) : maskEmail(v.email));

// ── The store
const read = (): StartState | null => {
  const s = readLocal<StartState>(START_KEY);
  return s && s.v === 1 ? { ...blankStart(), ...s, business: { ...blankStart().business, ...s.business } } : null;
};
/** Write the sign-up (the mock's PUT); returns when it was saved. */
export function saveStart(s: StartState): string {
  const savedAt = new Date().toISOString();
  writeLocal(START_KEY, { ...s, savedAt });
  return savedAt;
}
export function clearStart(): void {
  writeLocal(START_KEY, null);
}

/** The saved sign-up, live (null on the server, during hydration and before an account exists). */
export function useStartState(): StartState | null {
  const raw = useLocalRaw(START_KEY);
  return useMemo(() => (raw ? read() : null), [raw]);
}

// ── Mock endpoints
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
async function net<T>(fn: () => T, ms = 250 + Math.random() * 400): Promise<T> {
  await wait(is("slow_network") ? 3000 + Math.random() * 2000 : ms);
  if (is("offline")) throw new ApiError("offline");
  if (is("server_error")) throw new ApiError("server_error");
  return fn();
}

/**
 * The saved sign-up, if any. `fresh` starts from nothing (the hub's owner card opens the start at the beginning). A draft
 * kept on this device opens even offline, so the owner can carry on and only the checks wait for a connection; with
 * nothing saved here, the network decides (the page's error and offline states).
 */
export async function loadStart(fresh = false): Promise<StartState | null> {
  if (fresh) clearStart();
  const local = read();
  if (local?.signedInAt) {
    await wait(is("slow_network") ? 3000 : 250);
    return local;
  }
  return net(() => read());
}

// ── Ways in: a phone number or an email with a password, or a company (owner, 22 Dec 2026). Never a code.
const e164 = (phone: string) => `+234${phone.slice(1)}`;
/** What the API takes from the field: { phone: "+234…" } or { email }. */
export const signInId = (v: PhoneOrEmail): SignInId =>
  v.mode === "phone" ? { phone: e164(localPhone(v.phone)) } : { email: v.email.trim().toLowerCase() };
/** A new owner account on the number or the email, with a password of 8 or more characters. */
export const signUpWith = (v: PhoneOrEmail, password: string) => api().auth.signUp(signInId(v), password);
/** A returning owner: the number or the email, and the password. */
export const logInWith = (v: PhoneOrEmail, password: string) => api().auth.logIn(signInId(v), password);
/**
 * Google, Apple, Facebook, X, Instagram or TikTok. The company's own sheet opens first (about 0.8 s on the demo, the
 * button says "Connecting…"), then ARENA checks its token: `isNew` says whether this is a new owner.
 */
export async function providerSignIn(provider: AuthProvider): Promise<{ isNew: boolean }> {
  const sheet = wait(800);
  try {
    const r = await api().auth.withProvider(provider, "demo");
    await sheet;
    return { isNew: r.isNew };
  } catch (e) {
    await sheet;
    throw e;
  }
}
/** Forgot password: a link texted to the number or emailed, never a code. */
export const requestReset = (v: PhoneOrEmail) => api().auth.requestPasswordReset(signInId(v));
/** The link's page: a new password, then the owner is logged in. The demo's "Open the link" stands in for the text. */
export const setNewPassword = (password: string) => api().auth.resetPassword("demo-link", password);

/** NIMC's answer for an 11-digit NIN (about 1.5 s). Mock: one ending in 0 doesn't match. */
export const checkNin = (nin: string): Promise<{ match: true; name: string } | { match: false }> =>
  net(() => (nin.endsWith("0") ? { match: false as const } : { match: true as const, name: ownerName() }), 1500);

/** The owner the mocks know (the dashboard's top bar shows the same name). */
export const ownerName = () => SETTINGS.contacts[0]?.name ?? "";

let checks = 0;
/**
 * Upload one ID photo with progress; the quality check comes back with it (instant). Mock: the upload follows the
 * network scenarios (as the arena photos do); the first photo of a visit is too blurry, the next one passes. Returns a
 * small preview for later visits.
 */
export async function uploadIdPhoto(file: File, url: string, onProgress: (pct: number) => void): Promise<{ quality: "ok" | "blurry"; photo: StartPhoto }> {
  await uploadPhoto(onProgress);
  checks += 1;
  if (checks === 1) return { quality: "blurry", photo: { name: file.name, thumb: null } };
  return { quality: "ok", photo: { name: file.name, thumb: await thumbOf(url) } };
}

/** Finish: the NIN and the photo passed their checks, so the owner is verified at once. Offline it fails (it never
 * queues); the draft stays saved either way. */
export const finishStart = (s: StartState): Promise<StartState> => net(() => {
  const next = { ...s, verifiedAt: new Date().toISOString(), step: "review" as const };
  saveStart(next);
  return next;
}, 700);

export function dismissSetup(): void {
  const s = read();
  if (s) saveStart({ ...s, setupHiddenAt: new Date().toISOString() });
}
export function restoreSetup(): void {
  const s = read();
  if (s) saveStart({ ...s, setupHiddenAt: null });
}

// ── The setup list (Overview's W01 empty state and the start's last screen)
/** Done, or still to do; "next" is the first step still to do. There's no waiting state. */
export type SetupState = "done" | "next" | "todo";
export interface SetupRow { key: "account" | "verify" | "arena"; state: SetupState; title: string; line: string; href?: string; action?: string }
export interface SetupView {
  /** Overview shows the list instead of the demo dashboard: a new owner, the list not hidden, not every step done. */
  on: boolean;
  /** The owner can hide it (only a new owner from the start; an empty account has nothing else to show). */
  canHide: boolean;
  rows: SetupRow[];
  done: number;
  /** The one main action: the first step still to do. */
  next: SetupRow | null;
}

const D = () => en.merchantWeb.ownerStartDesk.setup;
const scenarioKey = () => [...scenarios()].sort().join(",");

/** Real progress: the account, the ID check (from the start, or the owner's account), the first arena. */
export function useSetup(): SetupView {
  const start = useStartState();
  const arenas = useLocalArenas();
  const scen = useSyncExternalStore(onScenarios, scenarioKey, () => "");
  return useMemo(() => {
    void scen; // the scenario switcher changes what is() returns below
    const d = D();
    const fromStart = !!start?.signedInAt;
    const companies = en.merchantWeb.ownerStartDesk.companies;
    const way = fromStart && start.provider
      ? d.lines.accountWith(companies[start.provider])
      : fromStart && start.email
        ? d.lines.account(start.email)
        : d.lines.account(showPhone(fromStart ? start.phone : localPhone(SETTINGS.contacts[0]?.phone ?? "")));
    const verified = fromStart ? !!start.verifiedAt : !is("merchant_unverified");
    const first = arenas[arenas.length - 1];
    const rows: SetupRow[] = [
      { key: "account", state: "done", title: d.account, line: way },
      verified
        ? { key: "verify", state: "done", title: d.verify, line: d.lines.verifyDone }
        : { key: "verify", state: "todo", title: d.verify, line: d.lines.verifyTodo, href: "/m/start", action: d.continue },
      first
        ? { key: "arena", state: "done", title: d.arena, line: d.lines.arenaDone(first.values.name.trim()), href: "/m/arenas" }
        : { key: "arena", state: "todo", title: d.arena, line: d.lines.arenaTodo, href: "/m/arenas/new", action: d.arena },
    ];
    const nextIndex = rows.findIndex((r) => r.state === "todo");
    if (nextIndex >= 0) rows[nextIndex] = { ...rows[nextIndex]!, state: "next" };
    const done = rows.filter((r) => r.state === "done").length;
    const on = fromStart && !start.setupHiddenAt && !is("returning_user") && done < rows.length;
    return { on, canHide: on, rows, done, next: nextIndex >= 0 ? rows[nextIndex]! : null };
  }, [start, arenas, scen]);
}
