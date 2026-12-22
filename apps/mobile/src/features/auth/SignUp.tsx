// P02 Sign up and P02b Log in: the chooser (owner, 22 Dec 2026, 14:10: "sign up flows for both users should have different
// options, phone, gmail, appleid, social link.. and all uses passeword .. no OTP"; about 14:21: "social media (fb, x, IG,
// Tiktok)"; about 14:54: "for signups, google before apple"). The same screen for players and owners, signing up or
// logging in: the Live Pin and the headline up top, and in the bottom third the ways in: Google and Apple full width, one
// row of round buttons for Facebook, X, Instagram and TikTok, then the phone number or email (with a password, next
// screen) as the one primary button. Under them the other door and the terms. Owners (`role=owner`, from P27) keep
// P27's headline. A company's sheet opens for about 800 ms ("Connecting…"), every other way in waits, then the session
// goes where ./finish.ts sends it. Cancelled: one quiet line above the buttons. The pitch drawing that used to fill the
// middle went in the audit of 22 Dec 2026 (decoration with no information, docs/10); the space stays open.
import { useState } from "react";
import { View } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import Animated, { FadeIn, ReduceMotion } from "react-native-reanimated";
import { ApiError, type AuthProvider } from "@arena/api";
import { PinMark } from "@arena/brand/native";
import { en } from "@arena/copy";
import { MAIN_PROVIDERS, SOCIAL_PROVIDERS, type IconName } from "@arena/icons";
import { Button, Icon, Press, ProviderButton, Row, SocialButton, T, buzz, c, dur, ease, space, stack } from "@arena/ui-native";
import { api } from "@/lib/api";
import { useScenarios } from "@/dev/ScenarioSheet";
import { Screen, TopBar } from "@/features/shared/Screen";
import { finishSignIn, route, wait, type Role } from "./finish";
import { param } from "./session";

export type AuthMode = "signup" | "login";

/** How long a company's sign-in sheet takes in the demo: long enough to see "Connecting…", short enough not to wait. */
const SHEET_MS = 800;

export function SignUp({ mode = "signup" }: { mode?: AuthMode }) {
  const router = useRouter();
  const p = useLocalSearchParams<{ returnTo?: string; role?: string }>();
  const role: Role = param(p.role) === "owner" ? "owner" : "";
  const owner = role === "owner";
  const returnTo = param(p.returnTo) || undefined;
  const login = mode === "login";
  const offline = useScenarios().has("offline");
  const [busy, setBusy] = useState<AuthProvider | null>(null);
  const [note, setNote] = useState<{ text: string; icon: IconName; error: boolean } | null>(null);

  const title = login ? en.auth.loginTitle : owner ? en.account.merchantTitle : en.auth.chooseTitle;
  const lede = login ? (owner ? en.merchant.start.loginLede : en.auth.loginLede) : owner ? en.merchant.start.chooseLede : en.auth.chooseLede;

  const withPhone = () => router.push(route("/with-phone", { mode, role, returnTo }));
  const withProvider = async (provider: AuthProvider) => {
    buzz("light");
    setNote(null);
    setBusy(provider);
    try {
      const [{ isNew, ...session }] = await Promise.all([api().auth.withProvider(provider, "demo"), wait(SHEET_MS)]);
      finishSignIn(router, { session, isNew, role, returnTo, via: provider });
    } catch (e) {
      const code = e instanceof ApiError ? e.code : "server_error";
      // Cancelled is the person's own choice: a quiet line, nothing red. Anything else says what went wrong.
      const cancelled = code === "provider_cancelled";
      setNote({ text: en.errors[code] ?? en.errors.server_error, icon: cancelled ? "info" : "alert", error: !cancelled });
      setBusy(null);
    }
  };
  // The other door: sign up ↔ log in, swapping this screen so Back still leaves the flow.
  const other = login
    ? { ask: en.auth.needAccount, go: en.auth.signUp, to: "/sign-up" }
    : { ask: en.auth.haveAccount, go: en.auth.logIn, to: "/log-in" };
  // Every line says itself with a symbol too: offline, cancelled (info) or an error (audit, 22 Dec 2026).
  const line = offline ? { text: en.errors.offline, icon: "offline" as IconName, error: false } : note;

  return (
    <Screen bottom="none" style={{ flexGrow: 1 }}>
      <TopBar onBack="router" />
      {/* The head: the Live Pin (its dot pulses), the headline, one line. The open space under it gives way first on a
          small or zoomed screen. */}
      <View style={{ flex: 1, paddingTop: stack.group, paddingBottom: stack.block }}>
        <Animated.View entering={FadeIn.duration(dur.enter).easing(ease).reduceMotion(ReduceMotion.System)} aria-hidden style={{ marginBottom: stack.group }}>
          <PinMark size={44} dot="live" pulse />
        </Animated.View>
        <View style={{ gap: stack.item }}>
          <T v="displayM" accessibilityRole="header">{title}</T>
          <T v="body" tone="secondary">{lede}</T>
        </View>
      </View>

      <View style={{ gap: space[6] }}>
        {line && (
          // On the head's left edge; the symbol stays by the first line when the words wrap.
          <Row style={{ gap: space[2], alignItems: "flex-start" }} accessibilityRole="alert" accessibilityLiveRegion="polite">
            <View style={{ paddingTop: 2 }}><Icon name={line.icon} size={16} color={line.error ? c.feedback.error : c.text.secondary} /></View>
            <T v="caption" tone={line.error ? "error" : "secondary"} style={{ flex: 1 }}>{line.text}</T>
          </Row>
        )}
        <View style={{ gap: space[3] }}>
          {MAIN_PROVIDERS.map((pr) => (
            <ProviderButton key={pr} provider={pr} loading={busy === pr} disabled={offline || (!!busy && busy !== pr)} onPress={() => void withProvider(pr)} />
          ))}
        </View>
        <View role="group" aria-label={en.signIn.social} style={{ flexDirection: "row", justifyContent: "center", gap: space[4] }}>
          {SOCIAL_PROVIDERS.map((pr) => (
            <SocialButton key={pr} provider={pr} loading={busy === pr} disabled={offline || (!!busy && busy !== pr)} onPress={() => void withProvider(pr)} />
          ))}
        </View>
        {/* The one primary: a phone number or an email, with a password (the next screen switches between them). */}
        <Button variant="primary" disabled={!!busy} onPress={withPhone}>{en.signIn.phone}</Button>
        <View style={{ gap: space[1] }}>
          <Press
            onPress={() => router.replace(route(other.to, { returnTo, role }))}
            accessibilityRole="link"
            accessibilityLabel={`${other.ask} ${other.go}`}
            style={{ minHeight: 44, flexDirection: "row", justifyContent: "center", alignItems: "center", gap: space[1] }}
          >
            <T v="body" tone="secondary">{other.ask}</T>
            <T v="bodyStrong" tone="link">{other.go}</T>
          </Press>
          <T v="caption" tone="tertiary" style={{ textAlign: "center" }}>{en.auth.terms}</T>
        </View>
      </View>
    </Screen>
  );
}
