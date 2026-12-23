"use client";
// Ways in (owner, 22 Dec 2026, 14:10: "sign up flows for both users should have different options, phone, gmail, appleid,
// social link.. and all uses passeword .. no OTP"; about 14:21: "continue, social media (fb, x, IG, Tiktok)"; about 14:54:
// "for signups, google before apple.. also for the phone input user should be able to switch between the phone or to email
// within the input"); reordered 23 Dec 2026 (owner: "signup page signup with phone/email should come before other options
// since its the primary button"). The phone or email field with its switch and the password field with its rule, the main
// button under them, the quiet "or", then Google and Apple as full-width buttons and the social row of round buttons.
// Every state: default, hover, focus, connecting, disabled; phone and email; the rule to do, met, and the errors. Used by
// /m/start and Settings → Sign-in.
import { useState, type ComponentProps } from "react";
import { en } from "@arena/copy";
import { Button, OrDivider, PasswordField, PhoneOrEmailField, ProviderButton, SocialButton, SocialRow, type PhoneOrEmail } from "@arena/ui-web";
import { Section, Spec } from "./Section";
import s from "./ks.module.css";

const D = en.merchantWeb.ownerStartDesk;

/** The phone or email field with its own value, so each spec can be typed in and switched. */
function Who({ initial, ...rest }: { initial: PhoneOrEmail } & Omit<ComponentProps<typeof PhoneOrEmailField>, "value" | "onChange">) {
  const [v, setV] = useState(initial);
  return <PhoneOrEmailField value={v} onChange={setV} {...rest} />;
}

export function SignIn() {
  const [typed, setTyped] = useState("match");
  const [fresh, setFresh] = useState("goal2026!");
  return (
    <Section id="signin" title="Sign-in" note="A phone number or email and a password with the main button first, then the quiet or, then Google and Apple and the social row · no codes">
      <div className={s.specs}>
        <Spec label="The order on sign up and log in · field and password, the main button (Signal), the quiet or, Google, Apple, the social row">
          <div className={s.col}>
            <Who initial={{ mode: "phone", phone: "", email: "" }} />
            <PasswordField label={en.signIn.newPassword} isNew rule={en.signIn.rule} ruleMetLabel={D.account.ruleMet} defaultValue="" />
            <Button variant="go" size="l" block>{D.account.create}</Button>
            <OrDivider />
            <ProviderButton provider="google" />
            <ProviderButton provider="apple" />
            <SocialRow />
          </div>
        </Spec>
        <Spec label="Provider buttons · Google · Apple · L 56 · M 48 · secondary in weight, under the or">
          <div className={s.col}>
            <ProviderButton provider="google" />
            <ProviderButton provider="apple" />
            <ProviderButton provider="google" size="m" />
          </div>
        </Spec>
        <Spec label="Provider · hover · focus">
          <div className={s.col}>
            <ProviderButton provider="google" data-look="hover" />
            <ProviderButton provider="apple" data-look="focus" />
          </div>
        </Spec>
        <Spec label="Provider · connecting, the other waits">
          <div className={s.col}>
            <ProviderButton provider="google" loading />
            <ProviderButton provider="apple" disabled />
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
        <Spec label="Phone or email · desk width · +234 before the number · the switch at its edge · an @ or a letter switches it to email" wide>
          <div className={s.row}>
            <Who className={s.atDesk} initial={{ mode: "phone", phone: "803 123 4567", email: "" }} />
            <Who className={s.atDesk} initial={{ mode: "email", phone: "", email: "seyi@legendscourt.ng" }} />
          </div>
        </Spec>
        <Spec label="Phone or email · phone width (the field 340 or less) · +234 steps aside so the number stays whole" wide>
          <div className={s.row}>
            <Who className={s.atPhone} initial={{ mode: "phone", phone: "803 123 4567", email: "" }} />
            <Who className={s.atPhone} initial={{ mode: "email", phone: "", email: "seyi@legendscourt.ng" }} />
          </div>
        </Spec>
        <Spec label="The quiet or · between the main button and the companies">
          <div className={s.col}><OrDivider /></div>
        </Spec>
        <Spec label="Phone or email · empty, waiting for either">
          <div className={s.col}><Who initial={{ mode: "phone", phone: "", email: "" }} /></div>
        </Spec>
        <Spec label="Phone or email · not a mobile number, said on submit">
          <div className={s.col}><Who initial={{ mode: "phone", phone: "803 12", email: "" }} error={D.account.phoneBad} /></div>
        </Spec>
        <Spec label="Phone or email · not an email, said on submit">
          <div className={s.col}><Who initial={{ mode: "email", phone: "", email: "seyi@legends" }} error={en.signIn.emailInvalid} /></div>
        </Spec>
        <Spec label="Phone or email · disabled">
          <div className={s.col}><Who initial={{ mode: "phone", phone: "803 123 4567", email: "" }} disabled /></div>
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
