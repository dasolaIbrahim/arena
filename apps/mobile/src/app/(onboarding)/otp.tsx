// The code screen is gone (owner, 22 Dec 2026, 14:10: "all uses passeword .. no OTP"). An old link lands on sign up, as
// an owner if it was one, and still comes back where it was going.
import { Redirect, useLocalSearchParams } from "expo-router";
import { route } from "@/features/auth/finish";
import { param } from "@/features/auth/session";

export default function OldCodeRoute() {
  const p = useLocalSearchParams<{ role?: string; returnTo?: string; mode?: string }>();
  return <Redirect href={route(param(p.mode) === "login" ? "/log-in" : "/sign-up", { role: param(p.role) === "owner" ? "owner" : undefined, returnTo: param(p.returnTo) })} />;
}
