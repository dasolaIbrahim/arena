// The phone-or-email screen joined the chooser (owner, 23 Dec 2026: "signup page signup with phone/email should come before
// other options since its the primary button"): the field, the password and the main button are the top of /sign-up and
// /log-in now. An old link lands there with the number or email carried over.
import { Redirect, useLocalSearchParams } from "expo-router";
import { route } from "@/features/auth/finish";
import { param } from "@/features/auth/session";

export default function OldPhoneRoute() {
  const p = useLocalSearchParams<{ mode?: string; role?: string; returnTo?: string; phone?: string; email?: string }>();
  return (
    <Redirect href={route(param(p.mode) === "login" ? "/log-in" : "/sign-up", {
      role: param(p.role) === "owner" ? "owner" : undefined, returnTo: param(p.returnTo), phone: param(p.phone), email: param(p.email),
    })} />
  );
}
