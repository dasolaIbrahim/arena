// The parts every way in uses (owner, 22 Dec 2026, 14:10: "sign up flows for both users should have different options,
// phone, gmail, appleid, social link.. and all uses passeword .. no OTP"; about 14:21: "social media (fb, x, IG, Tiktok)"):
// a full-width button for Apple and Google, a round one for each social account, and the password field. Players and
// owners, sign up and log in, all the same.
import { useEffect, useRef, useState, type ComponentRef, type Ref } from "react";
import { View, useWindowDimensions, type TextInput, type TextInputProps } from "react-native";
import Svg, { Circle, Path } from "react-native-svg";
import Animated, { cancelAnimation, Easing, ReduceMotion, useAnimatedStyle, useReducedMotion, useSharedValue, withRepeat, withTiming } from "react-native-reanimated";
import { svgA11y } from "@arena/brand/native";
import { en } from "@arena/copy";
import { PROVIDER_MARKS, type Provider } from "@arena/icons";
import { c, dur, ease, radius, space } from "./theme";
import { Icon, Press, Row, T } from "./primitives";
import { Input } from "./forms";
import { buzz } from "./now";

/** A company's own mark, as it publishes it (never recoloured; Apple's one colour takes the label's). */
export function ProviderMark({ provider, size = 20, color = c.text.primary }: { provider: Provider; size?: number; color?: string }) {
  const m = PROVIDER_MARKS[provider];
  return (
    <Svg width={size} height={size} viewBox={`0 0 ${m.viewBox.width} ${m.viewBox.height}`} {...svgA11y()}>
      {m.backing && <Circle cx={m.backing.cx} cy={m.backing.cy} r={m.backing.r} fill={m.backing.fill} />}
      {m.parts.map((p, i) => <Path key={i} d={p.d} fill={p.fill === "currentColor" ? color : p.fill} />)}
    </Svg>
  );
}

/** A small ring that turns while the company's sheet is open. Reduced motion: it holds still; "Connecting…" says it. */
function Spinner({ color, size = 20 }: { color: string; size?: number }) {
  const still = useReducedMotion();
  const turn = useSharedValue(0);
  useEffect(() => {
    if (still) return;
    turn.value = withRepeat(withTiming(360, { duration: 800, easing: Easing.linear }), -1, false);
    return () => cancelAnimation(turn);
  }, [still, turn]);
  const spin = useAnimatedStyle(() => ({ transform: [{ rotate: `${turn.value}deg` }] }));
  return (
    <Animated.View style={[{ width: size, height: size }, spin]}>
      <Svg width={size} height={size} viewBox="0 0 20 20" {...svgA11y()}>
        <Circle cx={10} cy={10} r={8} stroke={color} strokeOpacity={0.24} strokeWidth={2} fill="none" />
        <Path d="M10 2a8 8 0 0 1 8 8" stroke={color} strokeWidth={2} strokeLinecap="round" fill="none" />
      </Svg>
    </Animated.View>
  );
}

const MARK = 20;
/** The mark sits at the button's left padding; the label is centred on the whole button, so the side room is equal. */
const SIDE = space[6] + MARK + space[3];

/**
 * "Continue with Apple / Google": the same 56 height and pill as Button, on the raised tone, the company's mark
 * at 20 px on the left, the label centred (at large text sizes it wraps to two lines and the button grows). While its sheet is open it shows a small spinner and "Connecting…"; the other
 * ways in disable meanwhile (the screen passes `disabled`).
 */
export function ProviderButton({ provider, label = en.signIn.withProvider[provider], onPress, loading, disabled }: {
  provider: Provider; label?: string; onPress?: () => void; loading?: boolean; disabled?: boolean;
}) {
  const fg = disabled ? c.text.secondary : c.text.primary;
  const words = loading ? en.signIn.connecting : label;
  return (
    <Press
      disabled={disabled || loading}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={loading ? `${label}, ${en.signIn.connecting}` : label}
      accessibilityState={{ disabled: !!disabled, busy: !!loading }}
      style={{ minHeight: 56, borderRadius: radius.pill, backgroundColor: c.surface.raised, justifyContent: "center", paddingHorizontal: SIDE, paddingVertical: space[2] }}
    >
      <View style={{ position: "absolute", left: space[6], opacity: disabled ? 0.48 : 1 }}>
        {loading ? <Spinner color={fg} size={MARK} /> : <ProviderMark provider={provider} size={MARK} color={fg} />}
      </View>
      <T v="button" numberOfLines={2} style={{ color: fg, textAlign: "center" }}>{words}</T>
    </Press>
  );
}

/**
 * The social row's round button (Facebook, X, Instagram, TikTok): a 56 pt circle on the raised tone, the mark at 24 px in
 * Chalk. Connecting: the mark becomes the small spinner. The row is one group (the screen labels it); each button says
 * "Continue with …".
 */
export function SocialButton({ provider, onPress, loading, disabled }: { provider: Provider; onPress?: () => void; loading?: boolean; disabled?: boolean }) {
  const fg = disabled ? c.text.secondary : c.text.primary;
  return (
    <Press
      disabled={disabled || loading}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={loading ? `${en.signIn.withProvider[provider]}, ${en.signIn.connecting}` : en.signIn.withProvider[provider]}
      accessibilityState={{ disabled: !!disabled, busy: !!loading }}
      style={{ width: 56, height: 56, borderRadius: 28, backgroundColor: c.surface.raised, alignItems: "center", justifyContent: "center" }}
    >
      <View style={{ opacity: disabled ? 0.48 : 1 }}>
        {loading ? <Spinner color={fg} size={24} /> : <ProviderMark provider={provider} size={24} color={fg} />}
      </View>
    </Press>
  );
}

/**
 * The quiet "or" between the main button and the companies (owner, 23 Dec 2026: "signup with phone/email should come before
 * other options since its the primary button"): a hairline either side of one small word. The twin of the web's OrDivider.
 */
export function OrDivider({ label = en.signIn.or }: { label?: string }) {
  return (
    <Row style={{ gap: space[4], alignItems: "center" }}>
      <View style={{ flex: 1, height: 1, backgroundColor: c.line.default }} />
      <T v="caption" tone="tertiary">{label}</T>
      <View style={{ flex: 1, height: 1, backgroundColor: c.line.default }} />
    </Row>
  );
}

/** The rule under a new password: a hollow ring until it's met, then a tick. The symbol carries it, not the colour. */
export function PasswordRule({ text, met }: { text: string; met: boolean }) {
  return (
    <Row accessibilityRole="summary" style={{ gap: space[2] }} accessibilityLabel={met ? `${text}, ${en.auth.ruleMet}` : text} accessibilityLiveRegion="polite">
      {met ? <Icon name="check" size={16} color={c.text.primary} /> : (
        <Svg width={16} height={16} viewBox="0 0 24 24" {...svgA11y()}>
          <Circle cx={12} cy={12} r={7} stroke={c.text.tertiary} strokeWidth={1.75} fill="none" />
        </Svg>
      )}
      <T v="caption" tone={met ? "primary" : "secondary"}>{text}</T>
    </Row>
  );
}

/**
 * A password: hidden as typed, with show and hide at the right (a 44 pt target). `isNew` asks the phone's keychain for a
 * strong new password and shows the rule under it; an error replaces the rule.
 */
export function PasswordField({ label, isNew, rule, ruleMet, error, ...rest }: {
  label: string; isNew?: boolean; rule?: string; ruleMet?: boolean; error?: string; ref?: Ref<ComponentRef<typeof TextInput>>;
} & Omit<TextInputProps, "secureTextEntry">) {
  const [shown, setShown] = useState(false);
  return (
    <View style={{ gap: space[2] }}>
      <Input
        label={label}
        error={error}
        secureTextEntry={!shown}
        textContentType={isNew ? "newPassword" : "password"}
        autoComplete={isNew ? "new-password" : "current-password"}
        passwordRules={isNew ? "minlength: 8;" : undefined}
        autoCapitalize="none"
        autoCorrect={false}
        trailing={
          <Press onPress={() => setShown((v) => !v)} accessibilityRole="button" accessibilityLabel={shown ? en.signIn.hide : en.signIn.show}
            style={{ width: 44, height: 44, marginRight: -space[2], alignItems: "center", justifyContent: "center" }}>
            <Icon name={shown ? "eye_off" : "eye"} size={20} color={c.text.secondary} />
          </Press>
        }
        {...rest}
      />
      {rule && !error && <PasswordRule text={rule} met={!!ruleMet} />}
    </View>
  );
}

// ── One field for a phone number or an email (owner, 22 Dec 2026, about 14:54: "for the phone input user should be able
// to switch between the phone or to email within the input"). Sign up, log in, the password reset and the owner's sign-up.
export type IdMode = "phone" | "email";

/** "08031234567" or "+234 803 123 4567" → "803 123 4567", to sit after the field's +234. Anything else stays as typed. */
export function groupPhone(raw: string): string {
  let d = raw.replace(/\D/g, "");
  if (d.startsWith("234")) d = d.slice(3);
  if (d.startsWith("0")) d = d.slice(1);
  return /^[789]\d{9}$/.test(d) ? `${d.slice(0, 3)} ${d.slice(3, 6)} ${d.slice(6)}` : raw;
}

/** A letter or an @ in the phone field means an email is coming. */
const EMAILISH = /[@a-z]/i;

/** One side of the switch: a 44 pt target; when it's the active side, a quiet raised pill fades in behind the word. */
function Segment({ label, on, onPress }: { label: string; on: boolean; onPress: () => void }) {
  const o = useSharedValue(on ? 1 : 0);
  useEffect(() => {
    o.value = withTiming(on ? 1 : 0, { duration: dur.change, easing: ease, reduceMotion: ReduceMotion.System });
  }, [on, o]);
  const pill = useAnimatedStyle(() => ({ opacity: o.value }));
  return (
    <Press onPress={onPress} accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ selected: on }}
      style={{ minHeight: 44, minWidth: 44, alignItems: "center", justifyContent: "center", paddingHorizontal: space[3] }}>
      <Animated.View style={[{ position: "absolute", left: 0, right: 0, top: space[2], bottom: space[2], borderRadius: radius.pill, backgroundColor: c.surface.selected }, pill]} />
      <T v="label" tone={on ? "primary" : "secondary"}>{label}</T>
    </Press>
  );
}

/**
 * A phone number or an email, in one field. The small switch at its trailing edge (Phone · Email) swaps the label, the
 * keyboard, the autofill, the +234 (phone only) and the check; each side keeps its own value, so switching back loses
 * nothing. A letter or an @ typed or pasted into the phone side moves to the email side by itself. The phone side groups
 * a full number when the field is left ("803 123 4567"). The screen owns the values and says what's wrong (`error`).
 * At large text sizes (1.2× and up) the switch moves above the field, so the number or email keeps the field's width;
 * `stacked` forces that layout (the kit shows it).
 */
export function PhoneOrEmailField({ mode, onModeChange, phone, email, onChangePhone, onChangeEmail, error, onBlur, stacked, ref, ...rest }: {
  mode: IdMode; onModeChange: (m: IdMode) => void;
  phone: string; email: string; onChangePhone: (t: string) => void; onChangeEmail: (t: string) => void;
  error?: string; stacked?: boolean; ref?: Ref<ComponentRef<typeof TextInput>>;
} & Omit<TextInputProps, "value" | "onChangeText" | "keyboardType" | "textContentType" | "autoComplete" | "secureTextEntry">) {
  const { fontScale } = useWindowDimensions();
  const above = stacked ?? fontScale >= 1.2;
  const own = useRef<ComponentRef<typeof TextInput> | null>(null);
  const attach = (el: ComponentRef<typeof TextInput> | null) => {
    own.current = el;
    if (typeof ref === "function") ref(el);
    else if (ref) (ref as { current: ComponentRef<typeof TextInput> | null }).current = el;
  };
  const isPhone = mode === "phone";
  const pick = (m: IdMode) => {
    if (m === mode) return;
    buzz("light");
    onModeChange(m);
    // Keep typing where they were: the keyboard follows the side.
    setTimeout(() => own.current?.focus(), 0);
  };
  const sides = (
    <Row style={above ? { alignSelf: "flex-start" } : { marginRight: -space[2] }}>
      <Segment label={en.signIn.modePhone} on={isPhone} onPress={() => pick("phone")} />
      <Segment label={en.signIn.modeEmail} on={!isPhone} onPress={() => pick("email")} />
    </Row>
  );
  const field = (
    <Input
      ref={attach}
      label={isPhone ? en.signIn.number : en.signIn.email}
      prefix={isPhone ? "+234" : undefined}
      value={isPhone ? phone : email}
      onChangeText={(t) => {
        if (isPhone && EMAILISH.test(t)) { onChangeEmail(t.trim()); onModeChange("email"); return; }
        if (isPhone) onChangePhone(t); else onChangeEmail(t);
      }}
      onBlur={(e) => {
        if (isPhone) { const g = groupPhone(phone); if (g !== phone) onChangePhone(g); }
        onBlur?.(e);
      }}
      helper={isPhone ? en.core.auth.phoneHelper : undefined}
      error={error}
      keyboardType={isPhone ? "phone-pad" : "email-address"}
      textContentType="username"
      autoComplete={isPhone ? "tel" : "email"}
      autoCapitalize="none"
      autoCorrect={false}
      trailing={above ? undefined : sides}
      {...rest}
    />
  );
  return above ? <View style={{ gap: space[2] }}>{sides}{field}</View> : field;
}
