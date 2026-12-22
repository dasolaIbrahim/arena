// Forgot password (owner, 22 Dec 2026, 14:10: passwords, never a code; about 14:54: a phone number or an email): the
// number or email, "Text me a link" or "Email me a link", then "Check your messages" (or "Check your email") with where it
// went, masked ("0803 ••• 4567", "t•••@gmail.com"). The link opens this screen at its last step (the demo has an "Open
// the link" button for it), "Set a new password", and saving signs in and goes back where they were (an owner to merchant
// Today). Back walks the steps backwards before it leaves.
import { useState } from "react";
import { View } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useMutation } from "@tanstack/react-query";
import { ApiError, type SignInId } from "@arena/api";
import { en } from "@arena/copy";
import { Button, Icon, PasswordField, PhoneOrEmailField, Row, T, buzz, c, groupPhone, space, type IdMode } from "@arena/ui-native";
import { api } from "@/lib/api";
import { useScenarios } from "@/dev/ScenarioSheet";
import { AuthFrame } from "./AuthFrame";
import { finishSignIn, localDigits, maskEmail, maskPhone, readId, type Role } from "./finish";
import { param } from "./session";

type Stage = "id" | "sent" | "new";
const MIN = 8;

export function Reset() {
  const router = useRouter();
  const p = useLocalSearchParams<{ phone?: string; email?: string; role?: string; returnTo?: string; stage?: string }>();
  const role: Role = param(p.role) === "owner" ? "owner" : "";
  const returnTo = param(p.returnTo) || undefined;
  const offline = useScenarios().has("offline");
  const [stage, setStage] = useState<Stage>(() => (param(p.stage) === "new" ? "new" : "id"));
  const [idMode, setIdMode] = useState<IdMode>(() => (param(p.email) ? "email" : "phone"));
  const [phone, setPhone] = useState(() => groupPhone(localDigits(param(p.phone))));
  const [email, setEmail] = useState(() => param(p.email) ?? "");
  const [touched, setTouched] = useState(false);
  const [password, setPassword] = useState("");
  const [again, setAgain] = useState(false);
  const id = readId(idMode, phone, email);
  const byEmail = idMode === "email";
  const typed = byEmail ? email : phone;
  const R = en.signIn.reset;

  const request = useMutation({
    mutationFn: (v: SignInId) => api().auth.requestPasswordReset(v),
    onSuccess: () => { buzz("success"); if (stage === "sent") setAgain(true); setStage("sent"); },
  });
  // TODO(api): the token comes from the link (arena.ng/reset?token=…), texted or emailed; the demo's "Open the link" passes a sample.
  const save = useMutation({
    mutationFn: (pass: string) => api().auth.resetPassword("demo-token", pass),
    onSuccess: (session) => { buzz("success"); finishSignIn(router, { session, isNew: false, role, returnTo, via: idMode, id }); },
  });
  const failure = (m: { error: unknown }) => (m.error instanceof ApiError ? en.errors[m.error.code as keyof typeof en.errors] ?? en.errors.server_error : m.error ? en.errors.server_error : undefined);
  const saveError = save.error instanceof ApiError && save.error.code === "password_weak" ? en.errors.password_weak : undefined;
  const general = stage === "new" ? (saveError ? undefined : failure(save)) : failure(request);
  const send = () => { if (id && !offline && !request.isPending) request.mutate(id); };

  const back = () => {
    if (stage === "new") { save.reset(); setStage("sent"); }
    else if (stage === "sent") { setAgain(false); setStage("id"); }
    else if (router.canGoBack()) router.back();
    else router.replace("/home");
  };
  const alert = general && (
    <Row style={{ gap: space[2] }} accessibilityRole="alert">
      <Icon name="alert" size={16} color={c.feedback.error} />
      <T v="caption" tone="error" style={{ flex: 1 }}>{general}</T>
    </Row>
  );

  if (stage === "new") {
    const ready = password.length >= MIN;
    return (
      <AuthFrame key="new" title={R.newTitle} onBack={back} scroll
        actions={<>{alert}<Button variant="go" loading={save.isPending} disabled={!ready || offline} reason={offline ? en.errors.offline : undefined} onPress={() => save.mutate(password)}>{R.save}</Button></>}>
        <PasswordField label={en.signIn.newPassword} isNew rule={en.signIn.rule} ruleMet={ready} error={saveError} value={password}
          onChangeText={(t) => { setPassword(t); if (saveError) save.reset(); }} autoFocus returnKeyType="go" onSubmitEditing={() => ready && !offline && save.mutate(password)} />
      </AuthFrame>
    );
  }

  if (stage === "sent" && id) {
    const where = id.phone ? R.sent(maskPhone(id.phone)) : R.sentEmail(maskEmail(id.email ?? ""));
    return (
      <AuthFrame key="sent" title={en.auth.resetSentTitle[idMode]} onBack={back}
        // The status says itself with a symbol as well as words (audit, 22 Dec 2026).
        lede={
          <Row style={{ gap: space[2], alignItems: "flex-start" }} accessibilityRole="text">
            <View style={{ paddingTop: space[1] }}><Icon name="check" size={16} color={c.text.primary} /></View>
            <T v="body" tone="secondary" style={{ flex: 1 }}>{where}</T>
          </Row>
        }
        actions={
          <>
            {alert}
            {again && <T v="caption" tone="secondary" style={{ textAlign: "center" }} accessibilityLiveRegion="polite">{en.auth.resetAgainSent[idMode]}</T>}
            <Button variant="go" onPress={() => setStage("new")}>{R.open}</Button>
            <Button variant="ghost" loading={request.isPending} disabled={offline} onPress={send}>{en.auth.resetAgain}</Button>
          </>
        }
      />
    );
  }

  return (
    <AuthFrame key="id" title={R.title} lede={byEmail ? R.lineEmail : R.line} onBack={back} scroll
      actions={<>{alert}<Button variant="go" loading={request.isPending} disabled={!id || offline} reason={offline ? en.errors.offline : undefined} onPress={send}>{byEmail ? R.sendEmail : R.send}</Button></>}>
      <View>
        <PhoneOrEmailField
          mode={idMode}
          onModeChange={(m) => { setIdMode(m); setTouched(false); }}
          phone={phone}
          email={email}
          onChangePhone={(t) => { setPhone(t); if (readId("phone", t, email)) setTouched(true); }}
          onChangeEmail={(t) => { setEmail(t); if (readId("email", phone, t)) setTouched(true); }}
          onBlur={() => setTouched(true)}
          error={touched && typed.trim().length > 0 && !id ? (byEmail ? en.signIn.emailInvalid : en.core.auth.phoneError) : undefined}
          autoFocus={!typed}
          returnKeyType="send"
          onSubmitEditing={send}
        />
      </View>
    </AuthFrame>
  );
}
