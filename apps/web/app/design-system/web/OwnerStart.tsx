"use client";
// The owner start's parts (/m/start, 22 Dec 2026), for Floodlight's web components page: the steps rail and its compact
// bar, the step markers, the ID photo drop zone in each state, the NIMC check, and the finish (the pin with its status,
// and the setup list that Overview shows too). The parts live in features/merchant/start/parts.tsx. Nothing here waits
// for review (owner, 22 Dec 2026, 13:33): a step is done, now, to do, or needs a fix from an instant check.
import { en } from "@arena/copy";
import type { SetupRow } from "@/features/merchant/data-start";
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

export function OwnerStart() {
  return (
    <Section id="start" title="Owner start" note="Sign up, NIN, ID photo, review, then the setup list · /m/start">
      <div className={ks.specs}>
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
