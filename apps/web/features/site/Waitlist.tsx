"use client";
// The waitlist (demo only, no backend): a Nigerian phone number, as the app's phone-first sign-up takes it (080… or
// +234…). Every state: idle, invalid (says what to do), sending, joined, and already joined on a return visit, kept in
// this browser's storage. The number is checked on submit, then again as it's corrected.
import { useEffect, useId, useRef, useState, useSyncExternalStore, type FormEvent } from "react";
import { StatusSymbol } from "@arena/brand";
import { en } from "@arena/copy";
import { phone as formatPhone } from "@arena/format";
import { motion as tokens } from "@arena/tokens";
import { Button, Icon, cx } from "@arena/ui-web";
import c from "./coming-soon.module.css";

const t = en.comingSoon;
const KEY = "arena.waitlist.v1";

/** +2348031234567 from 0803 123 4567, 803…, 234… or +234…; undefined if it isn't a Nigerian mobile number. */
export function normalisePhone(raw: string): string | undefined {
  let d = raw.replace(/\D/g, "");
  if (d.startsWith("234")) d = d.slice(3);
  if (d.startsWith("0")) d = d.slice(1);
  return /^[789]\d{9}$/.test(d) ? `+234${d}` : undefined;
}

type State =
  | { kind: "idle" | "invalid" | "sending" }
  | { kind: "joined"; phone: string; again: boolean };

/** The number saved on an earlier visit, read from this browser's storage (nothing on the server). */
function useSaved(): string | undefined {
  const raw = useSyncExternalStore(
    (on) => {
      window.addEventListener("storage", on);
      return () => window.removeEventListener("storage", on);
    },
    () => {
      try {
        return localStorage.getItem(KEY);
      } catch {
        return null;
      }
    },
    () => null,
  );
  try {
    return (JSON.parse(raw ?? "null") as { phone?: string } | null)?.phone;
  } catch {
    return undefined;
  }
}

export function Waitlist() {
  const id = useId();
  const input = useRef<HTMLInputElement>(null);
  const done = useRef<HTMLHeadingElement>(null);
  const [raw, setRaw] = useState("");
  const [state, setState] = useState<State>({ kind: "idle" });
  // A return visit: the number is already on the list, until they choose to use another one.
  const saved = useSaved();
  const [another, setAnother] = useState(false);

  // Sending is pretend: about a second, then the number is saved in this browser.
  useEffect(() => {
    if (state.kind !== "sending") return;
    const e164 = normalisePhone(raw);
    const tm = setTimeout(() => {
      if (!e164) return setState({ kind: "invalid" });
      try {
        localStorage.setItem(KEY, JSON.stringify({ phone: e164, at: new Date().toISOString() }));
      } catch {
        /* the demo still shows the joined state */
      }
      setState({ kind: "joined", phone: e164, again: false });
    }, tokens.duration.reveal);
    return () => clearTimeout(tm);
  }, [state.kind, raw]);

  useEffect(() => {
    if (state.kind === "joined" && !state.again) done.current?.focus();
  }, [state]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (state.kind === "sending") return;
    if (!normalisePhone(raw)) {
      setState({ kind: "invalid" });
      input.current?.focus();
      return;
    }
    setState({ kind: "sending" });
  };

  const again = () => {
    setRaw("");
    setAnother(true);
    setState({ kind: "idle" });
    requestAnimationFrame(() => input.current?.focus());
  };

  const joined = state.kind === "joined" ? state : saved && !another && state.kind === "idle" ? { phone: saved, again: true } : undefined;
  if (joined) {
    const copy = joined.again ? t.already : t.joined;
    return (
      <div className={c.joined} role="status">
        <h2 ref={done} tabIndex={-1} className={c.joinedTitle}>
          <StatusSymbol status="booked" size={24} />
          <span className="t-title-m">{copy.title}</span>
        </h2>
        <p className={cx("t-body", c.muted)}>{copy.line(formatPhone(joined.phone))}</p>
        <button type="button" className={c.change} onClick={again}>{t.change}</button>
      </div>
    );
  }

  const invalid = state.kind === "invalid";
  const sending = state.kind === "sending";
  return (
    <form className={c.waitlist} onSubmit={submit} noValidate>
      <label htmlFor={id} className={cx("t-label", c.label)}>{t.phoneLabel}</label>
      <div className={c.row}>
        <div className={cx(c.box, invalid && c.boxInvalid)}>
          <span className={cx("t-body", c.prefix)} aria-hidden="true">+234</span>
          <input
            ref={input}
            id={id}
            className={cx("t-body", c.input)}
            type="tel"
            inputMode="tel"
            autoComplete="tel-national"
            placeholder={t.placeholder}
            maxLength={18}
            value={raw}
            readOnly={sending}
            aria-invalid={invalid || undefined}
            aria-describedby={`${id}-note`}
            onChange={(e) => {
              setRaw(e.target.value);
              if (invalid && normalisePhone(e.target.value)) setState({ kind: "idle" });
            }}
          />
        </div>
        <Button variant="go" type="submit" loading={sending} className={c.join}>{t.join}</Button>
      </div>
      <p id={`${id}-note`} className={cx("t-caption", c.note, invalid && c.noteError)} aria-live="polite">
        {invalid && <Icon name="alert" size={16} />}
        {invalid ? t.error : t.helper}
      </p>
    </form>
  );
}
