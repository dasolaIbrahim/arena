"use client";
// W08 Create tournament: five steps (Basics → Format → Fee and prize → Bracket → Review), one at a time, with the steps
// listed on the left. Back keeps what was entered; Next checks only the step in hand and says what to fix. Everything is
// kept on this device as it is typed, so leaving the page and coming back picks up where the owner was. Publish puts it
// live at once for every owner, with nothing sent to ARENA for review (owner, 22 Dec 2026, 13:33); the done state says
// so and offers Share.
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { PinMark } from "@arena/brand";
import { en } from "@arena/copy";
import { clock, day, naira } from "@arena/format";
import { Banner, Button, EmptyState, Icon, IconButton, Input, ProgressSteps, Skeleton, cx } from "@arena/ui-web";
import type { Sport } from "@arena/api";
import { TODAY, errorCode, useOwner, useOwnerAction, type Owner } from "../data";
import {
  TEAM_COUNTS, blankDraft, clearLocalDraft, feePreview, loadLocalDraft, previewShape, saveLocalDraft, saveTournament, squadDefault, squadsFor, toKobo, useDraftFrom,
  type DeskFormat, type TournamentDraft,
} from "../data-tournaments";
import { PageHead, Panel, QueryState, Select } from "../shared";
import { useMerchantUi } from "../ui";
import { BracketView, DeskStatusBadge, useShare } from "./TournamentParts";
import sh from "../shared.module.css";
import s from "./tournamentNew.module.css";

const W = en.merchantWeb;
const D = W.tournamentDesk;
const N = D.new;
const STEPS = ["basics", "format", "fee", "bracket", "review"] as const;
type StepKey = (typeof STEPS)[number];
type Errors = Partial<Record<"name" | "arena" | "start" | "end" | "rules" | "file" | "fee" | "prize", string>>;
const FIELD_ID: Record<keyof Errors, string> = { name: "tn-name", arena: "tn-arena", start: "tn-start-date", end: "tn-end-date", rules: "tn-rules", file: "tn-file", fee: "tn-fee", prize: "tn-prize" };
const FORMATS: DeskFormat[] = ["knockout", "league", "groups"];
const noop = () => () => {};

export function TournamentNew() {
  const params = useSearchParams();
  const sourceId = params.get("draft");
  const owner = useOwner();
  const source = useDraftFrom(sourceId);
  // The stepper reads this device's saved copy as it starts, so it renders on the client only.
  const mounted = useSyncExternalStore(noop, () => true, () => false);
  if (!mounted) return <TournamentNewSkeleton />;
  return (
    <QueryState q={owner} skeleton={<TournamentNewSkeleton />} isEmpty={(o) => o.arenas.length === 0} empty={<NoArenas />}>
      {(o) =>
        sourceId && !source.data ? (
          source.isError ? (
            <Panel><EmptyState title={W.states.errorTitle} body={en.errors[errorCode(source.error)]} action={W.states.retry} onAction={() => void source.refetch()} /></Panel>
          ) : (
            <TournamentNewSkeleton />
          )
        ) : (
          <Stepper key={sourceId ?? "new"} owner={o} initial={source.data} sourceId={sourceId} />
        )
      }
    </QueryState>
  );
}

function NoArenas() {
  const router = useRouter();
  return (
    <div className={s.page}>
      <PageHead title={N.title} />
      <Panel><EmptyState title={N.noArenasTitle} body={N.noArenasBody} action={N.addArena} actionVariant="go" onAction={() => router.push("/m/arenas/new")} /></Panel>
    </div>
  );
}

/** What is wrong with the step in hand, field by field. */
function check(step: StepKey, d: TournamentDraft): Errors {
  const e: Errors = {};
  if (step === "basics") {
    if (d.name.trim().length < 3) e.name = N.errors.name;
    if (!d.arenaId) e.arena = N.errors.arena;
    if (!d.startDate || !d.startTime || d.startDate <= TODAY) e.start = N.errors.start;
    if (!d.endDate || !d.endTime || `${d.endDate}T${d.endTime}` <= `${d.startDate}T${d.startTime}`) e.end = N.errors.end;
  }
  if (step === "format") {
    if (!d.rules.split("\n").some((l) => l.trim())) e.rules = N.errors.rules;
  }
  if (step === "fee") {
    if (d.fee.trim() === "" || toKobo(d.fee) === null) e.fee = N.errors.fee;
    if (toKobo(d.prize) === null) e.prize = N.errors.prize;
  }
  return e;
}
const okUpTo = (d: TournamentDraft) => {
  let i = 0;
  while (i < STEPS.length - 1 && Object.keys(check(STEPS[i]!, d)).length === 0) i++;
  return i;
};

function Stepper({ owner, initial, sourceId }: { owner: Owner; initial?: TournamentDraft; sourceId: string | null }) {
  const router = useRouter();
  const ui = useMerchantUi();
  // This device's copy wins: a new tournament picks up whatever was in progress, a saved draft only its own copy.
  const [boot] = useState(() => {
    const local = loadLocalDraft();
    return local && (!sourceId || local.id === sourceId) ? local : null;
  });
  const [draft, setDraft] = useState<TournamentDraft>(() => boot?.draft ?? initial ?? blankDraft(ui.arenaId ?? owner.arenas[0]?.id ?? ""));
  const [step, setStep] = useState(() => (boot ? Math.min(boot.step, STEPS.length - 1) : 0));
  const [id, setId] = useState<string | undefined>(boot?.id ?? sourceId ?? undefined);
  const [errors, setErrors] = useState<Errors>({});
  const [restored, setRestored] = useState(!!boot);
  const [touched, setTouched] = useState(false);
  // The tournament just published: the page turns into its done state.
  const [published, setPublished] = useState<string | null>(null);
  const [dir, setDir] = useState<1 | -1>(1);
  // The furthest step the owner has opened: a step ahead is only ticked once it has been seen.
  const [far, setFar] = useState(() => (boot ? Math.min(boot.step, STEPS.length - 1) : initial ? okUpTo(initial) : 0));
  const live = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    if (touched && !published) saveLocalDraft({ draft, step, id });
  }, [draft, step, id, touched, published]);

  const set = <K extends keyof TournamentDraft>(k: K, v: TournamentDraft[K]) => {
    setDraft((d) => ({ ...d, [k]: v }));
    setTouched(true);
    setErrors((e) => {
      const key = ({ name: "name", arenaId: "arena", startDate: "start", startTime: "start", endDate: "end", endTime: "end", rules: "rules", rulesFile: "file", fee: "fee", prize: "prize" } as Partial<Record<keyof TournamentDraft, keyof Errors>>)[k];
      if (!key || !e[key]) return e;
      const n = { ...e };
      delete n[key];
      return n;
    });
  };
  // Picking an arena brings its sport; a squad that doesn't fit that sport (8 for an 11-a-side pitch) moves to its default.
  const pickArena = (a: Owner["arenas"][number]) => {
    const fits = squadsFor(a.sport).includes(draft.squad);
    setDraft((d) => ({ ...d, arenaId: a.id, squad: fits ? d.squad : squadDefault(a.sport) }));
    setTouched(true);
    setErrors((e) => { if (!e.arena) return e; const n = { ...e }; delete n.arena; return n; });
  };
  const setFormat = (f: DeskFormat) => {
    const allowed = TEAM_COUNTS[f];
    const teams = allowed.includes(draft.teams) ? draft.teams : allowed.reduce((best, n) => (Math.abs(n - draft.teams) < Math.abs(best - draft.teams) ? n : best), allowed[0]!);
    setDraft((d) => ({ ...d, format: f, teams, endDate: f === "league" && d.endDate === d.startDate ? addDays(d.startDate, 35) : d.endDate }));
    setTouched(true);
  };

  const go = (to: number) => {
    setDir(to > step ? 1 : -1);
    setStep(to);
    setFar((f) => Math.max(f, to));
    setErrors({});
    setTouched(true);
    // Back to the top of the page (under the top bar), so the new step starts at its title.
    if (window.scrollY > 0) window.scrollTo({ top: 0, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  };
  const next = () => {
    const e = check(STEPS[step]!, draft);
    const keys = Object.keys(e) as Array<keyof Errors>;
    if (keys.length) {
      setErrors(e);
      if (live.current) live.current.textContent = N.errors.fixFirst(keys.length);
      document.getElementById(FIELD_ID[keys[0]!])?.focus();
      return;
    }
    go(step + 1);
  };
  const reach = okUpTo(draft);

  const save = useOwnerAction(saveTournament, (r, _d, o) => {
    if (o.publish) {
      clearLocalDraft();
      // Offline it is kept here and sent later, so it isn't live yet: say so and open its page instead.
      if (r.queued) {
        ui.showToast(W.states.queued, { tone: "info" });
        router.push(`/m/tournaments/${r.value.id}`);
        return;
      }
      setPublished(r.value.id);
      if (window.scrollY > 0) window.scrollTo({ top: 0, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    } else {
      setId(r.value.id);
      ui.showToast(r.queued ? W.states.queued : N.draftSaved, { tone: r.queued ? "info" : "success" });
    }
  });
  const startOver = () => {
    clearLocalDraft();
    setDraft(blankDraft(ui.arenaId ?? owner.arenas[0]?.id ?? ""));
    setStep(0);
    setId(undefined);
    setErrors({});
    setRestored(false);
    setTouched(false);
    if (sourceId) router.replace("/m/tournaments/new");
  };

  if (published) return <Published id={published} d={draft} owner={owner} />;

  const key = STEPS[step]!;
  const title = sourceId ? N.draftTitle : N.title;
  return (
    <div className={s.page}>
      <PageHead title={title} line={N.keptHere}>
        <Button variant="ghost" size="m" loading={save.isPending && save.variables?.[1].publish === false} onClick={() => save.mutate([draft, { publish: false, id }])}>{N.saveDraft}</Button>
      </PageHead>
      {restored && <Banner tone="info" action={N.startOver} onAction={startOver} onDismiss={() => setRestored(false)} dismissLabel={W.common.close}>{N.restored}</Banner>}

      <div className={s.layout}>
        <nav className={s.rail} aria-label={N.progress}>
          <ol className={s.steps}>
            {STEPS.map((k, i) => {
              const on = i === step;
              const done = i !== step && i < reach && i <= far;
              const open = i <= Math.max(reach, step);
              return (
                <li key={k}>
                  <button type="button" className={cx(s.step, on && s.stepOn)} disabled={!open} aria-current={on ? "step" : undefined} onClick={() => go(i)}>
                    <span className={cx("t-label", s.stepMark, done && s.stepDone, on && s.stepMarkOn)}>{done ? <Icon name="check" size={16} /> : i + 1}</span>
                    <span className="t-body">{N.steps[k]}</span>
                  </button>
                </li>
              );
            })}
          </ol>
        </nav>
        <div className={s.progressBar}>
          <ProgressSteps total={STEPS.length} current={step + 1} label={N.stepOf(step + 1, STEPS.length, N.steps[key])} />
        </div>

        <section className={s.body} aria-labelledby="tn-step-title">
          <div key={key} className={cx(s.stepBody, dir < 0 && s.stepBack)}>
            <h2 id="tn-step-title" className="t-title-m">{key === "review" ? N.review : N.steps[key]}</h2>
            {key === "basics" && <Basics d={draft} set={set} e={errors} owner={owner} onArena={pickArena} />}
            {key === "format" && <FormatStep d={draft} set={set} setFormat={setFormat} e={errors} sport={owner.arenas.find((a) => a.id === draft.arenaId)?.sport} />}
            {key === "fee" && <FeeStep d={draft} set={set} e={errors} />}
            {key === "bracket" && <BracketStep d={draft} />}
            {key === "review" && <Review d={draft} owner={owner} onEdit={go} />}
          </div>
          <p ref={live} className={s.srOnly} aria-live="polite" />
          {save.isError && <Banner tone="warning" action={W.states.retry} onAction={() => save.variables && save.mutate(save.variables)}>{W.states.errorTitle}</Banner>}
          <div className={s.foot}>
            {step > 0 ? <Button variant="ghost" size="m" icon="back" onClick={() => go(step - 1)}>{N.back}</Button> : <span />}
            {key === "review" ? (
              <Button variant="go" size="m" loading={save.isPending && save.variables?.[1].publish === true} onClick={() => save.mutate([draft, { publish: true, id }])}>{N.publish}</Button>
            ) : (
              <Button variant="go" size="m" onClick={next}>{N.next}</Button>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}

const addDays = (ymd: string, n: number) => new Date(Date.parse(`${ymd}T12:00:00Z`) + n * 864e5).toISOString().slice(0, 10);
type Setter = <K extends keyof TournamentDraft>(k: K, v: TournamentDraft[K]) => void;

// ── Step 1: name, arena (its sport comes with it), when
function Basics({ d, set, e, owner, onArena }: { d: TournamentDraft; set: Setter; e: Errors; owner: Owner; onArena: (a: Owner["arenas"][number]) => void }) {
  return (
    <div className={s.fields}>
      <Input id="tn-name" label={N.name} placeholder={N.namePlaceholder} value={d.name} maxLength={40} error={e.name} onChange={(ev) => set("name", ev.target.value)} autoComplete="off" />
      <fieldset className={s.fieldset}>
        <legend className={cx("t-label", sh.secondary)}>{N.arena}</legend>
        <div className={s.choices3} role="radiogroup" aria-label={N.arena} id="tn-arena" tabIndex={-1}>
          {owner.arenas.map((a) => {
            const on = d.arenaId === a.id;
            return (
              <button key={a.id} type="button" role="radio" aria-checked={on} className={cx(s.choice, on && s.choiceOn)} onClick={() => onArena(a)}>
                <span className={s.choiceHead}>
                  <span className="t-body-strong">{a.name}</span>
                  <Tick on={on} />
                </span>
                <span className={cx("t-caption", sh.secondary)}>{en.sport[a.sport]}</span>
              </button>
            );
          })}
        </div>
        {e.arena && <FieldError>{e.arena}</FieldError>}
      </fieldset>
      <div className={s.when}>
        <span className={cx("t-label", sh.secondary, s.whenLabel)}>{N.starts}</span>
        <div className={s.pair}>
          <Input id="tn-start-date" type="date" label={N.date} value={d.startDate} min={addDays(TODAY, 1)} error={e.start} onChange={(ev) => { set("startDate", ev.target.value); if (d.endDate < ev.target.value) set("endDate", ev.target.value); }} />
          <Input id="tn-start-time" type="time" label={N.time} value={d.startTime} step={900} onChange={(ev) => set("startTime", ev.target.value)} />
        </div>
      </div>
      <div className={s.when}>
        <span className={cx("t-label", sh.secondary, s.whenLabel)}>{N.ends}</span>
        <div className={s.pair}>
          <Input id="tn-end-date" type="date" label={N.date} value={d.endDate} min={d.startDate} error={e.end} onChange={(ev) => set("endDate", ev.target.value)} />
          <Input id="tn-end-time" type="time" label={N.time} value={d.endTime} step={900} onChange={(ev) => set("endTime", ev.target.value)} />
        </div>
      </div>
    </div>
  );
}

// ── Step 2: format, teams, squad, rules
function FormatStep({ d, set, setFormat, e, sport }: { d: TournamentDraft; set: Setter; setFormat: (f: DeskFormat) => void; e: Errors; sport?: Sport }) {
  const file = useRef<HTMLInputElement>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const pick = (f: File | undefined) => {
    if (!f) return;
    if (f.type !== "application/pdf" || f.size > 5 * 1024 * 1024) { setFileError(N.errors.file); return; }
    setFileError(null);
    set("rulesFile", { name: f.name, bytes: f.size });
  };
  return (
    <div className={s.fields}>
      <fieldset className={s.fieldset}>
        <legend className={cx("t-label", sh.secondary)}>{N.format}</legend>
        <div className={s.choices3} role="radiogroup" aria-label={N.format}>
          {FORMATS.map((f) => {
            const on = d.format === f;
            return (
              <button key={f} type="button" role="radio" aria-checked={on} className={cx(s.choice, on && s.choiceOn)} onClick={() => setFormat(f)}>
                <span className={s.choiceHead}>
                  <span className="t-body-strong">{D.formats[f]}</span>
                  <Tick on={on} />
                </span>
                <span className={cx("t-caption", sh.secondary)}>{D.formatLines[f]}</span>
              </button>
            );
          })}
        </div>
      </fieldset>
      <div className={s.pair}>
        <Select label={N.teams} value={String(d.teams)} onChange={(v) => set("teams", Number(v))} options={TEAM_COUNTS[d.format].map((n) => ({ value: String(n), label: String(n) }))} />
        <Select label={N.squad} value={String(d.squad)} onChange={(v) => set("squad", Number(v))} options={[...new Set([...squadsFor(sport), d.squad])].sort((x, y) => x - y).map((n) => ({ value: String(n), label: String(n) }))} />
      </div>
      <div className={cx(s.textField, e.rules && s.textFieldInvalid)}>
        <label htmlFor="tn-rules" className={cx("t-label", sh.secondary)}>{N.rules}</label>
        <textarea id="tn-rules" className={cx("t-body", s.textarea)} rows={5} value={d.rules} placeholder={N.rulesPlaceholder} aria-invalid={!!e.rules || undefined} aria-describedby="tn-rules-note" onChange={(ev) => set("rules", ev.target.value)} />
        {e.rules ? <FieldError id="tn-rules-note">{e.rules}</FieldError> : <p id="tn-rules-note" className={cx("t-caption", sh.secondary, s.note)}>{N.rulesHelper}</p>}
      </div>
      <div className={s.upload}>
        <input ref={file} id="tn-file" type="file" accept="application/pdf" className={s.fileInput} onChange={(ev) => { pick(ev.target.files?.[0]); ev.target.value = ""; }} tabIndex={-1} aria-hidden="true" />
        {d.rulesFile ? (
          <span className={s.fileChip}>
            <Icon name="document" size={20} className={sh.secondary} />
            <span className="t-body">{d.rulesFile.name}</span>
            <span className={cx("t-caption", sh.secondary)}>{kb(d.rulesFile.bytes)}</span>
            <IconButton icon="close" label={N.removeFile} tone="plain" onClick={() => set("rulesFile", undefined)} />
          </span>
        ) : (
          <Button variant="secondary" size="s" icon="document" onClick={() => file.current?.click()}>{N.upload}</Button>
        )}
        {fileError && <FieldError>{fileError}</FieldError>}
      </div>
    </div>
  );
}
const kb = (bytes: number) => (bytes >= 1024 * 1024 ? `${(bytes / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`);

// ── Step 3: what a team pays and what the winner takes home; what the owner keeps comes from the API's numbers
function FeeStep({ d, set, e }: { d: TournamentDraft; set: Setter; e: Errors }) {
  const k = toKobo(d.fee);
  const per = k ? feePreview(k) : null;
  return (
    <div className={s.fields}>
      <div className={s.feeField}>
        <Input id="tn-fee" label={N.fee} prefix="₦" inputMode="numeric" placeholder="50,000" value={d.fee} error={e.fee} helper={e.fee ? undefined : N.feeHelper} onChange={(ev) => set("fee", ev.target.value)} autoComplete="off" />
        {d.fee.trim() !== "" && k !== null && (
          <div className={s.keep} aria-live="polite">
            {per ? (
              <>
                <span className="t-body-strong">{N.youGet(naira(per.yours.amount))}</span>
                <span className={cx("t-caption", sh.secondary)}>{N.ifAll(d.teams, naira(per.yours.amount * d.teams))}</span>
              </>
            ) : (
              <span className="t-body-strong">{N.free}</span>
            )}
          </div>
        )}
      </div>
      <Input id="tn-prize" label={N.prize} prefix="₦" inputMode="numeric" placeholder="300,000" value={d.prize} error={e.prize} helper={e.prize ? undefined : N.prizeHelper} onChange={(ev) => set("prize", ev.target.value)} autoComplete="off" />
    </div>
  );
}

// ── Step 4: the shape of the competition before any team is in
function BracketStep({ d }: { d: TournamentDraft }) {
  const shape = useMemo(() => previewShape(d), [d]);
  return (
    <div className={s.fields}>
      {shape.kind === "knockout" && <BracketView rounds={shape.bracket} compact label={N.steps.bracket} />}
      {shape.kind === "league" && (
        <div className={s.league}>
          <span className="t-body-strong">{N.leagueShape(shape.matchdays, shape.games)}</span>
          <div className={s.leagueDay}>
            <span className={cx("t-label", sh.secondary)}>{N.firstMatchday}</span>
            <ul className={s.previewList}>
              {shape.first.map((f) => (
                <li key={f.id} className={s.previewRow}>
                  <span className={cx("t-label", sh.secondary)}>{clock(f.at)}</span>
                  <span className="t-body">{N.team(f.a)}</span>
                  <span className={cx("t-caption", s.vs)}>{D.manage.fixtures.vs}</span>
                  <span className="t-body">{N.team(f.b)}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
      {shape.kind === "groups" && (
        <>
          <span className="t-body-strong">{N.groupsShape(shape.groups.length)}</span>
          <div className={s.groups}>
            {shape.groups.map((g, gi) => (
              <div key={g} className={s.groupCard}>
                <span className="t-label">{D.group(g)}</span>
                <ol className={s.groupSlots}>
                  {Array.from({ length: shape.perGroup }, (_, i) => <li key={i} className={cx("t-body", sh.secondary)}>{N.team(String(gi * shape.perGroup + i + 1))}</li>)}
                </ol>
              </div>
            ))}
          </div>
          <BracketView rounds={shape.bracket} compact label={N.steps.bracket} />
        </>
      )}
      <p className={cx("t-caption", sh.secondary, s.note)}>{N.bracketNote}</p>
    </div>
  );
}

/** "Sat 9 Jan · 9 am to 6 pm" for a one-day tournament, "Sat 9 Jan to Sat 13 Feb" for a longer one. */
function whenOf(d: TournamentDraft) {
  const start = `${d.startDate}T${d.startTime}:00+01:00`;
  const end = `${d.endDate}T${d.endTime}:00+01:00`;
  return d.startDate === d.endDate ? `${day(start)} · ${clock(start)} to ${clock(end)}` : `${day(start)} to ${day(end)}`;
}

// ── Done: it's live at once (no review by ARENA); Share is the next thing to do, its page the one after
function Published({ id, d, owner }: { id: string; d: TournamentDraft; owner: Owner }) {
  const router = useRouter();
  const name = d.name.trim();
  const share = useShare({ id, name });
  const arena = owner.arenas.find((a) => a.id === d.arenaId);
  return (
    <div className={s.page}>
      <PageHead title={name} line={D.line(D.formats[d.format], whenOf(d), arena?.name ?? "")} />
      <Panel className={s.done}>
        <PinMark size={88} status="available" title={W.tournament.status.published} className={s.donePin} />
        <div className={s.doneText}>
          <DeskStatusBadge status="published" />
          <h2 className={cx("t-display-m", s.doneHead)}>{N.done.head}</h2>
          <p className={cx("t-body", sh.secondary, s.doneLine)}>{N.done.line}</p>
          <div className={s.doneActions}>
            <Button variant="go" size="m" icon="share" onClick={() => void share()}>{N.done.share}</Button>
            <Button variant="secondary" size="m" onClick={() => router.push(`/m/tournaments/${id}`)}>{N.done.manage}</Button>
          </div>
        </div>
      </Panel>
    </div>
  );
}

// ── Step 5: everything once, each part with its way back
function Review({ d, owner, onEdit }: { d: TournamentDraft; owner: Owner; onEdit: (step: number) => void }) {
  const arena = owner.arenas.find((a) => a.id === d.arenaId);
  const when = whenOf(d);
  const rules = d.rules.split("\n").map((l) => l.trim()).filter(Boolean);
  const fee = toKobo(d.fee) ?? 0;
  const prize = toKobo(d.prize) ?? 0;
  return (
    <div className={s.fields}>
      <div className={s.review}>
      <ReviewGroup title={N.steps.basics} onEdit={() => onEdit(0)}>
        <ReviewRow label={N.name} value={d.name.trim()} />
        <ReviewRow label={N.arena} value={arena ? `${arena.name} · ${en.sport[arena.sport]}` : ""} />
        <ReviewRow label={N.when} value={when} />
      </ReviewGroup>
      <ReviewGroup title={N.steps.format} onEdit={() => onEdit(1)}>
        <ReviewRow label={N.format} value={`${D.formats[d.format]} · ${d.teams} ${N.teams.toLowerCase()}`} />
        <ReviewRow label={N.squad} value={String(d.squad)} />
        <ReviewRow label={N.rules} value={[N.rulesCount(rules.length), d.rulesFile?.name].filter(Boolean).join(" · ")} />
      </ReviewGroup>
      <ReviewGroup title={N.steps.fee} onEdit={() => onEdit(2)}>
        <ReviewRow label={N.fee} value={fee ? naira(fee) : N.free} />
        <ReviewRow label={N.prize} value={prize ? naira(prize) : N.noPrize} />
      </ReviewGroup>
      </div>
    </div>
  );
}
function ReviewGroup({ title, onEdit, children }: { title: string; onEdit: () => void; children: ReactNode }) {
  return (
    <div className={s.reviewGroup}>
      <div className={s.reviewHead}>
        <h3 className={cx("t-label", sh.secondary)}>{title}</h3>
        <Button variant="ghost" size="s" onClick={onEdit} aria-label={`${N.edit} · ${title}`}>{N.edit}</Button>
      </div>
      <dl className={s.reviewRows}>{children}</dl>
    </div>
  );
}
function ReviewRow({ label, value }: { label: string; value: string }) {
  return (
    <div className={s.reviewRow}>
      <dt className={cx("t-body", sh.secondary)}>{label}</dt>
      <dd className="t-body">{value}</dd>
    </div>
  );
}

function Tick({ on }: { on: boolean }) {
  return <span className={cx(s.tick, on && s.tickOn)} aria-hidden="true">{on && <Icon name="check" size={16} />}</span>;
}
function FieldError({ children, id }: { children: ReactNode; id?: string }) {
  return <p id={id} className={cx("t-caption", s.error)} role="alert"><Icon name="alert" size={16} />{children}</p>;
}

export function TournamentNewSkeleton() {
  return (
    <div className={s.page}>
      <div className={sh.skeleton}><Skeleton width={220} height={30} /><Skeleton width={260} height={20} /></div>
      <div className={s.layout}>
        <div className={s.rail}>{STEPS.map((k) => <Skeleton key={k} height={44} radius="var(--radius-md)" />)}</div>
        <div className={s.body}>
          <Skeleton width={140} height={26} />
          <Skeleton height={76} radius="var(--radius-md)" />
          <Skeleton height={96} radius="var(--radius-lg)" />
          <Skeleton height={76} radius="var(--radius-md)" />
        </div>
      </div>
    </div>
  );
}
