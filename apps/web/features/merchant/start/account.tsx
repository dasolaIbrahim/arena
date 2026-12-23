"use client";
// The owner start's ways in on the web (owner, 22 Dec 2026, 14:10: "sign up flows for both users should have different
// options, phone, gmail, appleid, social link.. and all uses passeword .. no OTP"; about 14:21: "continue, social media
// (fb, x, IG, Tiktok)"); about 14:54: "for signups, google before apple.. also for the phone input user should be able to
// switch between the phone or to email within the input"). Reordered 23 Dec 2026 (owner: "signup page signup with
// phone/email should come before other options since its the primary button"). One panel, top to bottom: the phone number
// or email (one field, "Phone" · "Email" inside it) and a password, the one main button right under them, a quiet "or",
// then Google and Apple (secondary in weight) and the social row (Facebook, X, Instagram, TikTok); the other door at the
// panel's foot. Sign up asks for a new password with its rule; Log in asks for the password and offers "Forgot
// password?": a link texted or emailed (never a code), whose page sets a new one. The companies use their own passwords:
// their sheet opens (about 0.8 s on the demo), every other way in waits, then a new owner goes on to the business step and
// a returning one to the dashboard (Start.tsx decides).
// States: a company connecting · cancelled (one quiet line above the buttons) · offline · not a mobile number · not an
// email · the rule not met · the number or email already has an account (Log in, carried over) · wrong password (Forgot
// password? under it) · no account on it · the reset steps, texted or emailed. Data: ../data-start.ts.
import { useEffect, useRef, useState, type RefObject } from "react";
import { useMutation } from "@tanstack/react-query";
import type { AuthProvider } from "@arena/api";
import { en } from "@arena/copy";
import { MAIN_PROVIDERS } from "@arena/icons";
import { Button, Icon, OrDivider, PasswordField, PhoneOrEmailField, ProviderButton, SocialRow, cx, type PhoneOrEmail } from "@arena/ui-web";
import { errorCode } from "../data";
import { idOk, localPhone, logInWith, maskId, providerSignIn, requestReset, setNewPassword, signUpWith } from "../data-start";
import { liftClass } from "../shared";
import { focusById } from "./steps";
import s from "./start.module.css";

const D = en.merchantWeb.ownerStartDesk;
const R = en.signIn.reset;
/** The password rule: 8 or more characters (en.signIn.rule). */
const RULE = 8;
const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/** How an owner got in. A new account goes on to the business step; a returning one to the dashboard. */
export interface Arrival { provider: AuthProvider | null; phone: string; email: string; isNew: boolean; reset?: boolean }
/** What a filled-in field arrives as: the number (11 digits from 0) or the email, the other empty. */
const arrivalOf = (who: PhoneOrEmail) => (who.mode === "phone" ? { phone: localPhone(who.phone), email: "" } : { phone: "", email: who.email.trim() });
/** What to fix in the field, by its mode. */
const idBad = (who: PhoneOrEmail) => (who.mode === "phone" ? D.account.phoneBad : en.signIn.emailInvalid);
/** Why a company's sign-in didn't finish: cancelled (quiet) or a failure (offline, our side). */
export interface Trouble { text: string; cancelled: boolean }

// ── The companies: Google and Apple, then the social row (under the main button and the quiet "or")
/** Presentational (Floodlight shows each state). `busy` is the phone path submitting, which every company waits for. */
export function WaysIn({ connecting, busy = false, trouble = null, onPick }: {
  connecting: AuthProvider | null;
  busy?: boolean;
  trouble?: Trouble | null;
  onPick: (p: AuthProvider) => void;
}) {
  return (
    <div className={s.ways}>
      {trouble && (
        <p className={cx("t-caption", s.trouble, s.rise)}>
          <Icon name={trouble.cancelled ? "info" : "alert"} size={16} className={trouble.cancelled ? undefined : s.fieldErrorText} />
          {trouble.text}
        </p>
      )}
      <div className={s.mainWays}>
        {MAIN_PROVIDERS.map((p) => (
          <ProviderButton key={p} provider={p} loading={connecting === p} disabled={busy || (connecting !== null && connecting !== p)} onClick={() => onPick(p)} />
        ))}
      </div>
      <SocialRow connecting={connecting} disabled={busy} onPick={onPick} />
      {/* One polite line for a screen reader: "Connecting…", then why it didn't finish (the page moves on when it does). */}
      <span className={s.srOnly} aria-live="polite">{connecting ? en.signIn.connecting : trouble?.text ?? ""}</span>
    </div>
  );
}

function useWaysIn(onArrive: (a: Arrival) => void) {
  const [connecting, setConnecting] = useState<AuthProvider | null>(null);
  const [trouble, setTrouble] = useState<Trouble | null>(null);
  const pick = (p: AuthProvider) => {
    if (connecting) return;
    setTrouble(null);
    setConnecting(p);
    providerSignIn(p).then(
      // The button keeps "Connecting…" until the page moves on.
      (r) => onArrive({ provider: p, phone: "", email: "", isNew: r.isNew }),
      (e) => {
        const c = errorCode(e);
        setConnecting(null);
        setTrouble({ text: en.errors[c], cancelled: c === "provider_cancelled" });
      },
    );
  };
  return { connecting, trouble, pick, clear: () => setTrouble(null) };
}

/** The number or email already has an account: the field's own error says so ("… Log in instead.", tied to the field), and
 * this button under it goes to Log in with it carried over and the cursor in the password. It sits on the panel, not in a
 * box, so it reads as a button. */
export function LogInInstead({ onLogIn }: { onLogIn: () => void }) {
  return (
    <span className={cx(s.instead, s.rise)}>
      <Button variant="secondary" size="m" onClick={onLogIn}>{D.account.logIn}</Button>
    </span>
  );
}

function FormError({ text }: { text: string }) {
  return <p className={cx("t-caption", s.fieldError, s.rise)} role="alert"><Icon name="alert" size={16} />{text}</p>;
}

// ── Sign up: the start's account step
export function SignUp({ who, onWho, titleRef, panelRef, onArrive, onLogIn }: {
  /** The phone number or email, shared with Log in so it carries over. */
  who: PhoneOrEmail;
  onWho: (v: PhoneOrEmail) => void;
  titleRef: RefObject<HTMLHeadingElement | null>;
  panelRef: RefObject<HTMLFormElement | null>;
  onArrive: (a: Arrival) => void;
  /** To Log in with the number or email carried over; `toPassword` puts the cursor in the password (it has an account). */
  onLogIn: (toPassword?: boolean) => void;
}) {
  const [password, setPassword] = useState("");
  const [tried, setTried] = useState(false);
  const ways = useWaysIn(onArrive);
  const create = useMutation({
    mutationFn: (v: { who: PhoneOrEmail; password: string }) => signUpWith(v.who, v.password),
    onSuccess: (_session, v) => onArrive({ provider: null, ...arrivalOf(v.who), isNew: true }),
  });
  const code = create.error ? errorCode(create.error) : null;
  const exists = code === "account_exists";
  const idError = exists ? (who.mode === "phone" ? en.errors.account_exists : D.account.emailExists) : tried && !idOk(who) ? idBad(who) : undefined;
  const passwordError = (tried && password.length < RULE) || code === "password_weak" ? en.errors.password_weak : undefined;
  const formError = code && code !== "account_exists" && code !== "password_weak" ? en.errors[code] : undefined;
  const submit = () => {
    setTried(true);
    ways.clear();
    if (!idOk(who)) { focusById("os-number"); return; }
    if (password.length < RULE) { focusById("os-password"); return; }
    create.mutate({ who, password });
  };
  return (
    <form ref={panelRef} className={s.panel} noValidate aria-labelledby="os-title" onSubmit={(e) => { e.preventDefault(); submit(); }}>
      <div className={s.head}>
        <h2 id="os-title" ref={titleRef} tabIndex={-1} className={cx("t-title-l", s.title)}>{D.account.title}</h2>
      </div>
      <div className={cx(liftClass, s.body, s.auth)}>
        <div className={s.fields}>
          <div className={s.group}>
            <PhoneOrEmailField id="os-number" value={who} onChange={(v) => { onWho(v); if (create.isError) create.reset(); }} error={idError} />
            {exists && <LogInInstead onLogIn={() => onLogIn(true)} />}
          </div>
          <PasswordField
            id="os-password"
            label={en.signIn.newPassword}
            isNew
            rule={en.signIn.rule}
            ruleMet={password.length >= RULE}
            ruleMetLabel={D.account.ruleMet}
            value={password}
            onChange={(e) => { setPassword(e.target.value); if (create.isError) create.reset(); }}
            error={passwordError}
          />
        </div>
        {formError && <FormError text={formError} />}
        <Button type="submit" variant="go" size="l" block loading={create.isPending} disabled={ways.connecting !== null}>{D.account.create}</Button>
        <OrDivider />
        <WaysIn connecting={ways.connecting} busy={create.isPending} trouble={ways.trouble} onPick={ways.pick} />
      </div>
      <div className={cx(s.foot, s.signUpFoot)}>
        <p className={cx("t-body", s.secondary, s.quiet)}>
          {D.account.have}
          <button type="button" className={cx("t-label", s.linkButton)} onClick={() => onLogIn()}>{D.account.logIn}</button>
        </p>
      </div>
    </form>
  );
}

// ── Log in, and Forgot password: the number or email → "Text me a link" or "Email me a link" → sent → the link's page → a
// new password
type View = "login" | "reset" | "sent" | "new";

export function LogIn({ who, onWho, start, onArrive, onCreate }: {
  who: PhoneOrEmail;
  onWho: (v: PhoneOrEmail) => void;
  /** Where focus goes on arriving from sign-up: the title, or the password when the number or email is already in. */
  start: "title" | "password" | null;
  onArrive: (a: Arrival) => void;
  onCreate: () => void;
}) {
  const [view, setView] = useState<View>("login");
  const [password, setPassword] = useState("");
  const [fresh, setFresh] = useState("");
  const [tried, setTried] = useState<ReadonlySet<View>>(new Set());
  /** Where the link went, as it was when it was sent. */
  const [sentTo, setSentTo] = useState<PhoneOrEmail | null>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const panelRef = useRef<HTMLFormElement>(null);
  const moved = useRef(false);
  const ways = useWaysIn(onArrive);

  const login = useMutation({
    mutationFn: (v: { who: PhoneOrEmail; password: string }) => logInWith(v.who, v.password),
    onSuccess: (_session, v) => onArrive({ provider: null, ...arrivalOf(v.who), isNew: false }),
    onError: (e) => { if (errorCode(e) === "password_wrong") focusById("os-login-password"); },
  });
  const reset = useMutation({ mutationFn: (v: PhoneOrEmail) => requestReset(v), onSuccess: (_r, v) => { setSentTo(v); go("sent"); } });
  const save = useMutation({
    mutationFn: (pw: string) => setNewPassword(pw),
    onSuccess: () => onArrive({ provider: null, ...arrivalOf(who), isNew: false, reset: true }),
  });

  // Arriving from sign-up: focus where the owner carries on. A fresh page load leaves focus alone.
  useEffect(() => {
    if (start === "password") document.getElementById("os-login-password")?.focus();
    else if (start === "title") titleRef.current?.focus();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only on arrival
  }, []);
  // A new view: bring the panel's top into view and move focus to its title.
  useEffect(() => {
    if (!moved.current) return;
    moved.current = false;
    const panel = panelRef.current;
    if (panel && panel.getBoundingClientRect().top < 0) panel.scrollIntoView({ block: "start", behavior: reduced() ? "auto" : "smooth" });
    titleRef.current?.focus({ preventScroll: true });
  }, [view]);
  function go(v: View) {
    moved.current = true;
    setView(v);
  }

  const has = (v: View) => tried.has(v);
  const lcode = login.error ? errorCode(login.error) : null;
  const email = who.mode === "email";
  const idError = (v: View) => (has(v) && !idOk(who) ? idBad(who) : undefined);
  const noAccount = en.signIn.noAccount[who.mode];
  const loginIdError = idError("login") ?? (lcode === "no_account" ? noAccount : undefined);
  const wrong = email ? D.login.wrongForEmail : en.errors.password_wrong;
  const passwordError = has("login") && !password ? D.login.needPassword : lcode === "password_wrong" ? wrong : undefined;
  const scode = save.error ? errorCode(save.error) : null;
  const freshError = (has("new") && fresh.length < RULE) || scode === "password_weak" ? en.errors.password_weak : undefined;
  const rcode = reset.error ? errorCode(reset.error) : null;
  // What the form says under the fields: a failure that isn't about one field (offline, our side).
  const failure =
    view === "login" ? (lcode && lcode !== "no_account" && lcode !== "password_wrong" ? lcode : null)
    : view === "reset" ? (rcode && rcode !== "no_account" ? rcode : null)
    : view === "new" ? (scode && scode !== "password_weak" ? scode : null)
    : null;

  const submit = () => {
    setTried((t) => new Set(t).add(view));
    if (view === "login") {
      ways.clear();
      if (!idOk(who)) { focusById("os-login-number"); return; }
      if (!password) { focusById("os-login-password"); return; }
      login.mutate({ who, password });
    } else if (view === "reset") {
      if (!idOk(who)) { focusById("os-reset-number"); return; }
      reset.mutate(who);
    } else if (view === "sent") {
      go("new");
    } else {
      if (fresh.length < RULE) { focusById("os-new-password"); return; }
      save.mutate(fresh);
    }
  };
  const typeWho = (v: PhoneOrEmail) => { onWho(v); if (login.isError) login.reset(); if (reset.isError) reset.reset(); };

  const title = view === "login" ? D.login.title : view === "new" ? R.newTitle : R.title;
  const logIn = view === "login";
  const sentLine = sentTo && (sentTo.mode === "email" ? R.sentEmail(maskId(sentTo)) : R.sent(maskId(sentTo)));
  const line = view === "login" ? D.login.line : view === "reset" ? (email ? R.lineEmail : R.line) : view === "sent" ? sentLine : null;
  const action = view === "login" ? D.account.logIn : view === "reset" ? (email ? R.sendEmail : R.send) : view === "sent" ? R.open : R.save;
  const pending = view === "login" ? login.isPending : view === "reset" ? reset.isPending : view === "new" ? save.isPending : false;

  return (
    <form ref={panelRef} className={s.panel} noValidate aria-labelledby="os-title" onSubmit={(e) => { e.preventDefault(); submit(); }}>
      <div className={s.head}>
        <h2 id="os-title" ref={titleRef} tabIndex={-1} className={cx("t-title-l", s.title)}>{title}</h2>
        {line && <p className={cx("t-body", s.secondary)}>{line}</p>}
      </div>
      {view !== "sent" && (
        <div key={view} className={cx(liftClass, s.body, s.auth)}>
          {view === "login" && (
            <>
              <div className={s.fields}>
                <PhoneOrEmailField id="os-login-number" value={who} onChange={typeWho} error={loginIdError} />
                <div className={s.group}>
                  <PasswordField id="os-login-password" label={en.signIn.password} value={password} error={passwordError}
                    onChange={(e) => { setPassword(e.target.value); if (login.isError) login.reset(); }} />
                  <button type="button" className={cx("t-label", s.linkButton, s.forgot)} onClick={() => go("reset")}>{en.signIn.forgot}</button>
                </div>
              </div>
              {failure && <FormError text={en.errors[failure]} />}
              <Button type="submit" variant="go" size="l" block loading={pending} disabled={ways.connecting !== null}>{action}</Button>
              <OrDivider />
              <WaysIn connecting={ways.connecting} busy={login.isPending} trouble={ways.trouble} onPick={ways.pick} />
            </>
          )}
          {view === "reset" && (
            <PhoneOrEmailField id="os-reset-number" value={who} onChange={typeWho} error={idError("reset") ?? (rcode === "no_account" ? noAccount : undefined)} />
          )}
          {view === "new" && (
            <PasswordField id="os-new-password" label={D.reset.newLabel} isNew rule={en.signIn.rule} ruleMet={fresh.length >= RULE} ruleMetLabel={D.account.ruleMet}
              value={fresh} onChange={(e) => { setFresh(e.target.value); if (save.isError) save.reset(); }} error={freshError} />
          )}
          {!logIn && failure && <FormError text={en.errors[failure]} />}
        </div>
      )}
      <div className={s.authFoot}>
        {!logIn && <Button type="submit" variant="go" size="l" block loading={pending} disabled={ways.connecting !== null}>{action}</Button>}
        {view === "login" ? (
          <p className={cx("t-body", s.secondary, s.quiet, s.centred)}>
            {D.login.newHere}
            <button type="button" className={cx("t-label", s.linkButton)} onClick={onCreate}>{D.login.create}</button>
          </p>
        ) : (
          <button type="button" className={cx("t-label", s.linkButton)} onClick={() => go("login")}>{D.reset.back}</button>
        )}
      </div>
    </form>
  );
}
