// Where a new session goes (owner, 22 Dec 2026, 14:10: every account uses a password or Apple, Google or a social
// account; no codes; about 14:54: a phone number or an email). One place for every way in, so the phone-or-email path,
// the chooser and the password reset agree:
//   a new player: their name, then location, then preferences (skippable), then back where they were;
//   a returning player: straight back where they were;
//   a new owner: the business step of the owner start (M02), with the number (or email) they signed up with;
//   a returning owner: merchant Today under the green arrival cover.
import type { useRouter } from "expo-router";
import type { AuthProvider, Session, SignInId } from "@arena/api";
import type { IdMode } from "@arena/ui-native";
import { useApp } from "@/lib/store";
import { resumeDemoOwner } from "@/features/merchant/arenas";
import { ownerId, refreshOwnerName } from "@/features/merchant/data";
import { afterAuth, href, normalisePhone } from "./session";

export type Role = "owner" | "";
export type Via = IdMode | AuthProvider;

const PROVIDER_VIAS: readonly string[] = ["apple", "google", "facebook", "x", "instagram", "tiktok"] satisfies AuthProvider[];
/** The company a name came from, when the way in was one. */
export const providerOf = (via?: string): AuthProvider | undefined => (via && PROVIDER_VIAS.includes(via) ? (via as AuthProvider) : undefined);

/** Good enough to send: something@something.something. The backend has the last word. */
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
/** What the phone-or-email field holds, as the API takes it, or nothing while it isn't complete. */
export function readId(mode: IdMode, phone: string, email: string): SignInId | undefined {
  if (mode === "phone") { const e164 = normalisePhone(phone); return e164 ? { phone: e164 } : undefined; }
  const e = email.trim();
  return EMAIL.test(e) ? { email: e } : undefined;
}

/** A path with its search params (Expo Router's typed routes learn new files only when the dev server regenerates them). */
export function route(path: string, params: Record<string, string | undefined> = {}) {
  const q = Object.entries(params).filter(([, v]) => v !== undefined && v !== "").map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(v!)}`).join("&");
  return href(q ? `${path}?${q}` : path);
}

export function finishSignIn(router: ReturnType<typeof useRouter>, { session, isNew, role, returnTo, via, id }: {
  session: Session; isNew: boolean; role: Role; returnTo?: string; via: Via; id?: SignInId;
}) {
  const app = useApp.getState();
  app.setSession(session);
  if (role === "owner") {
    // An owner has met ARENA already: no walkthrough on the next open.
    app.markWalkthroughSeen();
    if (isNew) {
      // The number they signed up with fills the business phone, an email the business email; Apple, Google and the
      // social accounts leave both to type.
      router.replace({ pathname: "/merchant-signup", params: { start: "1", phone: id?.phone ?? "", email: id?.email ?? "" } });
      return;
    }
    resumeDemoOwner();
    refreshOwnerName();
    app.setMode("merchant", ownerId);
    router.replace({ pathname: "/today", params: { switched: "1" } });
    return;
  }
  if (isNew) router.replace(route("/your-name", { returnTo, via }));
  else router.replace(afterAuth(returnTo));
}

/** "+2348031234567" → "0803 ••• 4567": enough to recognise, not enough to read out. */
export function maskPhone(e164: string) {
  const d = e164.replace(/^\+234/, "0").replace(/\D/g, "");
  return d.length === 11 ? `${d.slice(0, 4)} ••• ${d.slice(7)}` : e164;
}

/** "tobi.adeyemi@gmail.com" → "t•••@gmail.com". */
export const maskEmail = (e: string) => e.trim().replace(/^(.)[^@]*(@.+)$/, "$1•••$2");

/** The phone's number field shows local digits ("0803…" or "803…"); the API takes +234. */
export const localDigits = (raw?: string) => (raw ?? "").replace(/^\+234/, "0");

export const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
