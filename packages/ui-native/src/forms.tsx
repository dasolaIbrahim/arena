import { createContext, useContext, useEffect, useRef, useState, type ComponentRef, type ReactNode, type Ref } from "react";
import { Platform, TextInput, View, type TextInputProps, type TextStyle } from "react-native";
import Animated, { Easing, ReduceMotion, useAnimatedStyle, useSharedValue, withSequence, withTiming } from "react-native-reanimated";
import { c, radius, space, type } from "./theme";
import { Icon, Press, Row, T } from "./primitives";
import { buzz } from "./now";

/** Label above, quiet base box, a focus ring of 2 px Signal, the helper or the error underneath. */
/** The field draws its own focus border; the browser's blue ring would sit beside it on the web (found 19 Dec 2026). */
// React Native types outlineStyle without "none", which React Native Web passes through to CSS.
const NO_WEB_RING = Platform.OS === "web" ? ({ outlineStyle: "none" } as unknown as TextStyle) : null;

/** The surface a field sits on. A sheet is already on the base tone, so its fields step up to raised to stay visible (found 22 Dec 2026). */
export const FieldGround = createContext<"canvas" | "base">("canvas");

/** `trailing` sits inside the box on the right (PasswordField's show and hide). The caller's onFocus and onBlur run beside
 * the field's own (they used to replace them, leaving the focus ring on; found 22 Dec 2026). `minWidth: 0` lets the web's
 * input shrink below its default width, so a narrow or zoomed screen keeps `trailing` inside the box. */
export function Input({ label, prefix, helper, error, trailing, editable = true, onFocus, onBlur, ...rest }: { label: string; prefix?: string; helper?: string; error?: string; trailing?: ReactNode; ref?: Ref<ComponentRef<typeof TextInput>> } & TextInputProps) {
  const [focus, setFocus] = useState(false);
  const ground = useContext(FieldGround);
  const note = error ?? helper;
  const ring = error ? c.feedback.error : c.line.focus;
  return (
    <View style={{ gap: space[2] }}>
      <T v="label" tone={editable ? "secondary" : "disabled"}>{label}</T>
      <Row style={{ height: 56, gap: space[2], borderRadius: radius.md, backgroundColor: !editable ? c.surface.sunken : ground === "base" ? c.surface.raised : c.surface.base,
        borderWidth: 2, borderColor: focus || error ? ring : "transparent", paddingHorizontal: space[4] - 2 }}>
        {prefix && <T v="body" tone="secondary">{prefix}</T>}
        <TextInput
          accessibilityLabel={label}
          accessibilityHint={note}
          editable={editable}
          placeholderTextColor={c.text.tertiary}
          selectionColor={c.line.focus}
          onFocus={(e) => { setFocus(true); onFocus?.(e); }}
          onBlur={(e) => { setFocus(false); onBlur?.(e); }}
          maxFontSizeMultiplier={1.3}
          style={[type.body, { flex: 1, minWidth: 0, height: "100%", color: editable ? c.text.primary : c.text.disabled, paddingVertical: 0 }, NO_WEB_RING]}
          {...rest}
        />
        {trailing}
      </Row>
      {note && (
        <Row style={{ gap: space[2] }} accessibilityRole={error ? "alert" : undefined}>
          {error && <Icon name="alert" size={16} color={c.feedback.error} />}
          <T v="caption" tone={error ? "error" : "secondary"}>{note}</T>
        </Row>
      )}
    </View>
  );
}

/**
 * Six cells over one hidden input, so paste and SMS autofill (oneTimeCode) work. Wrong code: a 6 px shake,
 * three times in 240 ms, and a warning buzz. Resend counts down, then becomes a link.
 */
export function OtpField({ length = 6, value, onChange, onComplete, state = "idle", error, resendIn, resendLabel, resendInLabel, onResend, label }: {
  length?: number; value: string; onChange: (v: string) => void; onComplete?: (v: string) => void; state?: "idle" | "wrong" | "success";
  error?: string; resendIn: number; resendLabel: string; resendInLabel: (s: number) => string; onResend: () => void; label: string;
}) {
  const ref = useRef<ComponentRef<typeof TextInput>>(null);
  const [focus, setFocus] = useState(false);
  const x = useSharedValue(0);
  useEffect(() => {
    if (state !== "wrong") return;
    buzz("error");
    const s = (v: number) => withTiming(v, { duration: 40, easing: Easing.linear, reduceMotion: ReduceMotion.System });
    x.value = withSequence(s(-6), s(6), s(-6), s(6), s(-6), s(0));
  }, [state, x]);
  const shake = useAnimatedStyle(() => ({ transform: [{ translateX: x.value }] }));
  const active = Math.min(value.length, length - 1);
  return (
    <View style={{ gap: space[4] }}>
      <Press accessibilityRole="none" onPress={() => ref.current?.focus()} style={{}}>
        <Animated.View style={[{ flexDirection: "row", gap: space[2] }, shake]}>
          {Array.from({ length }, (_, i) => {
            const on = focus && i === active && state !== "success";
            return (
              <View key={i} style={{ flex: 1, height: 60, borderRadius: radius.md, alignItems: "center", justifyContent: "center",
                backgroundColor: state === "success" ? c.surface.selected : c.surface.base,
                borderWidth: 2, borderColor: on ? c.line.focus : state === "wrong" ? c.feedback.error : "transparent" }}>
                <T v="scoreM">{value[i] ?? ""}</T>
              </View>
            );
          })}
        </Animated.View>
        <TextInput
          ref={ref}
          value={value}
          onChangeText={(t) => {
            const v = t.replace(/\D/g, "").slice(0, length);
            onChange(v);
            if (v.length === length) onComplete?.(v);
          }}
          onFocus={() => setFocus(true)}
          onBlur={() => setFocus(false)}
          keyboardType="number-pad"
          textContentType="oneTimeCode"
          autoComplete="sms-otp"
          maxLength={length}
          accessibilityLabel={label}
          caretHidden
          style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0, opacity: 0.01, color: "transparent" }}
        />
      </Press>
      {error && state === "wrong" && (
        <Row style={{ gap: space[2], alignItems: "flex-start" }} accessibilityRole="alert">
          <View style={{ paddingTop: 2 }}><Icon name="alert" size={16} color={c.feedback.error} /></View>
          <T v="caption" tone="error" style={{ flex: 1 }}>{error}</T>
        </Row>
      )}
      {state === "success" ? null : resendIn > 0 ? (
        <T v="caption" tone="secondary" style={{ fontVariant: ["tabular-nums"] }}>{resendInLabel(resendIn)}</T>
      ) : (
        <Press onPress={onResend} style={{ minHeight: 44, justifyContent: "center", alignSelf: "flex-start" }}>
          <T v="label" tone="link">{resendLabel}</T>
        </Press>
      )}
    </View>
  );
}
