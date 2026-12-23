"use client";
// The waitlist: a real Netlify form (docs: the site is a static export). The form is in the server-rendered HTML so
// Netlify finds it at deploy; the same fields sit in both forms on the page (`source` says which one). With JavaScript
// it posts with fetch to "/" and shows the joined state only when Netlify answers ok. Without JavaScript the browser
// posts the form itself. States: idle, invalid (says what to fix), sending, joined, error (says what to do), and
// "already on the list" on a return visit, from this browser's storage, with the email partly hidden.
// The look (v3, 23 Dec 2026, v1's form polished): the email field and the one Signal button side by side (stacked on a
// phone), the quiet line under them, where an error takes its place, then the optional role as two chips. The button
// leans toward the pointer, its label rolls on hover, and a press rings out in Signal. The logic is unchanged.
import { useEffect, useId, useRef, useState, useSyncExternalStore, type FormEvent } from "react";
import { StatusSymbol } from "@arena/brand";
import { en } from "@arena/copy";
import { motion as tokens } from "@arena/tokens";
import { Button, Icon, cx } from "@arena/ui-web";
import { Magnetic, Ripple } from "./motion";
import c from "./waitlist.module.css";

const t = en.comingSoon.form;
const KEY = "arena.waitlist.v2";
const EVENT = "arena:waitlist";
const ROLES = ["play", "own"] as const;
type Role = (typeof ROLES)[number];

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** d•••@gmail.com from dasola@gmail.com. */
export function maskEmail(email: string): string {
  const at = email.lastIndexOf("@");
  if (at < 1) return email;
  return `${email[0]}•••${email.slice(at)}`;
}

/** The development server can't reach Netlify Forms, so it never pretends to. */
const isLocalHost = () => /^(localhost|127\.0\.0\.1|\[::1\]|.*\.local)$/.test(window.location.hostname);

type State = { kind: "idle" | "invalid" | "sending" } | { kind: "error"; local: boolean } | { kind: "joined"; email: string };

/** The email saved on an earlier visit, read from this browser's storage (nothing on the server). */
function useSaved(): string | undefined {
  const raw = useSyncExternalStore(
    (on) => {
      window.addEventListener("storage", on);
      window.addEventListener(EVENT, on);
      return () => {
        window.removeEventListener("storage", on);
        window.removeEventListener(EVENT, on);
      };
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
    return (JSON.parse(raw ?? "null") as { email?: string } | null)?.email;
  } catch {
    return undefined;
  }
}

function save(email: string) {
  try {
    localStorage.setItem(KEY, JSON.stringify({ email, at: new Date().toISOString() }));
    window.dispatchEvent(new Event(EVENT));
  } catch {
    /* the joined state still shows; only the memory of it is lost */
  }
}

export function Waitlist({ source, align = "start" }: { source: "hero" | "close"; align?: "start" | "center" }) {
  const id = useId();
  const input = useRef<HTMLInputElement>(null);
  const done = useRef<HTMLHeadingElement>(null);
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<Role | "">("");
  const [state, setState] = useState<State>({ kind: "idle" });
  // A return visit: already on the list, until they choose another email.
  const saved = useSaved();
  const [another, setAnother] = useState(false);

  useEffect(() => {
    if (state.kind === "joined") done.current?.focus();
  }, [state.kind]);

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (state.kind === "sending") return;
    const value = email.trim();
    if (!EMAIL.test(value)) {
      setState({ kind: "invalid" });
      input.current?.focus();
      return;
    }
    setState({ kind: "sending" });
    if (isLocalHost()) {
      // Nothing is sent from here. A short wait, so the sending state is seen, then the honest note.
      await new Promise((r) => setTimeout(r, tokens.duration.reveal));
      setState({ kind: "error", local: true });
      return;
    }
    const data = new FormData(e.currentTarget);
    data.set("email", value);
    const body = new URLSearchParams();
    data.forEach((v, k) => typeof v === "string" && body.append(k, v));
    try {
      const res = await fetch("/", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: body.toString() });
      if (!res.ok) throw new Error(`waitlist ${res.status}`);
      save(value);
      setState({ kind: "joined", email: value });
    } catch {
      setState({ kind: "error", local: false });
    }
  };

  const reset = () => {
    setEmail("");
    setRole("");
    setAnother(true);
    setState({ kind: "idle" });
    requestAnimationFrame(() => input.current?.focus());
  };

  const joined = state.kind === "joined" ? { email: state.email, again: false } : saved && !another && state.kind === "idle" ? { email: saved, again: true } : undefined;
  if (joined) {
    const copy = joined.again ? t.already : t.joined;
    return (
      <div className={c.joined} data-align={align} role="status">
        <h3 ref={done} tabIndex={-1} className={c.joinedTitle}>
          <StatusSymbol status="booked" size={24} />
          <span className="t-title-m">{copy.title}</span>
        </h3>
        <p className={cx("t-body", c.muted)}>{copy.line(joined.again ? maskEmail(joined.email) : joined.email)}</p>
        <button type="button" className={c.change} onClick={reset}>{t.change}</button>
      </div>
    );
  }

  const invalid = state.kind === "invalid";
  const failed = state.kind === "error";
  const sending = state.kind === "sending";
  const message = invalid ? t.invalid : failed ? (state.local ? t.errorLocal : t.error) : t.privacy;
  return (
    <form className={c.form} data-align={align} name="waitlist" method="POST" data-netlify="true" netlify-honeypot="bot-field" onSubmit={submit} noValidate>
      <input type="hidden" name="form-name" value="waitlist" />
      <input type="hidden" name="source" value={source} />
      <p hidden>
        <label>
          Leave this empty
          <input name="bot-field" tabIndex={-1} autoComplete="off" />
        </label>
      </p>

      <label htmlFor={`${id}-email`} className={c.hidden}>{t.label}</label>
      <div className={c.row}>
        <div className={cx(c.field, invalid && c.fieldInvalid)}>
          <input
            ref={input}
            id={`${id}-email`}
            name="email"
            className={cx("t-body", c.input)}
            type="email"
            inputMode="email"
            autoComplete="email"
            autoCapitalize="none"
            spellCheck={false}
            required
            placeholder={t.placeholder}
            value={email}
            readOnly={sending}
            aria-invalid={invalid || undefined}
            aria-describedby={`${id}-note`}
            onChange={(e) => {
              setEmail(e.target.value);
              if ((invalid || failed) && EMAIL.test(e.target.value.trim())) setState({ kind: "idle" });
            }}
          />
        </div>
        <Magnetic pull={0.16} className={c.joinWrap}>
          <Ripple className={c.joinRing}>
            <Button variant="go" type="submit" loading={sending} className={c.join}>
              <span className={c.roll}>
                <span className={c.rollText}>{t.join}</span>
                <span className={c.rollText} aria-hidden="true">{t.join}</span>
              </span>
            </Button>
          </Ripple>
        </Magnetic>
      </div>

      <p id={`${id}-note`} className={cx("t-caption", c.note, (invalid || failed) && c.noteError)} aria-live="polite">
        {(invalid || failed) && <Icon name="alert" size={16} />}
        <span key={message}>{message}</span>
      </p>

      <fieldset className={c.roles} disabled={sending}>
        <legend className={cx("t-caption", c.legend)}>{t.roleLabel}</legend>
        <div className={c.chips}>
          {ROLES.map((r) => (
            <label key={r} className={c.chip}>
              <input
                type="radio"
                name="role"
                value={t.roles[r]}
                checked={role === r}
                onChange={() => setRole(r)}
                // A radio can't be cleared by clicking it again; the role is optional, so this one can.
                onClick={() => role === r && setRole("")}
              />
              <span className={c.chipFace}>
                <span className={c.chipTick}><Icon name="check" size={16} /></span>
                <span className="t-label">{t.roles[r]}</span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>
    </form>
  );
}
