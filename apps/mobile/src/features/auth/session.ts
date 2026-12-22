// Browse first (Phase 0 gate): nobody signs up to look. The first booking action opens the sign-up chooser and comes
// back to where the player was, through `returnTo`.
import { useRouter, type Href } from "expo-router";
import { useApp } from "@/lib/store";

/** Normalises what Expo Router gives back for one search param. */
export const param = (v: string | string[] | undefined): string | undefined => (Array.isArray(v) ? v[0] : v);

/** Where to go once signed in: the `returnTo` param, or Home. */
export const afterAuth = (returnTo: string | undefined): Href => (returnTo && returnTo.startsWith("/") ? (returnTo as Href) : "/home");

/** A route another builder owns (profile, saved, notifications, become-a-merchant): typed once its file lands. */
export const href = (path: string): Href => path as Href;

/** Returns true when there is a session; otherwise sends the player to sign up and promises to bring them back. */
export function useRequireSession() {
  const router = useRouter();
  const session = useApp((s) => s.session);
  return (returnTo: string) => {
    if (session) return true;
    router.push({ pathname: "/sign-up", params: { returnTo } });
    return false;
  };
}

/** 0803 123 4417 or +234 803 123 4417 → "+2348031234417"; undefined when it isn't a Nigerian mobile number. */
export function normalisePhone(raw: string): string | undefined {
  let d = raw.replace(/\D/g, "");
  if (d.startsWith("234")) d = d.slice(3);
  if (d.startsWith("0")) d = d.slice(1);
  return /^[789]\d{9}$/.test(d) ? `+234${d}` : undefined;
}
