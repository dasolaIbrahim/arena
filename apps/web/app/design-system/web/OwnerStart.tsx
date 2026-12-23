"use client";
// The owner start's parts (/m/start, 22 Dec 2026), for Floodlight's web components page: the ways in (the phone number or
// email and a password, the main button, the quiet "or", then Google, Apple and the social row; owner 14:10, 14:21 and
// about 14:54, no codes; the phone or email first since 23 Dec 2026: "signup with phone/email should come before other
// options since its the primary button"), the steps rail and its
// compact bar, the step markers, the ID photo drop zone in each state, the NIMC check, and the finish (the pin with its
// status, and the setup list that Overview shows too). The parts live in features/merchant/start (parts.tsx,
// account.tsx). Nothing here waits for review (owner, 22 Dec 2026, 13:33): a step is done, now, to do, or needs a fix
// from an instant check.
import { useState } from "react";
import { en } from "@arena/copy";
import { Button, OrDivider, PasswordField, PhoneOrEmailField, cx, type PhoneOrEmail } from "@arena/ui-web";
import type { SetupRow } from "@/features/merchant/data-start";
import { liftClass } from "@/features/merchant/shared";
import { LogInInstead, WaysIn } from "@/features/merchant/start/account";
import { DropZone, NinResult, SetupList, StatusHero, StepBar, StepMarker, StepRail, type DropState, type MarkerState, type RailStep } from "@/features/merchant/start/parts";
import { Section, Spec } from "../../kitchen-sink/Section";
import ks from "../../kitchen-sink/ks.module.css";
import s from "./ownerStart.module.css";

const D = en.merchantWeb.ownerStartDesk;
const KEYS = ["account", "business", "nin", "photo", "review"] as const;
const rail = (states: RailStep["state"][]): RailStep[] =>
  KEYS.map((k, i) => ({ key: k, title: D.steps[k].title, line: D.steps[k].line, state: states[i]!, open: states[i] === "done" || states[i] === "error" }));

const MARKERS: [MarkerState, string][] = [["done", D.status.done], ["current", D.status.current], ["todo", D.status.todo], ["error", D.status.error]];
const DROPS: [DropState, string, boolean?][] = [
  ["idle", "Idle · drag or choose"],
  ["idle", "A file over it", true],
  ["uploading", "Uploading · progress on the photo"],
  ["blurry", "The check says too blurry"],
  ["failed", "Upload failed · Try again"],
  ["ok", "Looks good"],
];
const PREVIEW = "/tiles/avatar.jpg";
const S = D.setup;
const ROWS: SetupRow[] = [
  { key: "account", state: "done", title: S.account, line: S.lines.account("0803 123 4567") },
  { key: "verify", state: "done", title: S.verify, line: S.lines.verifyDone },
  { key: "arena", state: "next", title: S.arena, line: S.lines.arenaTodo, href: "#start" },
];
const noop = () => {};
/** The phone or email field with its own value, so the figure can be typed in and switched. */
function Who({ initial, error }: { initial: PhoneOrEmail; error?: string }) {
  const [v, setV] = useState(initial);
  return <PhoneOrEmailField value={v} onChange={setV} error={error} />;
}
const WAYS: [string, Parameters<typeof WaysIn>[0]][] = [
  ["Ready", { connecting: null, onPick: noop }],
  ["Google's sheet is open · the others wait", { connecting: "google", onPick: noop }],
  ["TikTok's sheet is open", { connecting: "tiktok", onPick: noop }],
  ["Cancelled · one quiet line above the buttons", { connecting: null, trouble: { text: en.errors.provider_cancelled, cancelled: true }, onPick: noop }],
];

export function OwnerStart() {
  return (
    <Section id="start" title="Owner start" note="Ways in, business, NIN, ID photo, review, then the setup list · /m/start">
      <div className={ks.specs}>
        <Spec label="Ways in · Google and Apple · the social row · under the main button and the quiet or · each state" wide>
          <div className={s.grid}>
            {WAYS.map(([label, props]) => (
              <figure key={label} className={s.case}>
                <div className={s.panel}><div className={cx(liftClass, s.auth)}><WaysIn {...props} /></div></div>
                <figcaption className={`t-caption ${s.cap}`}>{label}</figcaption>
              </figure>
            ))}
          </div>
        </Spec>
        <Spec label="Account · the phone number or email and a new password, the main button, the quiet or · the rule met · already has an account" wide>
          <div className={cx(s.grid, s.gridAuth)}>
            <figure className={s.case}>
              <div className={s.panel}>
                <div className={cx(liftClass, s.auth)}>
                  <Who initial={{ mode: "phone", phone: "803 123 4567", email: "" }} />
                  <PasswordField label={en.signIn.newPassword} isNew rule={en.signIn.rule} ruleMet ruleMetLabel={D.account.ruleMet} defaultValue="Legends7pm" />
                  <Button variant="go" size="l" block>{D.account.create}</Button>
                  <OrDivider />
                </div>
              </div>
              <figcaption className={`t-caption ${s.cap}`}>Sign up · the rule met</figcaption>
            </figure>
            <figure className={s.case}>
              <div className={s.panel}>
                <div className={cx(liftClass, s.auth)}>
                  <div className={s.group}>
                    <Who initial={{ mode: "email", phone: "", email: "seyi@legendscourt.ng" }} error={D.account.emailExists} />
                    <LogInInstead onLogIn={noop} />
                  </div>
                </div>
              </div>
              <figcaption className={`t-caption ${s.cap}`}>The email has an account · Log in, the email carried over</figcaption>
            </figure>
            <figure className={s.case}>
              <div className={s.panel}>
                <div className={cx(liftClass, s.auth)}>
                  <PasswordField label={en.signIn.password} defaultValue="legends" error={en.errors.password_wrong} />
                  <button type="button" className={`t-label ${s.link}`}>{en.signIn.forgot}</button>
                </div>
              </div>
              <figcaption className={`t-caption ${s.cap}`}>Log in · wrong password · Forgot password? under it</figcaption>
            </figure>
          </div>
        </Spec>
        <Spec label="Steps rail · done · now · needs a fix · to do · the draft line under it">
          <div className={s.railBox}>
            <StepRail
              steps={rail(["done", "done", "error", "current", "todo"])}
              label={D.stepsLabel}
              onPick={noop}
              foot={<span className={`t-caption ${s.tertiary}`}>{D.draft.saved("1:52 pm")}</span>}
            />
          </div>
        </Spec>
        <Spec label="Under 900 px the rail folds into one line and a bar">
          <div className={s.col}>
            <StepBar always n={2} total={5} title={D.steps.business.title} aside={<span className={`t-caption ${s.tertiary}`}>{D.draft.saved("1:52 pm")}</span>} />
            <StepBar always n={5} total={5} title={D.steps.review.title} />
          </div>
        </Spec>
        <Spec label="Step markers · symbol and word, never colour alone">
          <div className={s.markers}>
            {MARKERS.map(([st, word], i) => (
              <span key={st} className={s.marker}><StepMarker state={st} n={i + 2} /><span className="t-caption">{word}</span></span>
            ))}
          </div>
        </Spec>
        <Spec label="NIMC check · checking · matched · no match with what to do · couldn't reach NIMC" wide>
          <div className={s.grid}>
            <div className={s.panel}><NinResult state="checking" /></div>
            <div className={s.panel}><NinResult state="match" name="Seyi Bakare" /></div>
            <div className={s.panel}><NinResult state="nomatch" /></div>
            <div className={s.panel}><NinResult state="failed" onRetry={noop} /></div>
          </div>
        </Spec>
        <Spec label="ID photo · JPEG or PNG · the check comes back with the upload" wide>
          <div className={s.grid}>
            {DROPS.map(([st, label, over]) => (
              <figure key={label} className={s.case}>
                <div className={s.panel}>
                  <DropZone
                    state={st}
                    progress={st === "uploading" ? 42 : 100}
                    preview={st === "idle" ? null : PREVIEW}
                    error={null}
                    onFiles={noop}
                    onRetry={noop}
                    inputId={`ks-photo-${label.replace(/\W+/g, "-")}`}
                    forceOver={over}
                  />
                </div>
                <figcaption className={`t-caption ${s.cap}`}>{label}</figcaption>
              </figure>
            ))}
            <figure className={s.case}>
              <div className={s.panel}>
                <DropZone state="idle" preview={null} error={D.photo.wrongType("PDF")} onFiles={noop} inputId="ks-photo-wrong" />
              </div>
              <figcaption className={`t-caption ${s.cap}`}>Wrong file type</figcaption>
            </figure>
          </div>
        </Spec>
        <Spec label="Finish · the pin with its status · the setup list (Overview shows the same rows)" wide>
          <div className={s.finish}>
            <StatusHero status="booked" title={D.done.title} line={D.done.line} />
            <div className={s.panel}><SetupList rows={ROWS} /></div>
          </div>
        </Spec>
      </div>
    </Section>
  );
}
