import { createContext, useContext, useState, type ComponentRef, type ReactNode, type Ref } from "react";
import { Platform, TextInput, View, type TextInputProps, type TextStyle } from "react-native";
import { c, radius, space, type } from "./theme";
import { Icon, Row, T } from "./primitives";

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
