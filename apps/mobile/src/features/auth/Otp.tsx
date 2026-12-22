// P03 Enter the code: six cells, a resend countdown, a shake when it's wrong, a quiet check when it's right.
// An owner (`role=owner`, the owner start) skips the player-only location and preferences: a new one goes on to the
// business details (M02), a returning one lands in merchant mode on Today.
import { useEffect, useRef, useState } from "react";
import { View } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useMutation } from "@tanstack/react-query";
import { ApiError } from "@arena/api";
import { en } from "@arena/copy";
import { phone as fmtPhone } from "@arena/format";
import { font } from "@arena/tokens";
import { Button, Icon, OtpField, Press, Row, T, buzz, c, space } from "@arena/ui-native";
import { api } from "@/lib/api";
import { useApp } from "@/lib/store";
import { endNewOwner } from "@/features/merchant/arenas";
import { ownerId } from "@/features/merchant/data";
import { AuthFrame } from "./AuthFrame";
import { afterAuth, param } from "./session";

const RESEND_SECONDS = 42;

export function Otp() {
  const router = useRouter();
  const p = useLocalSearchParams<{ phone?: string; returnTo?: string; mode?: string; role?: string }>();
  const owner = param(p.role) === "owner";
  const phone = param(p.phone) ?? "";
  const returnTo = param(p.returnTo) || undefined;
  /** Logging in: the code is the whole proof, so a returning player skips location and preferences. */
  const login = param(p.mode) === "login";
  const [code, setCode] = useState("");
  const [state, setState] = useState<"idle" | "wrong" | "success">("idle");
  const [resendIn, setResendIn] = useState(RESEND_SECONDS);
  const [sentAgain, setSentAgain] = useState(false);
  const done = useRef(false);

  useEffect(() => {
    if (resendIn <= 0) return;
    const id = setInterval(() => setResendIn((s) => s - 1), 1000);
    return () => clearInterval(id);
  }, [resendIn > 0]); // eslint-disable-line react-hooks/exhaustive-deps

  const resend = useMutation({
    mutationFn: () => api().auth.sendOtp(phone),
    onSuccess: () => { setResendIn(RESEND_SECONDS); setSentAgain(true); setCode(""); setState("idle"); },
  });

  const verify = useMutation({
    mutationFn: (c: string) => api().auth.verifyOtp(phone, c),
    onSuccess: (session) => {
      if (done.current) return;
      done.current = true;
      setState("success");
      buzz("success");
      setTimeout(() => {
        useApp.getState().setSession(session);
        if (owner) {
          // An owner has met ARENA already: no walkthrough on the next open.
          useApp.getState().markWalkthroughSeen();
          if (login) {
            // An existing owner account: the demo owner's day, in merchant mode, under the green arrival cover.
            endNewOwner();
            useApp.getState().setMode("merchant", ownerId);
            router.replace({ pathname: "/today", params: { switched: "1" } });
          } else router.replace({ pathname: "/merchant-signup", params: { start: "1", phone } });
        } else if (login) router.replace(afterAuth(returnTo));
        else router.push({ pathname: "/location", params: { returnTo: returnTo ?? "" } });
      }, 400);
    },
    onError: (e) => {
      if (e instanceof ApiError && e.code === "otp_wrong") {
        setState("wrong");
        setTimeout(() => setCode(""), 300);
      }
    },
  });
  const failure = verify.error instanceof ApiError && verify.error.code !== "otp_wrong" ? en.errors[verify.error.code] : undefined;

  return (
    <AuthFrame
      step={login || owner ? undefined : 2}
      title={en.auth.codeTitle}
      lede={
        <Row style={{ gap: space[2], flexWrap: "wrap" }}>
          <T v="body" tone="secondary">{en.auth.codeSent(fmtPhone(phone))}</T>
          <T v="body" tone="secondary">·</T>
          <Press onPress={() => router.back()} accessibilityRole="link" style={{ minHeight: 44, marginVertical: (font.scale.body.line - 44) / 2, justifyContent: "center" }}>
            <T v="bodyStrong" tone="link">{en.core.auth.change}</T>
          </Press>
        </Row>
      }
      actions={
        <>
          {failure && (
            <Row style={{ gap: space[2] }} accessibilityRole="alert">
              <Icon name="alert" size={16} color={c.feedback.error} />
              <T v="caption" tone="error" style={{ flex: 1 }}>{failure}</T>
            </Row>
          )}
          {resendIn <= 0 && state !== "success" && (
            <Button variant="ghost" size="m" loading={resend.isPending} onPress={() => resend.mutate()}>{en.core.auth.callInstead}</Button>
          )}
        </>
      }
    >
      <View style={{ gap: space[4] }}>
        <OtpField
          length={6}
          value={code}
          onChange={(v) => { setCode(v); if (state === "wrong") setState("idle"); }}
          onComplete={(v) => { if (!verify.isPending && state !== "success") verify.mutate(v); }}
          state={state}
          error={en.errors.otp_wrong}
          resendIn={resendIn}
          resendLabel={en.auth.resend}
          resendInLabel={en.auth.resendIn}
          onResend={() => resend.mutate()}
          label={en.auth.codeTitle}
        />
        {sentAgain && resendIn > RESEND_SECONDS - 6 && (
          <Row style={{ gap: space[2] }} accessibilityLiveRegion="polite">
            <Icon name="check" size={16} color={c.text.secondary} />
            <T v="caption" tone="secondary">{en.core.auth.sentAgain}</T>
          </Row>
        )}
      </View>
    </AuthFrame>
  );
}
