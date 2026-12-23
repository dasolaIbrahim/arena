// Kit parts for the ways in (owner, 22 Dec 2026, 14:10: "sign up flows for both users should have different options,
// phone, gmail, appleid, social link.. and all uses passeword .. no OTP"; about 14:21: "continue, social media (fb, x, IG,
// Tiktok)"; about 14:54: "for signups, google before apple.. also for the phone input user should be able to switch
// between the phone or to email within the input"); reordered 23 Dec 2026 (owner: "signup page signup with phone/email
// should come before other options since its the primary button"): the field and password, the main button, a quiet "or",
// then Google, Apple and the social row. Players and owners, sign up and log in, use the same parts. Studio tooling: spec
// labels are spec words; the parts speak the product's copy. Screens: features/auth/SignUp.tsx (sign up and log in, one
// screen), Reset.tsx, YourName.tsx.
import { useState } from "react";
import { View } from "react-native";
import { en } from "@arena/copy";
import { MAIN_PROVIDERS, PROVIDERS, SOCIAL_PROVIDERS } from "@arena/icons";
import { Button, OrDivider, PasswordField, PasswordRule, PhoneOrEmailField, ProviderButton, ProviderMark, Row, SocialButton, space, type IdMode } from "@arena/ui-native";
import { Section, Spec } from "./parts";

/** Press shows itself by scaling to 0.97 while held; the kit holds it there to show the pressed state. */
const PRESSED = { transform: [{ scale: 0.97 }] };

export function SignInKit() {
  const [short, setShort] = useState("goal");
  const [long, setLong] = useState("goalnet2026");
  const [login, setLogin] = useState("football");
  const [mode, setMode] = useState<IdMode>("phone");
  const [phone, setPhone] = useState("803 123 4567");
  const [email, setEmail] = useState("tobi@gmail.com");
  const [badMode, setBadMode] = useState<IdMode>("email");
  const [bad, setBad] = useState("tobi@gmail");
  return (
    <Section title="Ways in" note="A phone number or email with a password and the main button first, then a quiet or, then Google · Apple · Facebook · X · Instagram · TikTok · no codes">
      <Spec label="The order on sign up and log in · field and password, the main button (Signal), the quiet or, Google, Apple, the social row">
        <View style={{ gap: space[4] }}>
          <PhoneOrEmailField mode="phone" onModeChange={() => {}} phone="" email="" onChangePhone={() => {}} onChangeEmail={() => {}} />
          <PasswordField label={en.signIn.newPassword} isNew value="" onChangeText={() => {}} rule={en.signIn.rule} ruleMet={false} />
          <Button variant="primary" disabled>{en.auth.create}</Button>
          <OrDivider />
          {MAIN_PROVIDERS.map((p) => <ProviderButton key={p} provider={p} onPress={() => {}} />)}
          <Row style={{ gap: space[4], justifyContent: "center" }}>
            {SOCIAL_PROVIDERS.map((p) => <SocialButton key={p} provider={p} onPress={() => {}} />)}
          </Row>
        </View>
      </Spec>
      <Spec label="The quiet or · a hairline either side of one small word · between the main button and the companies">
        <OrDivider />
      </Spec>
      <Spec label="Provider button · Google then Apple, under the or, secondary in weight · 56 pt, raised tone, mark 20 px">
        {MAIN_PROVIDERS.map((p) => <ProviderButton key={p} provider={p} onPress={() => {}} />)}
      </Spec>
      <Spec label="Provider button · pressed (0.97) · connecting, the others disabled">
        <View style={PRESSED}><ProviderButton provider="google" onPress={() => {}} /></View>
        <ProviderButton provider="google" loading />
        <ProviderButton provider="apple" disabled />
      </Spec>
      <Spec label="Social buttons · one row, one group (Social accounts) · 56 pt circles, mark 24 px">
        <Row style={{ gap: space[4] }}>
          {SOCIAL_PROVIDERS.map((p) => <SocialButton key={p} provider={p} onPress={() => {}} />)}
        </Row>
      </Spec>
      <Spec label="Social button · default · pressed · connecting · disabled">
        <Row style={{ gap: space[4] }}>
          <SocialButton provider="facebook" onPress={() => {}} />
          <View style={PRESSED}><SocialButton provider="x" onPress={() => {}} /></View>
          <SocialButton provider="tiktok" loading />
          <SocialButton provider="instagram" disabled />
        </Row>
      </Spec>
      <Spec label="Marks · as each company publishes them; the one-colour marks take the label's colour" wrap>
        {PROVIDERS.map((p) => <ProviderMark key={p} provider={p} size={24} />)}
      </Spec>
      <Spec label="Phone or email · one field, the switch inside it (Phone · Email, 44 pt each, the active side raised) · try it">
        <PhoneOrEmailField mode={mode} onModeChange={setMode} phone={phone} email={email} onChangePhone={setPhone} onChangeEmail={setEmail} />
      </Spec>
      <Spec label="Phone or email · phone side, empty (+234 and the format hint)">
        <PhoneOrEmailField mode="phone" onModeChange={() => {}} phone="" email="" onChangePhone={() => {}} onChangeEmail={() => {}} />
      </Spec>
      <Spec label="Phone or email · large text (1.2× and up): the switch moves above, the field keeps its width">
        <PhoneOrEmailField stacked mode="phone" onModeChange={() => {}} phone="803 123 4567" email="" onChangePhone={() => {}} onChangeEmail={() => {}} />
      </Spec>
      <Spec label="Phone or email · email side, not an email yet">
        <PhoneOrEmailField mode={badMode} onModeChange={setBadMode} phone="" email={bad} onChangePhone={() => {}} onChangeEmail={setBad}
          error={badMode === "email" ? en.signIn.emailInvalid : undefined} />
      </Spec>
      <Spec label="Password · new · rule not met yet (hollow ring)">
        <PasswordField label={en.signIn.newPassword} isNew value={short} onChangeText={setShort} rule={en.signIn.rule} ruleMet={short.length >= 8} />
      </Spec>
      <Spec label="Password · new · rule met (tick + words, never colour alone)">
        <PasswordField label={en.signIn.newPassword} isNew value={long} onChangeText={setLong} rule={en.signIn.rule} ruleMet={long.length >= 8} />
      </Spec>
      <Spec label="Password · log in · wrong (the error replaces the rule)">
        <PasswordField label={en.signIn.password} value={login} onChangeText={setLogin} error={en.errors.password_wrong} />
      </Spec>
      <Spec label="Rule line · not met · met">
        <PasswordRule text={en.signIn.rule} met={false} />
        <PasswordRule text={en.signIn.rule} met />
      </Spec>
    </Section>
  );
}
