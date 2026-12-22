"use client";
import { useEffect, useId, useRef, useState, type InputHTMLAttributes } from "react";
import { en } from "@arena/copy";
import { ICON_STROKE } from "@arena/icons";
import { cx } from "./cx";
import { Icon } from "./Icon";
import s from "./forms.module.css";

/** Label above, field, helper or error below (the error says what to do). Optional prefix: ₦ or +234. */
export function Input({ label, prefix, helper, error, className, id, ...rest }: { label: string; prefix?: string; helper?: string; error?: string } & InputHTMLAttributes<HTMLInputElement>) {
  const auto = useId();
  const fid = id ?? auto;
  const note = error ?? helper;
  return (
    <div className={cx(s.field, error && s.invalid, rest.disabled && s.disabled, className)}>
      <label htmlFor={fid} className={cx("t-label", s.label)}>{label}</label>
      <div className={s.box}>
        {prefix && <span className={cx("t-body", s.prefix)}>{prefix}</span>}
        <input id={fid} className={cx("t-body", s.input)} aria-invalid={!!error || undefined} aria-describedby={note ? `${fid}-note` : undefined} {...rest} />
      </div>
      {note && (
        <p id={`${fid}-note`} className={cx("t-caption", s.note)} role={error ? "alert" : undefined}>
          {error && <Icon name="alert" size={16} />}
          {note}
        </p>
      )}
    </div>
  );
}

/**
 * A password (owner, 22 Dec 2026, 14:10: every account uses a password, no codes): Input's label, field and note, hidden as
 * typed, with show and hide at the right of the field. The toggle is a 44 px button with one name ("Show password") that
 * says pressed while the password shows (the ARIA toggle rule: the name never flips). `isNew` asks the browser's
 * password manager for a new one (autocomplete new-password, Safari's passwordrules) and shows the rule under the field:
 * a ring until it's met, a tick after, so the symbol carries it and not the colour; `ruleMetLabel` is read after it once
 * met. An error takes the rule's place, tied to the field with aria-describedby.
 */
export function PasswordField({ label, isNew = false, rule, ruleMet = false, ruleMetLabel, error, showLabel = en.signIn.show, defaultShown = false, className, id, ...rest }: {
  label: string;
  isNew?: boolean;
  rule?: string;
  ruleMet?: boolean;
  ruleMetLabel?: string;
  error?: string;
  showLabel?: string;
  /** Start with the password showing (Floodlight's "shown" state). */
  defaultShown?: boolean;
} & Omit<InputHTMLAttributes<HTMLInputElement>, "type">) {
  const auto = useId();
  const fid = id ?? auto;
  const [shown, setShown] = useState(defaultShown);
  const noteId = `${fid}-note`;
  const manager: Record<string, string> = isNew ? { passwordrules: "minlength: 8;" } : {};
  return (
    <div className={cx(s.field, error && s.invalid, rest.disabled && s.disabled, className)}>
      <label htmlFor={fid} className={cx("t-label", s.label)}>{label}</label>
      <div className={cx(s.box, s.passBox)}>
        <input
          id={fid}
          type={shown ? "text" : "password"}
          className={cx("t-body", s.input, s.passInput)}
          autoComplete={isNew ? "new-password" : "current-password"}
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          aria-invalid={!!error || undefined}
          aria-describedby={error || rule ? noteId : undefined}
          {...manager}
          {...rest}
        />
        <button
          type="button"
          className={s.eye}
          aria-label={showLabel}
          aria-pressed={shown}
          aria-controls={fid}
          disabled={rest.disabled}
          onClick={() => setShown((v) => !v)}
        >
          <Icon name={shown ? "eye_off" : "eye"} size={20} />
        </button>
      </div>
      {error ? (
        <p id={noteId} className={cx("t-caption", s.note)} role="alert"><Icon name="alert" size={16} />{error}</p>
      ) : rule ? (
        <p id={noteId} className={cx("t-caption", s.note, s.rule, ruleMet && s.ruleMet)} aria-live="polite">
          <span key={ruleMet ? "met" : "todo"} className={s.ruleIcon}>
            {ruleMet ? <Icon name="check" size={16} /> : (
              <svg viewBox="0 0 24 24" width={16} height={16} aria-hidden="true" focusable="false" style={{ display: "block" }}>
                <circle cx="12" cy="12" r="7" fill="none" stroke="currentColor" strokeWidth={ICON_STROKE} />
              </svg>
            )}
          </span>
          <span>{rule}{ruleMet && ruleMetLabel && <span className={s.srOnly}>, {ruleMetLabel}</span>}</span>
        </p>
      ) : null}
    </div>
  );
}

/**
 * Six cells over one real input, so paste and SMS autofill (oneTimeCode) work. A wrong code shakes 6 px three times
 * in 240 ms and says what to do; success fills the cells.
 */
export function OtpField({ length = 6, value, onChange, onComplete, state = "idle", error, resendIn, resendLabel, resendInLabel, onResend, label }: {
  length?: number; value: string; onChange: (v: string) => void; onComplete?: (v: string) => void; state?: "idle" | "wrong" | "success";
  error?: string; resendIn: number; resendLabel: string; resendInLabel: (s: number) => string; onResend: () => void; label: string;
}) {
  const ref = useRef<HTMLInputElement>(null);
  const [focused, setFocused] = useState(false);
  const [shake, setShake] = useState(0);
  useEffect(() => { if (state === "wrong") setShake((n) => n + 1); }, [state, error]);
  const set = (raw: string) => {
    const v = raw.replace(/\D/g, "").slice(0, length);
    onChange(v);
    if (v.length === length) onComplete?.(v);
  };
  return (
    <div className={cx(s.otp, s[`otp_${state}`])}>
      <div key={shake} className={cx(s.cells, state === "wrong" && s.shake)} onClick={() => ref.current?.focus()}>
        {Array.from({ length }, (_, i) => (
          <span key={i} className={cx("t-score-m", s.cell, focused && i === Math.min(value.length, length - 1) && s.cellActive)}>
            {value[i] ?? ""}
          </span>
        ))}
        <input
          ref={ref}
          className={s.otpInput}
          value={value}
          onChange={(e) => set(e.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          inputMode="numeric"
          autoComplete="one-time-code"
          pattern="[0-9]*"
          maxLength={length}
          aria-label={label}
          aria-invalid={state === "wrong" || undefined}
        />
      </div>
      {state === "wrong" && error && (
        <p className={cx("t-caption", s.note, s.otpError)} role="alert"><Icon name="alert" size={16} />{error}</p>
      )}
      {resendIn > 0 ? (
        <p className={cx("t-caption", s.resend)}>{resendInLabel(resendIn)}</p>
      ) : (
        <button type="button" className={cx("t-label", s.resendButton)} onClick={onResend}>{resendLabel}</button>
      )}
    </div>
  );
}
