"use client";
import { useEffect, useId, useRef, useState, type InputHTMLAttributes } from "react";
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
