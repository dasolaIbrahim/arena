"use client";
// Ways in, on the web (owner, 22 Dec 2026, 14:10: "sign up flows for both users should have different options, phone,
// gmail, appleid, social link.. and all uses passeword .. no OTP"; about 14:21: "continue, social media (fb, x, IG,
// Tiktok)"). Apple and Google are full-width buttons, the company's mark at the left and the words centred on the whole
// button; Facebook, X, Instagram and TikTok are one row of round buttons, each named for a screen reader, the row named
// as a group. While a company's sheet is open its button shows a small spinner (and "Connecting…" where there are
// words); the screen disables every other way in meanwhile. The marks are the companies' own (@arena/icons
// PROVIDER_MARKS): never recoloured, boxed or used as decoration. The phone's twin is ui-native signin.tsx.
// Floodlight shows hover and focus without a pointer through `data-look="hover" | "focus"`.
import { useId, useRef, useState, type ButtonHTMLAttributes, type InputHTMLAttributes, type KeyboardEvent } from "react";
import { en } from "@arena/copy";
import { PROVIDER_MARKS, SOCIAL_PROVIDERS, type Provider } from "@arena/icons";
import { cx } from "./cx";
import { Icon } from "./Icon";
import f from "./forms.module.css";
import s from "./signin.module.css";

/** A company's mark as it publishes it; a one-colour mark takes the text colour. Decorative: the button carries the name. */
export function ProviderMark({ provider, size = 20 }: { provider: Provider; size?: 20 | 24 }) {
  const m = PROVIDER_MARKS[provider];
  return (
    <svg viewBox={`0 0 ${m.viewBox.width} ${m.viewBox.height}`} width={size} height={size} className={s.mark} aria-hidden="true" focusable="false">
      {m.backing && <circle cx={m.backing.cx} cy={m.backing.cy} r={m.backing.r} fill={m.backing.fill} />}
      {m.parts.map((p, i) => <path key={i} d={p.d} fill={p.fill} />)}
    </svg>
  );
}

/** A small ring that turns while the company's sheet is open. Reduced motion holds it still; the words (or the screen's
 * live line) say "Connecting…". */
function Spinner() {
  return (
    <svg viewBox="0 0 20 20" width={20} height={20} className={s.spinner} aria-hidden="true" focusable="false">
      <circle cx="10" cy="10" r="8" fill="none" stroke="currentColor" strokeOpacity="0.24" strokeWidth="2" />
      <path d="M10 2a8 8 0 0 1 8 8" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

type Props = Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children"> & {
  provider: Provider;
  /** Defaults to en.signIn.withProvider ("Continue with Apple"). */
  label?: string;
  /** The company's sheet is open: a spinner in place of the mark. The button stays focusable and ignores presses. */
  loading?: boolean;
  /** Floodlight only: show the hover or focus look without a pointer or keyboard. */
  "data-look"?: "hover" | "focus";
};

/**
 * "Continue with Apple" or Google: the web Button's pill and heights (L 56, M 48) on the raised tone, the mark at 20 px
 * at the left padding, the words centred on the whole button (the right keeps the same room as the mark, and gives it up
 * first on a narrow screen). Loading swaps the mark for the spinner and the words for "Connecting…".
 */
export function ProviderButton({ provider, label = en.signIn.withProvider[provider], loading = false, loadingLabel = en.signIn.connecting, size = "l", className, onClick, ...rest }: Props & { loadingLabel?: string; size?: "l" | "m" }) {
  return (
    <button
      type="button"
      className={cx(s.provider, s[size], loading && s.busy, className)}
      aria-disabled={loading || undefined}
      aria-busy={loading || undefined}
      onClick={loading ? undefined : onClick}
      {...rest}
    >
      <span className={s.lead}>{loading ? <Spinner /> : <ProviderMark provider={provider} />}</span>
      <span className={cx("t-button", s.words)}>{loading ? loadingLabel : label}</span>
    </button>
  );
}

/** Facebook, X, Instagram or TikTok: a 56 px circle on the raised tone, the mark at 24 px in Chalk, named for a screen
 * reader ("Continue with X"). Loading swaps the mark for the spinner. */
export function SocialButton({ provider, label = en.signIn.withProvider[provider], loading = false, className, onClick, ...rest }: Props) {
  return (
    <button
      type="button"
      aria-label={label}
      className={cx(s.social, loading && s.busy, className)}
      aria-disabled={loading || undefined}
      aria-busy={loading || undefined}
      onClick={loading ? undefined : onClick}
      {...rest}
    >
      {loading ? <Spinner /> : <ProviderMark provider={provider} size={24} />}
    </button>
  );
}

/**
 * The social row: Facebook, X, Instagram and TikTok, centred, space 16 between. A group named "Social accounts". While
 * any way in is connecting (`connecting` is one of these, or Apple, or Google), every other button here disables.
 */
export function SocialRow({ providers = SOCIAL_PROVIDERS, label = en.signIn.social, connecting = null, disabled = false, onPick, className }: {
  providers?: readonly Provider[];
  label?: string;
  connecting?: Provider | null;
  disabled?: boolean;
  onPick?: (p: Provider) => void;
  className?: string;
}) {
  return (
    <div role="group" aria-label={label} className={cx(s.socialRow, className)}>
      {providers.map((p) => (
        <SocialButton
          key={p}
          provider={p}
          loading={connecting === p}
          disabled={disabled || (connecting !== null && connecting !== p)}
          onClick={() => onPick?.(p)}
        />
      ))}
    </div>
  );
}

/** The quiet "or" between the companies and the phone number: a hairline either side of one small word. */
export function OrDivider({ label = en.signIn.or, className }: { label?: string; className?: string }) {
  return (
    <div className={cx(s.or, className)}>
      <span className="t-caption">{label}</span>
    </div>
  );
}

// ── Phone or email: one field, a small switch inside its right edge (owner, 22 Dec 2026, about 14:54: "for the phone input
// user should be able to switch between the phone or to email within the input").
/** How the account is found: a phone number or an email address. */
export type SignInMode = "phone" | "email";
/** The field's value: the mode, and what was typed in each, so switching back finds it again. */
export interface PhoneOrEmail { mode: SignInMode; phone: string; email: string }
export const blankPhoneOrEmail = (mode: SignInMode = "phone"): PhoneOrEmail => ({ mode, phone: "", email: "" });
const MODES: readonly SignInMode[] = ["phone", "email"];
/** An @ or a letter can't be a phone number: the field becomes the email field, keeping what was typed. */
const NOT_A_PHONE = /[@a-z]/i;

/**
 * Input's label, field and note, for a phone number or an email. At the field's right edge, "Phone" · "Email": a radio
 * group (one tab stop, the arrows switch, each a 44 px target), the chosen one raised in tone. Switching swaps the label,
 * the input's type, keyboard and autocomplete, and the +234 before a number; each mode keeps its own value. Typing an @
 * or a letter in phone mode switches to email by itself (said once to a screen reader). The check is the screen's: it
 * passes `error` (said on submit), tied to the field with aria-describedby.
 */
export function PhoneOrEmailField({
  value, onChange, error, helper, id, className, disabled,
  phoneLabel = en.signIn.number, emailLabel = en.signIn.email, phonePrefix = "+234", phonePlaceholder = "803 123 4567", emailPlaceholder,
  ...rest
}: {
  value: PhoneOrEmail;
  onChange: (next: PhoneOrEmail) => void;
  error?: string;
  helper?: string;
  phoneLabel?: string;
  emailLabel?: string;
  /** Before a number only; "" for none. */
  phonePrefix?: string;
  phonePlaceholder?: string;
  emailPlaceholder?: string;
} & Omit<InputHTMLAttributes<HTMLInputElement>, "value" | "onChange" | "type" | "prefix" | "placeholder">) {
  const auto = useId();
  const fid = id ?? auto;
  const labelId = `${fid}-label`;
  const noteId = `${fid}-note`;
  const input = useRef<HTMLInputElement>(null);
  const radios = useRef<Partial<Record<SignInMode, HTMLButtonElement | null>>>({});
  const [said, setSaid] = useState("");
  const phone = value.mode === "phone";
  const note = error ?? helper;
  const pick = (mode: SignInMode, then: "input" | "radio") => {
    if (mode !== value.mode) onChange({ ...value, mode });
    if (mode === "phone") setSaid("");
    // After the swap renders: the pointer goes on typing; the arrows stay on the switch.
    requestAnimationFrame(() => (then === "input" ? input.current?.focus() : radios.current[mode]?.focus()));
  };
  const type = (raw: string) => {
    if (phone && NOT_A_PHONE.test(raw)) {
      onChange({ ...value, mode: "email", email: raw.trim() });
      setSaid(emailLabel);
      return;
    }
    onChange(phone ? { ...value, phone: raw.replace(/[^\d+\s]/g, "").slice(0, 16) } : { ...value, email: raw });
  };
  const arrows = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (!["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(e.key)) return;
    e.preventDefault();
    pick(phone ? "email" : "phone", "radio");
  };
  return (
    <div className={cx(f.field, f.idField, error && f.invalid, disabled && f.disabled, className)}>
      <label id={labelId} htmlFor={fid} className={cx("t-label", f.label)}>{phone ? phoneLabel : emailLabel}</label>
      <div className={cx(f.box, f.idBox)}>
        {phone && phonePrefix && <span className={cx("t-body", f.prefix, f.idPrefix)}>{phonePrefix}</span>}
        <input
          {...rest}
          ref={input}
          id={fid}
          type={phone ? "tel" : "email"}
          inputMode={phone ? "tel" : "email"}
          autoComplete={phone ? "tel-national" : "email"}
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          placeholder={phone ? phonePlaceholder : emailPlaceholder}
          className={cx("t-body", f.input, f.idInput)}
          value={phone ? value.phone : value.email}
          onChange={(e) => type(e.target.value)}
          disabled={disabled}
          aria-invalid={!!error || undefined}
          aria-describedby={note ? noteId : undefined}
        />
        <div role="radiogroup" aria-labelledby={labelId} className={f.modes}>
          {MODES.map((m) => (
            <button
              key={m}
              ref={(el) => { radios.current[m] = el; }}
              type="button"
              role="radio"
              aria-checked={value.mode === m}
              tabIndex={value.mode === m ? 0 : -1}
              disabled={disabled}
              className={cx("t-label", f.mode)}
              onClick={() => pick(m, "input")}
              onKeyDown={arrows}
            >
              {m === "phone" ? en.signIn.modePhone : en.signIn.modeEmail}
            </button>
          ))}
        </div>
      </div>
      {note && (
        <p id={noteId} className={cx("t-caption", f.note)} role={error ? "alert" : undefined}>
          {error && <Icon name="alert" size={16} />}
          {note}
        </p>
      )}
      <span className={f.srOnly} aria-live="polite">{said}</span>
    </div>
  );
}

