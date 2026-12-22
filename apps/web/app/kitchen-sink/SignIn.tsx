"use client";
// Ways in (owner, 22 Dec 2026, 14:10: "sign up flows for both users should have different options, phone, gmail, appleid,
// social link.. and all uses passeword .. no OTP"; about 14:21: "continue, social media (fb, x, IG, Tiktok)"). Apple and
// Google as full-width buttons, the social row of round buttons, the quiet "or", and the password field with its rule.
// Every state: default, hover, focus, connecting, disabled; the rule to do, met, and the errors. Used by /m/start.
import { useState } from "react";
import { en } from "@arena/copy";
import { OrDivider, PasswordField, ProviderButton, SocialButton, SocialRow } from "@arena/ui-web";
import { Section, Spec } from "./Section";
import s from "./ks.module.css";

const D = en.merchantWeb.ownerStartDesk;

export function SignIn() {
  const [typed, setTyped] = useState("match");
  const [fresh, setFresh] = useState("goal2026!");
  return (
    <Section id="signin" title="Sign-in" note="Apple and Google, the social row, or a number and a password · no codes">
      <div className={s.specs}>
        <Spec label="Provider buttons · Apple · Google · L 56 · M 48">
          <div className={s.col}>
            <ProviderButton provider="apple" />
            <ProviderButton provider="google" />
            <ProviderButton provider="google" size="m" />
          </div>
        </Spec>
        <Spec label="Provider · hover · focus">
          <div className={s.col}>
            <ProviderButton provider="apple" data-look="hover" />
            <ProviderButton provider="google" data-look="focus" />
          </div>
        </Spec>
        <Spec label="Provider · connecting, the other waits">
          <div className={s.col}>
            <ProviderButton provider="apple" disabled />
            <ProviderButton provider="google" loading />
          </div>
        </Spec>
        <Spec label="Social row · Facebook · X · Instagram · TikTok" wide>
          <SocialRow />
        </Spec>
        <Spec label="Social · default · hover · focus · connecting · disabled" wide>
          <div className={s.row}>
            <SocialButton provider="facebook" />
            <SocialButton provider="x" data-look="hover" />
            <SocialButton provider="instagram" data-look="focus" />
            <SocialButton provider="tiktok" loading />
            <SocialButton provider="facebook" disabled />
          </div>
        </Spec>
        <Spec label="Social row · while Google connects, every way in waits" wide>
          <SocialRow connecting="google" />
        </Spec>
        <Spec label="The quiet or">
          <div className={s.col}><OrDivider /></div>
        </Spec>
        <Spec label="Password · log in · hidden as typed">
          <div className={s.col}><PasswordField label={en.signIn.password} value={typed} onChange={(e) => setTyped(e.target.value)} /></div>
        </Spec>
        <Spec label="Password · shown (the eye says pressed)">
          <div className={s.col}><PasswordField label={en.signIn.password} defaultValue="Legends7pm" defaultShown /></div>
        </Spec>
        <Spec label="New password · the rule to do (a ring)">
          <div className={s.col}><PasswordField label={en.signIn.newPassword} isNew rule={en.signIn.rule} ruleMetLabel={D.account.ruleMet} defaultValue="goal" /></div>
        </Spec>
        <Spec label="New password · the rule met (a tick)">
          <div className={s.col}>
            <PasswordField label={en.signIn.newPassword} isNew rule={en.signIn.rule} ruleMet={fresh.length >= 8} ruleMetLabel={D.account.ruleMet} value={fresh} onChange={(e) => setFresh(e.target.value)} />
          </div>
        </Spec>
        <Spec label="New password · too short, said on submit">
          <div className={s.col}><PasswordField label={en.signIn.newPassword} isNew rule={en.signIn.rule} defaultValue="goal" error={en.errors.password_weak} /></div>
        </Spec>
        <Spec label="Password · wrong (Forgot password? sits under it)">
          <div className={s.col}><PasswordField label={en.signIn.password} defaultValue="legends" error={en.errors.password_wrong} /></div>
        </Spec>
        <Spec label="Password · disabled">
          <div className={s.col}><PasswordField label={en.signIn.password} defaultValue="legends" disabled /></div>
        </Spec>
      </div>
    </Section>
  );
}
