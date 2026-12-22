// P02 Sign up: a phone number and nothing else. +234 is set; 080… and +234… both work.
// P02b Log in (owner, 19 Dec 2026: "there should be a login screen for general users interface"): the same screen in
// `mode="login"` for a player who already has an account. No password: the code is the proof, so after the code a
// returning player goes straight back to where they were (no location or preferences steps). Each screen links to the other.
// `role=owner` (the owner start from P27, 22 Dec 2026): the same phone and code with the owner's words; Otp then skips the
// player-only location and preferences steps and goes on to the business details, or, logging in, to merchant Today.
import { useState } from "react";
import { View } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useMutation } from "@tanstack/react-query";
import { ApiError } from "@arena/api";
import { en } from "@arena/copy";
import { Button, Icon, Input, Press, Row, T, c, space } from "@arena/ui-native";
import { api } from "@/lib/api";
import { useScenarios } from "@/dev/ScenarioSheet";
import { AuthFrame } from "./AuthFrame";
import { normalisePhone, param } from "./session";

export type AuthMode = "signup" | "login";

export function SignUp({ mode = "signup" }: { mode?: AuthMode }) {
  const router = useRouter();
  const { returnTo, role: roleParam } = useLocalSearchParams<{ returnTo?: string; role?: string }>();
  const role = param(roleParam) === "owner" ? "owner" : "";
  const owner = role === "owner";
  const offline = useScenarios().has("offline");
  const [raw, setRaw] = useState("");
  const [touched, setTouched] = useState(false);
  const e164 = normalisePhone(raw);
  const invalid = touched && raw.length > 0 && !e164;
  const login = mode === "login";
  const back = param(returnTo) ?? "";

  const send = useMutation({
    mutationFn: (phone: string) => api().auth.sendOtp(phone),
    onSuccess: (_, phone) => router.push({ pathname: "/otp", params: { phone, returnTo: back, mode, role } }),
  });
  const failure = send.error instanceof ApiError ? en.errors[send.error.code] : send.error ? en.errors.server_error : undefined;

  // The other door: sign up ↔ log in, swapping this screen so Back still leaves the flow.
  const other = login
    ? { ask: en.auth.newHere, go: en.auth.createAccount, to: "/sign-up" as const }
    : { ask: en.auth.haveAccount, go: en.auth.logIn, to: "/log-in" as const };

  return (
    <AuthFrame
      step={login || owner ? undefined : 1}
      title={login ? en.auth.loginTitle : en.auth.phoneTitle}
      lede={owner ? (login ? en.merchant.start.loginHint : en.merchant.start.phoneHint) : login ? en.auth.loginHint : en.auth.phoneHint}
      actions={
        <>
          {failure && (
            <Row style={{ gap: space[2] }} accessibilityRole="alert">
              <Icon name="alert" size={16} color={c.feedback.error} />
              <T v="caption" tone="error" style={{ flex: 1 }}>{failure}</T>
            </Row>
          )}
          <Button variant="go" loading={send.isPending} disabled={!e164 || offline} reason={offline ? en.errors.offline : undefined} onPress={() => e164 && send.mutate(e164)}>
            {en.auth.sendCode}
          </Button>
          <Press
            onPress={() => router.replace({ pathname: other.to, params: { returnTo: back, role } })}
            accessibilityRole="link"
            accessibilityLabel={`${other.ask} ${other.go}`}
            style={{ minHeight: 44, flexDirection: "row", justifyContent: "center", alignItems: "center", gap: space[1] }}
          >
            <T v="body" tone="secondary">{other.ask}</T>
            <T v="bodyStrong" tone="link">{other.go}</T>
          </Press>
        </>
      }
    >
      <View>
        <Input
          label={en.core.auth.phone}
          prefix="+234"
          value={raw}
          onChangeText={(t) => { setRaw(t); if (normalisePhone(t)) setTouched(true); }}
          onBlur={() => setTouched(true)}
          helper={en.core.auth.phoneHelper}
          error={invalid ? en.core.auth.phoneError : undefined}
          keyboardType="phone-pad"
          textContentType="telephoneNumber"
          autoComplete="tel"
          autoFocus
          returnKeyType="done"
          onSubmitEditing={() => e164 && !offline && send.mutate(e164)}
        />
      </View>
    </AuthFrame>
  );
}
