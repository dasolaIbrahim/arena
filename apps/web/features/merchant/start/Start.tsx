"use client";
// The owner start on the web, /m/start (owner, 22 Dec 2026: "the merchant onboarding flow for both mobile and web is no
// where to be found"). A focused full window, no dashboard chrome: the lockup, then on a laptop the intro and a sticky
// rail of five steps beside the open step (Account · Business · NIN · ID photo · Review); under 900 px one line and a
// thin bar. Account is Google, Apple, a social account (Facebook, X, Instagram, TikTok), or a phone number or email and a
// password, never a code (owner, 22 Dec 2026, 14:10, 14:21 and about 14:54; account.tsx); "Log in" takes a returning
// owner to the dashboard, and "Forgot password?" texts or emails a link. Each change after sign-in saves itself; a saved sign-up comes back where
// it stopped. The NIN is checked with
// NIMC on the spot and the ID photo as it uploads, so finishing means verified at once (owner, 22 Dec 2026, 13:33:
// nothing waits for review): the status hero says so and the setup list offers the first arena (the six-step form at
// /m/arenas/new) or the dashboard, whose Overview keeps the same list until it's done or hidden.
// URL: ?fresh=1 starts from nothing (the hub's owner card) · ?mode=login opens Log in · ?step=photo reopens a step.
// Before the first step a new owner sees the walkthrough once per browser, after the splash, in this same Frame so the
// lockup never moves (Walkthrough.tsx; walk-flow.ts says who sees it): ?walkthrough=1 plays it again, ?fresh=1 plays it from
// the start, ?mode=login and ?step= skip it.
// States: loading · error with retry · offline · the account's own (account.tsx) · NIN no match · NIMC unreachable ·
// wrong file type · upload failed (retry) · too blurry · finish failed · a saved draft and resume. Data: ../data-start.ts.
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Logo } from "@arena/brand";
import { en } from "@arena/copy";
import { clock } from "@arena/format";
import { Banner, Button, EmptyState, Icon, Skeleton, blankPhoneOrEmail, cx, type PhoneOrEmail } from "@arena/ui-web";
import { errorCode } from "../data";
import {
  ID_MAX_BYTES, ID_TYPES, START_STEPS, blankStart, checkNin, clearStart, emailOk, finishStart, loadStart, localPhone, ownerName, phoneOk,
  saveStart, showPhone, uploadIdPhoto, useSetup, useStartState,
  type StartBusiness, type StartState, type StartStep,
} from "../data-start";
import { liftClass } from "../shared";
import { useMerchantUi } from "../ui";
import { LogIn, SignUp, type Arrival } from "./account";
import { SetupList, StatusHero, StepBar, StepRail, type DropState, type NinCheck, type RailStep } from "./parts";
import { Walkthrough } from "./Walkthrough";
import { dropWalkParam, focusPageHeading, markWalkSeen, shouldWalk } from "./walk-flow";
import { BUSINESS_ID, BusinessStep, NinStep, PhotoStep, ReviewStep, focusById, type BusinessErrors, type BusinessField } from "./steps";
import s from "./start.module.css";

const D = en.merchantWeb.ownerStartDesk;
const LAST = START_STEPS.length - 1;
const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const firstName = (n: string) => n.split(" ")[0] ?? n;

// ── The page: load the saved sign-up, then the flow, or the status once it's in.
export function Start() {
  const params = useSearchParams();
  const fresh = params.get("fresh") === "1";
  const loginFirst = params.get("mode") === "login";
  const stepParam = params.get("step");
  const reopen = START_STEPS.find((k) => k === stepParam) ?? null;
  const q = useQuery({ queryKey: ["start"], queryFn: () => loadStart(fresh), retry: false, staleTime: Infinity, gcTime: 0 });
  const live = useStartState();
  const [boot, setBoot] = useState<{ key: number; initial: StartState | null } | null>(null);
  // The walkthrough: decided once, on the client (null until then, so the server's HTML and the first render agree).
  const [walk, setWalk] = useState<boolean | null>(null);
  const walked = useRef(false);
  useLayoutEffect(() => { setWalk(shouldWalk(params)); }, []); // eslint-disable-line react-hooks/exhaustive-deps -- once, on mount
  const leave = () => { markWalkSeen(); dropWalkParam(); setWalk(false); };
  useEffect(() => {
    if (walk) walked.current = true;
    else if (walk === false && walked.current) { walked.current = false; focusPageHeading(); }
  }, [walk]);
  // Log in (the walkthrough's quiet link) or a reopened step ends it as the address changes.
  useEffect(() => {
    if (walk && (loginFirst || stepParam)) leave();
  }, [walk, loginFirst, stepParam]); // eslint-disable-line react-hooks/exhaustive-deps -- leave only reads the address

  // ?fresh=1 has done its job once the saved sign-up is cleared; a reload shouldn't clear it again.
  useEffect(() => {
    if (fresh && q.isSuccess) history.replaceState(null, "", location.pathname);
  }, [fresh, q.isSuccess]);

  if (walk === null) return <StartSkeleton />;
  if (walk) {
    return (
      <Frame right={<Button variant="ghost" size="m" onClick={leave}>{D.walkthrough.skip}</Button>}>
        <Walkthrough onLeave={leave} />
      </Frame>
    );
  }
  if (q.isPending) return <StartSkeleton />;
  if (q.data === undefined) return <PageState offline={errorCode(q.error) === "offline"} onRetry={() => void q.refetch()} />;
  const current = boot ? boot.initial : q.data;
  const verified = !!(live ?? current)?.verifiedAt;
  if (verified && !reopen) return <Done />;
  return (
    <Flow
      key={boot?.key ?? 0}
      initial={live ?? current}
      loginFirst={loginFirst && !boot}
      reopen={reopen}
      onRestart={(initial) => setBoot((b) => ({ key: (b?.key ?? 0) + 1, initial }))}
    />
  );
}

/** The lockup on the left, one quiet action on the right, the page in the middle. */
function Frame({ right, children, busy }: { right?: ReactNode; children: ReactNode; busy?: boolean }) {
  return (
    <div className={s.frame}>
      <header className={s.top}>
        <Link href="/" className={s.lockup} aria-label={en.brand.name} data-splash-land=""><Logo size={22} /></Link>
        {right && <div className={s.topRight}>{right}</div>}
      </header>
      <main id="content" className={s.main} tabIndex={-1} aria-busy={busy || undefined}>{children}</main>
    </div>
  );
}

// ── The flow
interface PhotoUi { state: DropState; progress: number; preview: string | null; error: string | null; file: File | null }

function businessErrors(b: StartBusiness): BusinessErrors {
  const e: BusinessErrors = {};
  if (b.name.trim().length < 2) e.name = D.business.errors.name;
  if (!b.type) e.type = D.business.errors.type;
  if (!phoneOk(localPhone(b.phone))) e.phone = D.business.errors.phone;
  if (!emailOk(b.email)) e.email = D.business.errors.email;
  if (b.address.trim().length < 6) e.address = D.business.errors.address;
  return e;
}
const BUSINESS_ORDER: BusinessField[] = ["name", "type", "phone", "email", "address"];

function Flow({ initial, loginFirst, reopen, onRestart }: { initial: StartState | null; loginFirst: boolean; reopen: StartStep | null; onRestart: (initial: StartState | null) => void }) {
  const ui = useMerchantUi();
  const router = useRouter();
  // Fixed at mount: the saved state changes under us after sign-in (autosave), and that isn't a resume.
  const [restored] = useState(() => !!initial?.signedInAt);
  const [st, setSt] = useState<StartState>(() => {
    if (!initial?.signedInAt) return blankStart();
    const open = reopen && reopen !== "account" && START_STEPS.indexOf(reopen) <= initial.reached ? reopen : initial.step;
    return { ...initial, step: open === "account" ? "business" : open };
  });
  const [mode, setMode] = useState<"create" | "login">(loginFirst && !restored ? "login" : "create");
  // The phone number or email is shared by sign up and log in, so it carries over between them.
  const [who, setWho] = useState<PhoneOrEmail>(() => blankPhoneOrEmail());
  const [loginStart, setLoginStart] = useState<"title" | "password" | null>(null);
  const [touched, setTouched] = useState<ReadonlySet<BusinessField>>(new Set());
  const [tried, setTried] = useState<ReadonlySet<StartStep>>(new Set());
  // "Picked up where you left off" says it once: it goes when the owner moves to another step.
  const [notice, setNotice] = useState(restored);
  const [savedAt, setSavedAt] = useState<string | null>(initial?.savedAt ?? null);
  const [ninCheck, setNinCheck] = useState<NinCheck>(initial?.ninName ? "match" : "idle");
  const [photo, setPhoto] = useState<PhotoUi>(() => initial?.photo?.thumb
    ? { state: "ok", progress: 100, preview: initial.photo.thumb, error: null, file: null }
    : { state: "idle", progress: 0, preview: null, error: null, file: null });
  const titleRef = useRef<HTMLHeadingElement>(null);
  const panelRef = useRef<HTMLFormElement>(null);
  const moved = useRef(false);
  const ninRef = useRef(st.nin);

  const idx = START_STEPS.indexOf(st.step);
  const key = st.step;
  const bErrors = useMemo(() => businessErrors(st.business), [st.business]);
  const valid: Record<StartStep, boolean> = {
    account: !!st.signedInAt,
    business: Object.keys(bErrors).length === 0,
    nin: !!st.ninName && ninCheck === "match",
    photo: !!st.photo && photo.state === "ok",
    review: true,
  };

  // Every change after sign-in saves itself (the mock's PUT /merchant/onboarding); the rail says when.
  useEffect(() => {
    if (!st.signedInAt) return;
    const t = setTimeout(() => setSavedAt(saveStart(st)), 500);
    return () => clearTimeout(t);
  }, [st]);

  // A new step (or back from Log in): bring the panel's top into view and move focus to its title.
  useEffect(() => {
    if (!moved.current) return;
    moved.current = false;
    const panel = panelRef.current;
    if (panel && panel.getBoundingClientRect().top < 0) panel.scrollIntoView({ block: "start", behavior: reduced() ? "auto" : "smooth" });
    titleRef.current?.focus({ preventScroll: true });
  }, [key, mode]);

  // A saved NIN that never matched is checked again when its step opens.
  useEffect(() => {
    if (key === "nin" && st.nin.length === 11 && !st.ninName && ninCheck === "idle") runNin(st.nin);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only on opening the step
  }, [key]);

  // ── Account: a company, or the number or email and a password (account.tsx). A new owner goes on to the business step,
  // with the sign-up number as the one players call and the sign-up email as the business's (a company sign-up types them
  // there); a returning owner goes to the dashboard.
  const arrive = (a: Arrival) => {
    if (!a.isNew) {
      if (a.reset) ui.showToast(D.reset.saved);
      router.push("/m");
      return;
    }
    const base = blankStart();
    const next: StartState = {
      ...base, phone: a.phone, email: a.email, provider: a.provider, signedInAt: new Date().toISOString(), step: "business", reached: 1,
      business: { ...base.business, phone: a.phone ? showPhone(a.phone) : "", email: a.email },
    };
    setSavedAt(saveStart(next));
    setSt(next);
    setMode("create");
    moved.current = true;
  };
  const toLogIn = (toPassword = false) => { setLoginStart(toPassword ? "password" : "title"); setMode("login"); };
  const toCreate = () => { setMode("create"); moved.current = true; };

  // ── Moving between steps
  const goTo = (i: number) => {
    if (i === idx || i < 1 || i > LAST) return;
    setSt((x) => ({ ...x, step: START_STEPS[i]!, reached: Math.max(x.reached, i) }));
    setNotice(false);
    moved.current = true;
  };
  const showErrors = () => {
    setTried((t) => new Set(t).add(key));
    if (key === "business") {
      const f = BUSINESS_ORDER.find((x) => bErrors[x]);
      if (f) focusById(BUSINESS_ID[f]);
    } else if (key === "nin") focusById("os-nin");
  };
  const next = () => {
    if (key === "review") {
      const bad = START_STEPS.findIndex((k) => !valid[k]);
      if (bad < 0) submit.mutate(st);
      else goTo(bad);
      return;
    }
    if (!valid[key]) { showErrors(); return; }
    goTo(st.reached >= LAST ? LAST : idx + 1);
  };

  // ── NIN
  function runNin(nin: string) {
    setNinCheck("checking");
    checkNin(nin).then(
      (r) => {
        if (ninRef.current !== nin) return;
        if (r.match) { setSt((x) => ({ ...x, ninName: r.name })); setNinCheck("match"); }
        else setNinCheck("nomatch");
      },
      () => { if (ninRef.current === nin) setNinCheck("failed"); },
    );
  }
  const onNin = (digits: string) => {
    ninRef.current = digits;
    setSt((x) => ({ ...x, nin: digits, ninName: null }));
    if (digits.length === 11) runNin(digits);
    else setNinCheck("idle");
  };

  // ── ID photo: type and size first, then the upload, then the quality check
  const runUpload = (file: File, url: string) => {
    setPhoto({ state: "uploading", progress: 0, preview: url, error: null, file });
    uploadIdPhoto(file, url, (pct) => setPhoto((p) => ({ ...p, progress: pct }))).then(
      (r) => {
        if (r.quality === "blurry") { setPhoto((p) => ({ ...p, state: "blurry" })); return; }
        setPhoto((p) => ({ ...p, state: "ok" }));
        setSt((x) => ({ ...x, photo: r.photo }));
      },
      () => setPhoto((p) => ({ ...p, state: "failed" })),
    );
  };
  const onFiles = (files: FileList) => {
    const f = files[0];
    if (!f) return;
    if (!(ID_TYPES as readonly string[]).includes(f.type)) {
      const kind = (f.name.includes(".") ? f.name.split(".").pop() : f.type.split("/").pop())?.toUpperCase() || "different";
      setPhoto((p) => ({ ...p, error: D.photo.wrongType(kind) }));
      return;
    }
    if (f.size > ID_MAX_BYTES) { setPhoto((p) => ({ ...p, error: D.photo.tooBig })); return; }
    if (photo.preview?.startsWith("blob:")) URL.revokeObjectURL(photo.preview);
    setSt((x) => ({ ...x, photo: null }));
    runUpload(f, URL.createObjectURL(f));
  };
  const retryUpload = () => { if (photo.file && photo.preview) runUpload(photo.file, photo.preview); };

  // ── Finish: verified at once
  const submit = useMutation({
    mutationFn: finishStart,
    onSuccess: () => { if (reopen) router.replace("/m/start"); },
  });
  const submitError = submit.error ? (errorCode(submit.error) === "offline" ? D.review.offline : D.review.failed) : null;

  // ── Save and finish later: the dashboard's setup list picks it up.
  const later = () => {
    setSavedAt(saveStart(st));
    ui.showToast(D.draft.savedToast);
    router.push("/m");
  };
  const startOver = () => {
    const was = st;
    clearStart();
    onRestart(null);
    ui.showToast(D.draft.cleared, { tone: "info", undo: () => { saveStart(was); onRestart(was); } });
  };

  // ── Log in (and Forgot password): one narrow column, no rail.
  if (mode === "login") {
    return (
      <Frame>
        <div className={s.solo}>
          <LogIn who={who} onWho={setWho} start={loginStart} onArrive={arrive} onCreate={toCreate} />
        </div>
      </Frame>
    );
  }

  // ── Create: the intro and rail beside the step.
  const rail: RailStep[] = START_STEPS.map((k, i) => ({
    key: k,
    title: D.steps[k].title,
    line: D.steps[k].line,
    state: i === idx ? "current" : i === LAST ? "todo" : i <= st.reached && valid[k] ? "done" : i < st.reached ? "error" : "todo",
    open: !!st.signedInAt && k !== "account" && i <= st.reached && i !== idx,
  }));
  const saved = savedAt && st.signedInAt ? <span className={cx("t-caption", s.tertiary)}>{D.draft.saved(clock(savedAt))}</span> : null;
  const continueLabel = key === "review" ? D.review.submit : st.reached >= LAST ? D.toReview : D.continue;

  return (
    <Frame right={st.signedInAt ? (
      <Button variant="ghost" size="s" onClick={later}>
        <span className={s.long}>{D.draft.later}</span><span className={s.short}>{D.draft.laterShort}</span>
      </Button>
    ) : undefined}>
      <div className={s.layout}>
        <aside className={s.aside}>
          <div className={s.intro}>
            <h1 tabIndex={-1} className={cx("t-display-m", s.heading)}>{D.title}</h1>
            <p className={cx("t-body", s.secondary)}>{D.line}</p>
          </div>
          <StepRail steps={rail} label={D.stepsLabel} onPick={goTo} foot={saved} />
          <StepBar n={idx + 1} total={START_STEPS.length} title={D.steps[key].title} aside={saved} />
        </aside>

        <div className={s.column}>
          {notice && (
            <div className={s.notice}>
              <span className={cx("t-body", s.noticeText)}><span className={cx(s.secondary, s.noticeIcon)}><Icon name="document" size={20} /></span><span className={s.long}>{D.draft.back}</span><span className={s.short}>{D.draft.backShort}</span></span>
              <Button variant="ghost" size="s" onClick={startOver}>{D.draft.startOver}</Button>
            </div>
          )}
          {key === "account" ? (
            <SignUp who={who} onWho={setWho} titleRef={titleRef} panelRef={panelRef} onArrive={arrive} onLogIn={toLogIn} />
          ) : (
            <form ref={panelRef} className={s.panel} noValidate aria-labelledby="os-title" onSubmit={(e) => { e.preventDefault(); next(); }}>
              <div className={s.head}>
                <h2 id="os-title" ref={titleRef} tabIndex={-1} className={cx("t-title-l", s.title)}>{stepTitle(key)}</h2>
                {key === "photo" && <p className={cx("t-body", s.secondary)}>{D.photo.line}</p>}
              </div>
              <div key={key} className={cx(liftClass, s.body)}>
                {key === "business" && (
                  <BusinessStep
                    b={st.business}
                    errors={Object.fromEntries(Object.entries(bErrors).filter(([f]) => tried.has("business") || touched.has(f as BusinessField)))}
                    onChange={(p) => setSt((x) => ({ ...x, business: { ...x.business, ...p } }))}
                    onBlur={(f) => () => setTouched((t) => (t.has(f) ? t : new Set(t).add(f)))}
                  />
                )}
                {key === "nin" && <NinStep nin={st.nin} check={ninCheck} name={st.ninName} showShort={tried.has("nin")} onNin={onNin} onRetry={() => runNin(st.nin)} />}
                {key === "photo" && <PhotoStep state={photo.state} progress={photo.progress} preview={photo.preview} error={photo.error ?? (tried.has("photo") && photo.state === "idle" ? D.photo.needed : null)} onFiles={onFiles} onRetry={retryUpload} />}
                {key === "review" && <ReviewStep st={st} onEdit={(k) => goTo(START_STEPS.indexOf(k))} />}
                {key === "review" && submitError && (
                  <Banner tone={errorCode(submit.error) === "offline" ? "offline" : "warning"} action={en.merchantWeb.states.retry} onAction={() => submit.mutate(st)}>{submitError}</Banner>
                )}
              </div>
              <div className={s.foot}>
                {idx > 1 ? <Button variant="ghost" size="m" icon="back" onClick={() => goTo(idx - 1)}>{D.back}</Button> : <span />}
                <span className={s.footEnd}>
                  <Button type="submit" variant="go" size="m" loading={submit.isPending}>{continueLabel}</Button>
                </span>
              </div>
            </form>
          )}
        </div>
      </div>
    </Frame>
  );
}

const stepTitle = (k: StartStep) => ({ account: D.account.title, business: D.business.title, nin: D.nin.title, photo: D.photo.title, review: D.review.title })[k];

// ── Done: verified at once. The status hero, the setup list, and the two ways on.
function Done() {
  const router = useRouter();
  const setup = useSetup();
  const arenaIn = setup.rows.find((r) => r.key === "arena")?.state === "done";
  return (
    <Frame>
      <div className={s.done}>
        <StatusHero status="booked" title={D.done.title} line={D.done.line} />
        <div className={s.donePanel}><SetupList rows={setup.rows} /></div>
        <div className={s.doneActions}>
          {!arenaIn && <Button variant="go" size="m" icon="plus" onClick={() => router.push("/m/arenas/new")}>{D.done.addArena}</Button>}
          <Button variant={arenaIn ? "go" : "secondary"} size="m" onClick={() => router.push("/m")}>{D.done.dashboard}</Button>
        </div>
      </div>
    </Frame>
  );
}

// ── Loading, error and offline for the whole page
function PageState({ offline, onRetry }: { offline: boolean; onRetry: () => void }) {
  return (
    <Frame>
      <div className={s.solo}>
        <div className={s.panel}>
          <EmptyState
            title={offline ? D.states.offlineTitle : D.states.errorTitle}
            body={offline ? D.states.offlineBody : D.states.errorBody}
            action={en.merchantWeb.states.retry}
            actionVariant="go"
            onAction={onRetry}
          />
        </div>
      </div>
    </Frame>
  );
}

export function StartSkeleton() {
  return (
    <Frame busy>
      <span className={s.srOnly} role="status">{D.states.loading}</span>
      <div className={s.layout} aria-hidden="true">
        <div className={s.aside}>
          <div className={s.skeleton}>
            <Skeleton width={220} height={30} />
            <Skeleton width={240} height={20} />
          </div>
          <div className={s.skeleton}>{START_STEPS.map((k) => <Skeleton key={k} height={56} radius="var(--radius-md)" />)}</div>
        </div>
        <Skeleton height={420} radius="var(--radius-lg)" />
      </div>
    </Frame>
  );
}
