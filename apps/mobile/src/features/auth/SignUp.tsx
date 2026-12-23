// P02 Sign up and P02b Log in, one screen (owner, 22 Dec 2026, 14:10: "sign up flows for both users should have different
// options, phone, gmail, appleid, social link.. and all uses passeword .. no OTP"; about 14:21: "social media (fb, x, IG,
// Tiktok)"; about 14:54: "for signups, google before apple" and "for the phone input user should be able to switch
// between the phone or to email within the input"). Reordered 23 Dec 2026 (owner: "signup page signup with phone/email
// should come before other options since its the primary button"). The same screen for players and owners, signing up or
// logging in. Top to bottom, under the Live Pin and the headline:
//   1. the phone-or-email field (Phone · Email inside it) and the password,
//   2. the main button, in Signal, right under them (Create account · Log in),
//   3. a quiet "or",
//   4. Continue with Google, then Apple (secondary weight), then the round row: Facebook, X, Instagram, TikTok,
//   then the other door and the terms.
// The owner's order wins over "the primary action in the bottom third" here: the button sits under the fields, and the
// screen scrolls above the keyboard so the fields and the button stay in view. Owners (`role=owner`, from P27) keep P27's
// headline. No codes: every account uses a password. A company's sheet opens for about 800 ms ("Connecting…"), every other
// way in waits, then the session goes where ./finish.ts sends it. Errors stay by what they're about: a number or email that
// already has an account offers Log in with it carried over; a wrong password points at "Forgot password?"; a company's
// cancelled sheet is one quiet line above its buttons. The pitch drawing that used to fill the middle went in the audit of
// 22 Dec 2026 (decoration with no information, docs/10).
import { useRef, useState, type ComponentRef } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, TextInput, View } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useMutation } from "@tanstack/react-query";
import Animated, { FadeIn, ReduceMotion } from "react-native-reanimated";
import { ApiError, type AuthProvider, type SignInId } from "@arena/api";
import { PinMark } from "@arena/brand/native";
import { en } from "@arena/copy";
import { MAIN_PROVIDERS, SOCIAL_PROVIDERS, type IconName } from "@arena/icons";
import {
  Button, Icon, OrDivider, PasswordField, PhoneOrEmailField, Press, ProviderButton, Row, SocialButton, T, buzz, c, dur, ease, groupPhone, space, stack,
  type IdMode,
} from "@arena/ui-native";
import { api } from "@/lib/api";
import { useScenarios } from "@/dev/ScenarioSheet";
import { Screen, TopBar } from "@/features/shared/Screen";
import { finishSignIn, localDigits, readId, route, wait, type Role } from "./finish";
import { param } from "./session";

export type AuthMode = "signup" | "login";

/** How long a company's sign-in sheet takes in the demo: long enough to see "Connecting…", short enough not to wait. */
const SHEET_MS = 800;
/** The password rule: 8 or more characters (en.signIn.rule). */
const MIN = 8;

export function SignUp({ mode = "signup" }: { mode?: AuthMode }) {
  const router = useRouter();
  const p = useLocalSearchParams<{ returnTo?: string; role?: string; phone?: string; email?: string }>();
  const role: Role = param(p.role) === "owner" ? "owner" : "";
  const owner = role === "owner";
  const returnTo = param(p.returnTo) || undefined;
  const login = mode === "login";
  const offline = useScenarios().has("offline");

  // The number or email, and the password.
  const [idMode, setIdMode] = useState<IdMode>(() => (param(p.email) ? "email" : "phone"));
  const [phone, setPhone] = useState(() => groupPhone(localDigits(param(p.phone))));
  const [email, setEmail] = useState(() => param(p.email) ?? "");
  const [password, setPassword] = useState("");
  const [touched, setTouched] = useState(false);
  const pw = useRef<ComponentRef<typeof TextInput>>(null);
  /** Arriving with a number or email already in (the "Log in" offer): the cursor goes to the password. */
  const [carried] = useState(() => !!(param(p.phone) || param(p.email)));
  const typed = idMode === "phone" ? phone : email;
  const id = readId(idMode, phone, email);
  const ready = !!id && (login ? password.length > 0 : password.length >= MIN);

  // A company's way in.
  const [busy, setBusy] = useState<AuthProvider | null>(null);
  const [note, setNote] = useState<{ text: string; icon: IconName; error: boolean } | null>(null);

  const submit = useMutation({
    mutationFn: (v: { id: SignInId; password: string }) => (login ? api().auth.logIn(v.id, v.password) : api().auth.signUp(v.id, v.password)),
    onSuccess: (session, v) => { buzz("success"); finishSignIn(router, { session, isNew: !login, role, returnTo, via: v.id.phone ? "phone" : "email", id: v.id }); },
    onError: () => buzz("warning"),
  });
  const go = () => { if (ready && !offline && !busy && id && !submit.isPending) { setNote(null); submit.mutate({ id, password }); } };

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

  const code = submit.error instanceof ApiError ? submit.error.code : submit.error ? "server_error" : undefined;
  const taken = code === "account_exists" || code === "no_account";
  const byEmail = idMode === "email";
  const idError = touched && typed.trim().length > 0 && !id ? (byEmail ? en.signIn.emailInvalid : en.core.auth.phoneError)
    : code === "account_exists" ? (byEmail ? en.auth.emailErrors.account_exists : en.errors.account_exists)
    : code === "no_account" ? en.signIn.noAccount[idMode]
    : undefined;
  const passwordError = code === "password_wrong" ? (byEmail ? en.auth.emailErrors.password_wrong : en.errors.password_wrong)
    : code === "password_weak" ? en.errors.password_weak : undefined;
  const general = code && !taken && !passwordError ? en.errors[code as keyof typeof en.errors] ?? en.errors.server_error : undefined;
  const typeId = (set: (t: string) => void) => (t: string) => {
    set(t);
    if (readId(idMode, idMode === "phone" ? t : phone, idMode === "email" ? t : email)) setTouched(true);
    if (taken) submit.reset();
  };

  // The other door: sign up ↔ log in, swapping this screen so Back still leaves the flow.
  const other = login
    ? { ask: en.auth.needAccount, go: en.auth.signUp, to: "/sign-up" }
    : { ask: en.auth.haveAccount, go: en.auth.logIn, to: "/log-in" };
  // "Log in" / "Sign up" under a number or email that has (or hasn't) an account: the other mode, with it carried over.
  const swap = () => router.replace(route(other.to, { returnTo, role, phone: byEmail ? undefined : phone, email: byEmail ? email : undefined }));

  const title = login ? en.auth.loginTitle : owner ? en.account.merchantTitle : en.auth.chooseTitle;
  const lede = login ? (owner ? en.merchant.start.loginLede : en.auth.loginLede) : owner ? en.merchant.start.chooseLede : en.auth.chooseLede;
  const waiting = !!busy || submit.isPending;

  return (
    <Screen bottom="none" scroll={false}>
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={{ flex: 1 }}>
        <TopBar onBack="router" />
        {/* The whole screen scrolls above the keyboard (the fields and the main button stay in view) and on a small or
            zoomed screen. */}
        <ScrollView style={{ flex: 1 }} contentContainerStyle={{ flexGrow: 1, paddingTop: space[4], paddingBottom: space[2] }} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
          {/* The head: the Live Pin (its dot pulses), the headline, one line. */}
          <View style={{ gap: stack.item }}>
            <Animated.View entering={FadeIn.duration(dur.enter).easing(ease).reduceMotion(ReduceMotion.System)} aria-hidden>
              <PinMark size={40} dot="live" pulse />
            </Animated.View>
            <T v="displayM" accessibilityRole="header">{title}</T>
            <T v="body" tone="secondary">{lede}</T>
          </View>

          {/* 1 · The phone number or email, and the password. */}
          <View style={{ gap: stack.group, marginTop: stack.block }}>
            <View style={{ gap: space[1] }}>
              <PhoneOrEmailField
                mode={idMode}
                onModeChange={(m) => { setIdMode(m); setTouched(false); if (taken) submit.reset(); }}
                phone={phone}
                email={email}
                onChangePhone={typeId(setPhone)}
                onChangeEmail={typeId(setEmail)}
                onBlur={() => setTouched(true)}
                error={idError}
                returnKeyType="next"
                onSubmitEditing={() => pw.current?.focus()}
              />
              {taken && (
                <Press onPress={swap} accessibilityRole="button" style={{ minHeight: 44, alignSelf: "flex-start", justifyContent: "center" }}>
                  <T v="label" tone="link">{code === "account_exists" ? en.auth.logIn : en.auth.signUp}</T>
                </Press>
              )}
            </View>
            <View style={{ gap: space[1] }}>
              <PasswordField
                ref={pw}
                label={login ? en.signIn.password : en.signIn.newPassword}
                isNew={!login}
                rule={login ? undefined : en.signIn.rule}
                ruleMet={password.length >= MIN}
                error={passwordError}
                value={password}
                onChangeText={(t) => { setPassword(t); if (passwordError) submit.reset(); }}
                autoFocus={carried}
                returnKeyType="go"
                onSubmitEditing={go}
              />
              {login && (
                // One left edge with the field's own notes (audit, 22 Dec 2026).
                <Press onPress={() => router.push(route("/reset-password", { phone: byEmail ? undefined : phone, email: byEmail ? email : undefined, role, returnTo }))}
                  accessibilityRole="link" style={{ minHeight: 44, alignSelf: "flex-start", justifyContent: "center" }}>
                  <T v="label" tone="link">{en.signIn.forgot}</T>
                </Press>
              )}
            </View>
          </View>

          {/* 2 · The main button, under the fields. Offline, the way in waits and says why. */}
          <View style={{ gap: space[3], marginTop: stack.group }}>
            {general && (
              <Row style={{ gap: space[2], alignItems: "flex-start" }} accessibilityRole="alert">
                <View style={{ paddingTop: 2 }}><Icon name="alert" size={16} color={c.feedback.error} /></View>
                <T v="caption" tone="error" style={{ flex: 1 }}>{general}</T>
              </Row>
            )}
            <Button variant="primary" loading={submit.isPending} disabled={!ready || offline || !!busy} onPress={go}>
              {login ? en.auth.logIn : en.auth.create}
            </Button>
            {offline && (
              <Row style={{ gap: space[2], alignItems: "flex-start" }} accessibilityRole="alert" accessibilityLiveRegion="polite">
                <View style={{ paddingTop: 2 }}><Icon name="offline" size={16} color={c.text.secondary} /></View>
                <T v="caption" tone="secondary" style={{ flex: 1 }}>{en.errors.offline}</T>
              </Row>
            )}
          </View>

          {/* 3 · The quiet "or", then 4 · the companies: Google, Apple, the social row. Secondary in weight. */}
          <View style={{ gap: space[4], marginTop: stack.group }}>
            <OrDivider />
            {note && (
              // On the head's left edge; the symbol stays by the first line when the words wrap.
              <Row style={{ gap: space[2], alignItems: "flex-start" }} accessibilityRole="alert" accessibilityLiveRegion="polite">
                <View style={{ paddingTop: 2 }}><Icon name={note.icon} size={16} color={note.error ? c.feedback.error : c.text.secondary} /></View>
                <T v="caption" tone={note.error ? "error" : "secondary"} style={{ flex: 1 }}>{note.text}</T>
              </Row>
            )}
            <View style={{ gap: space[3] }}>
              {MAIN_PROVIDERS.map((pr) => (
                <ProviderButton key={pr} provider={pr} loading={busy === pr} disabled={offline || submit.isPending || (!!busy && busy !== pr)} onPress={() => void withProvider(pr)} />
              ))}
            </View>
            <View role="group" aria-label={en.signIn.social} style={{ flexDirection: "row", justifyContent: "center", gap: space[4] }}>
              {SOCIAL_PROVIDERS.map((pr) => (
                <SocialButton key={pr} provider={pr} loading={busy === pr} disabled={offline || submit.isPending || (!!busy && busy !== pr)} onPress={() => void withProvider(pr)} />
              ))}
            </View>
          </View>

          {/* Under them the other door and the terms. */}
          <View style={{ gap: space[1], marginTop: stack.group }}>
            <Press
              onPress={() => router.replace(route(other.to, { returnTo, role }))}
              disabled={waiting}
              accessibilityRole="link"
              accessibilityLabel={`${other.ask} ${other.go}`}
              style={{ minHeight: 44, flexDirection: "row", justifyContent: "center", alignItems: "center", gap: space[1] }}
            >
              <T v="body" tone="secondary">{other.ask}</T>
              <T v="bodyStrong" tone="link">{other.go}</T>
            </Press>
            <T v="caption" tone="tertiary" style={{ textAlign: "center" }}>{en.auth.terms}</T>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
}
