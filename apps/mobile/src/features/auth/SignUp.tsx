// P02 Sign up: a phone number and nothing else. +234 is set; 080… and +234… both work.
import { useState } from "react";
import { View } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useMutation } from "@tanstack/react-query";
import { ApiError } from "@arena/api";
import { en } from "@arena/copy";
import { Button, Icon, Input, Row, T, c, space } from "@arena/ui-native";
import { api } from "@/lib/api";
import { useScenarios } from "@/dev/ScenarioSheet";
import { AuthFrame } from "./AuthFrame";
import { normalisePhone, param } from "./session";

export function SignUp() {
  const router = useRouter();
  const { returnTo } = useLocalSearchParams<{ returnTo?: string }>();
  const offline = useScenarios().has("offline");
  const [raw, setRaw] = useState("");
  const [touched, setTouched] = useState(false);
  const e164 = normalisePhone(raw);
  const invalid = touched && raw.length > 0 && !e164;

  const send = useMutation({
    mutationFn: (phone: string) => api().auth.sendOtp(phone),
    onSuccess: (_, phone) => router.push({ pathname: "/otp", params: { phone, returnTo: param(returnTo) ?? "" } }),
  });
  const failure = send.error instanceof ApiError ? en.errors[send.error.code] : send.error ? en.errors.server_error : undefined;

  return (
    <AuthFrame
      step={1}
      title={en.auth.phoneTitle}
      lede={en.auth.phoneHint}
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
