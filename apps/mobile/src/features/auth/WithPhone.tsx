// The phone-or-email path (owner, 22 Dec 2026, 14:10: "all uses passeword .. no OTP"; about 14:54: "for the phone input
// user should be able to switch between the phone or to email within the input"): a number or an email, and a password,
// on one screen. The field's own switch (Phone · Email) picks which; each keeps its value. Signing up, the password is
// new: the phone's keychain can offer one, and the rule under it ("At least 8 characters") gets a tick when it's met.
// Logging in: the password, and "Forgot password?" to a link by text or email (./Reset.tsx).
// Errors stay by the field they're about: a number or email that already has an account offers Log in with it carried
// over; a wrong password points at "Forgot password?". Offline, the button waits and says why.
import { useEffect, useRef, useState, type ComponentRef } from "react";
import { TextInput, View } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useMutation } from "@tanstack/react-query";
import { ApiError, type SignInId } from "@arena/api";
import { en } from "@arena/copy";
import { Button, Icon, PasswordField, PhoneOrEmailField, Press, Row, T, buzz, c, groupPhone, space, stack, type IdMode } from "@arena/ui-native";
import { api } from "@/lib/api";
import { useScenarios } from "@/dev/ScenarioSheet";
import { AuthFrame } from "./AuthFrame";
import { finishSignIn, localDigits, readId, route, type Role } from "./finish";
import { param } from "./session";

const MIN = 8;

export function WithPhone() {
  const router = useRouter();
  const p = useLocalSearchParams<{ mode?: string; role?: string; returnTo?: string; phone?: string; email?: string }>();
  const login = param(p.mode) === "login";
  const role: Role = param(p.role) === "owner" ? "owner" : "";
  const owner = role === "owner";
  const returnTo = param(p.returnTo) || undefined;
  const offline = useScenarios().has("offline");
  const [idMode, setIdMode] = useState<IdMode>(() => (param(p.email) ? "email" : "phone"));
  const [phone, setPhone] = useState(() => groupPhone(localDigits(param(p.phone))));
  const [email, setEmail] = useState(() => param(p.email) ?? "");
  const [password, setPassword] = useState("");
  const [touched, setTouched] = useState(false);
  const pw = useRef<ComponentRef<typeof TextInput>>(null);
  const typed = idMode === "phone" ? phone : email;
  const id = readId(idMode, phone, email);
  const ready = !!id && (login ? password.length > 0 : password.length >= MIN);

  const submit = useMutation({
    mutationFn: (v: { id: SignInId; password: string }) => (login ? api().auth.logIn(v.id, v.password) : api().auth.signUp(v.id, v.password)),
    onSuccess: (session, v) => { buzz("success"); finishSignIn(router, { session, isNew: !login, role, returnTo, via: v.id.phone ? "phone" : "email", id: v.id }); },
    onError: () => buzz("warning"),
  });
  const go = () => { if (ready && !offline && id && !submit.isPending) submit.mutate({ id, password }); };
  // A changed mode (the "Log in" offer) starts clean, with the number or email kept.
  useEffect(() => { submit.reset(); setPassword(""); }, [login]); // eslint-disable-line react-hooks/exhaustive-deps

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
  // The other mode, with the number or email carried over.
  const swap = () => router.setParams({ mode: login ? "signup" : "login", phone: byEmail ? "" : phone, email: byEmail ? email : "" });
  const typeId = (set: (t: string) => void) => (t: string) => {
    set(t);
    if (readId(idMode, idMode === "phone" ? t : phone, idMode === "email" ? t : email)) setTouched(true);
    if (taken) submit.reset();
  };

  return (
    <AuthFrame
      step={login || owner ? undefined : 1}
      title={login ? en.auth.logIn : en.auth.createTitle}
      lede={owner ? (login ? en.merchant.start.loginHint : en.merchant.start.phoneHint) : undefined}
      scroll
      actions={
        <>
          {general && (
            <Row style={{ gap: space[2] }} accessibilityRole="alert">
              <Icon name="alert" size={16} color={c.feedback.error} />
              <T v="caption" tone="error" style={{ flex: 1 }}>{general}</T>
            </Row>
          )}
          <Button variant="go" loading={submit.isPending} disabled={!ready || offline} reason={offline ? en.errors.offline : undefined} onPress={go}>
            {login ? en.auth.logIn : en.auth.create}
          </Button>
        </>
      }
    >
      <View style={{ gap: stack.group }}>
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
            autoFocus={!typed}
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
            autoFocus={!!typed}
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
    </AuthFrame>
  );
}
