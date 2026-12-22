"use client";
// W03 Add / edit arena, with W04 folded in (docs/14: the arena is the bookable unit, so sport, surface, setting, both
// prices, the buffer and the booking lengths are the arena's own). Stepped, not one long scroll (owner, 22 Dec 12:22):
// a sticky rail of six steps on the left (The basics · Where it is · Photos · Hours and price · Rules and policy ·
// Review), the current step's fields on the right with Back and Continue at its foot. A step is checked before the
// next one opens; a finished step in the rail goes back to it. Under 900 px the rail becomes "Step 2 of 6" and a thin
// bar. The public card as players see it sits under the rail while there is room, and in full on Review. A new arena
// autosaves as a draft and is submitted for review (it becomes Pending); an edit opens every step at once and saves
// with a toast and Undo. A guard against leaving with unsaved changes, and loading · error · offline · not found for an
// edit. Published, a new arena is live at once (owner, 22 Dec 2026, 13:33: nothing an owner creates waits for review):
// "<name> is live", a look at it as players see it and its link to share. Data: ../data-arenas.ts (TODO(api) there).
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useId, useMemo, useRef, useState, type ReactNode } from "react";
import type { Arena, CancellationPreset, PaymentMode } from "@arena/api";
import { en } from "@arena/copy";
import { naira, rating, time, timeRange } from "@arena/format";
import { AMENITY_ICON, SPORT_ICON } from "@arena/icons";
import { AREAS, type ArenaAvailability } from "@arena/mocks";
import { ArenaCardSkeleton, Button, Chip, EmptyState, Icon, Input, Rows, SegmentedControl, Skeleton, StatusBadge, cx } from "@arena/ui-web";
import { errorCode, invalidateMerchant, setListed, undoAction, useAvailability, useOwner, useOwnerAction, useOwnerArenas, usePolicies, type ArenaListingStatus } from "../data";
import {
  AMENITIES, BUFFERS, DESCRIPTION_MAX, LONGEST, NAME_MAX, PRICE_MIN, SHORTEST, SPORTS, SURFACES,
  arenaLink, blankValues, centreOf, clearDraft, publishArena, removeArena, restoreDraft, saveArena, saveDraft, savedDraft, useArenaForEdit,
  useFutureBookings, venueTemplate, type ArenaValues, type DraftPhoto,
} from "../data-arenas";
import { PageHead, Panel, QueryState, Select, liftClass } from "../shared";
import { useMerchantNow, useMerchantUi } from "../ui";
import { arenaShare, openShare } from "../share";
import { Dialog, useLeaveGuard } from "./ArenaFormDialog";
import { PinPicker } from "./ArenaFormMap";
import { Photos } from "./ArenaFormPhotos";
import s from "./arenaForm.module.css";

const W = en.merchantWeb;
const E = W.arenaEdit;
const AUTOSAVE_MS = 1200;
const LISTING: Record<ArenaListingStatus, "available" | "closed"> = { active: "available", suspended: "closed" };

type Field = "name" | "description" | "address" | "area" | "photos" | "priceWeekday" | "priceWeekend";
const STEPS = ["basics", "place", "photos", "price", "rules", "review"] as const;
type StepKey = (typeof STEPS)[number];
const LAST = STEPS.length - 1;
/** The fields each step checks before the next one opens. */
const STEP_FIELDS: Record<StepKey, Field[]> = {
  basics: ["name", "description"], place: ["address", "area"], photos: ["photos"], price: ["priceWeekday", "priceWeekend"], rules: [], review: [],
};
type StepStatus = "current" | "done" | "error" | "todo";
const STEP_CLASS: Record<StepStatus, string | undefined> = { current: s.stepCurrent, done: s.stepDone, error: s.stepError, todo: undefined };
const firstBadIn = (e: Partial<Record<Field, string>>, from = 0, to = LAST) => {
  for (let i = from; i < to; i++) if (STEP_FIELDS[STEPS[i]!].some((f) => e[f])) return i;
  return -1;
};
const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const TARGET: Record<Field, string> = { name: "af-name", description: "af-description", address: "af-address", area: "af-area", photos: "af-photos", priceWeekday: "af-weekday", priceWeekend: "af-weekend" };
type DraftState = "idle" | "saving" | "saved" | "queued" | "failed";

function validate(v: ArenaValues): Partial<Record<Field, string>> {
  const e: Partial<Record<Field, string>> = {};
  const name = v.name.trim();
  if (!name) e.name = E.errors.name;
  else if (name.length > NAME_MAX) e.name = E.errors.nameLong;
  if (v.description.trim().length > DESCRIPTION_MAX) e.description = E.errors.description;
  if (!v.address.trim()) e.address = E.errors.address;
  if (!v.area) e.area = E.errors.area;
  if (v.photos.some((p) => p.state === "uploading")) e.photos = E.errors.uploading;
  else if (!v.photos.some((p) => p.state === "ready")) e.photos = E.errors.photo;
  if (v.priceWeekday < PRICE_MIN) e.priceWeekday = E.errors.weekday(naira(PRICE_MIN));
  if (v.priceWeekend < PRICE_MIN) e.priceWeekend = E.errors.weekend(naira(PRICE_MIN));
  return e;
}
/** What counts as a change: every field, and the photos that finished uploading, in order. */
const snap = (v: ArenaValues) => JSON.stringify({ ...v, photos: v.photos.filter((p) => p.state === "ready").map((p) => p.id) });
const BLANK = snap(blankValues());

function focusField(f: Field) {
  const el = document.getElementById(TARGET[f]);
  const target = el?.matches("input, textarea, select, button") ? el : el?.querySelector<HTMLElement>("[data-focus], input, textarea, select, button");
  if (!target) return;
  target.scrollIntoView({ block: "center", behavior: reduced() ? "auto" : "smooth" });
  target.focus({ preventScroll: true });
}

/** `/m/arenas/new` without an id; `/m/arenas/[id]` with one. A new arena published from this browser edits at
 * `/m/arenas/new?edit=<id>`: the static export only builds pages for the fixtures' ids (see the [id] route's TODO). */
export function ArenaForm({ id }: { id?: string }) {
  return id ? <EditArena id={id} /> : <NewOrPublished />;
}
function NewOrPublished() {
  const edit = useSearchParams().get("edit");
  return edit ? <EditArena id={edit} /> : <NewArena />;
}

// ── New: a saved draft comes back; `?from=<arena>` starts with that venue's details (docs/14).
interface Boot { key: number; values: ArenaValues; restored: boolean; copied: string | null }
function bootNew(from: string | null, key = 0): Boot {
  const t = from ? venueTemplate(from) : null;
  if (t) return { key, values: { ...blankValues(), ...t.values }, restored: false, copied: t.venue };
  const d = savedDraft();
  return d ? { key, values: d, restored: true, copied: null } : { key, values: blankValues(), restored: false, copied: null };
}

function NewArena() {
  const params = useSearchParams();
  const [boot, setBoot] = useState(() => bootNew(params.get("from")));
  const restart = (values: ArenaValues, copied: string | null = null) => setBoot((b) => ({ key: b.key + 1, values, restored: false, copied }));
  return <Body key={boot.key} mode="new" initial={boot.values} restored={boot.restored} copied={boot.copied} onRestart={restart} startAt={params.get("step")} />;
}

// ── Edit: loading · error · offline through QueryState; not found gets its own way back.
function EditArena({ id }: { id: string }) {
  const q = useArenaForEdit(id);
  const startAt = useSearchParams().get("step");
  if (q.data === undefined && q.isError && errorCode(q.error) === "not_found") return <NotFound />;
  const state = (
    <QueryState q={q} skeleton={<FormSkeleton />}>
      {(data) => <Body key={data.id} mode="edit" id={data.id} initial={data.values} rating={data.rating} startAt={startAt} />}
    </QueryState>
  );
  // Offline or failed with nothing to show: keep the way back to the list above the retry.
  return q.data === undefined && q.isError ? <div className={s.page}><BackLink />{state}</div> : state;
}

function Body({ mode, id, initial, rating: stars, restored = false, copied = null, onRestart, startAt = null }: {
  mode: "new" | "edit"; id?: string; initial: ArenaValues; rating?: Arena["rating"]; restored?: boolean; copied?: string | null;
  onRestart?: (values: ArenaValues, copied?: string | null) => void;
  /** `?step=price` opens that step (an edit: any step; a new arena: only as far as it has got). */
  startAt?: string | null;
}) {
  const ui = useMerchantUi();
  const router = useRouter();
  const now = useMerchantNow();
  const owner = useOwner();
  const listings = useOwnerArenas();
  const [values, setValues] = useState(initial);
  const [baseline, setBaseline] = useState(initial);
  const [savedSnap, setSavedSnap] = useState(() => (restored ? snap(initial) : BLANK));
  const [centre, setCentre] = useState(initial.location);
  const [touched, setTouched] = useState<ReadonlySet<Field>>(new Set());
  const [attempted, setAttempted] = useState(false);
  const [draft, setDraft] = useState<DraftState>(restored ? "saved" : "idle");
  const [offerUsed, setOfferUsed] = useState(false);
  const [sent, setSent] = useState<ArenaValues | null>(null);
  const [link, setLink] = useState("");
  const [removing, setRemoving] = useState(false);
  // How far a new arena has got; a restored draft or a copied venue picks up at its first unfinished step.
  const [reached, setReached] = useState(() => {
    if (mode === "edit") return LAST;
    if (!restored && !copied) return 0;
    const bad = firstBadIn(validate(initial));
    return bad < 0 ? LAST : bad;
  });
  const [step, setStep] = useState(() => Math.min(Math.max(0, STEPS.indexOf(startAt as StepKey)), reached));
  const [shown, setShown] = useState<ReadonlySet<number>>(new Set());
  const panelRef = useRef<HTMLFormElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const focusNext = useRef<Field | "title" | null>(null);

  const set = <K extends keyof ArenaValues>(k: K, v: ArenaValues[K]) => setValues((x) => ({ ...x, [k]: v }));
  const setPhotos = (fn: (list: DraftPhoto[]) => DraftPhoto[]) => setValues((x) => ({ ...x, photos: fn(x.photos) }));
  const errors = useMemo(() => validate(values), [values]);
  const err = (f: Field) => (attempted || touched.has(f) || shown.has(STEPS.findIndex((k) => STEP_FIELDS[k].includes(f))) ? errors[f] : undefined);
  // Examples help a blank form; on an existing arena an emptied field should look empty.
  const example = (text: string) => (mode === "new" ? text : undefined);
  const blur = (f: Field) => () => setTouched((t) => (t.has(f) ? t : new Set(t).add(f)));
  const current = snap(values);
  const uploading = values.photos.some((p) => p.state === "uploading");
  const dirty = mode === "edit" ? current !== snap(baseline) : current !== savedSnap;
  const guard = useLeaveGuard((dirty || uploading) && !sent);
  const listing = listings.data?.find((a) => a.id === id);

  // A new arena saves itself as a draft a moment after the owner stops typing.
  useEffect(() => {
    if (mode !== "new" || sent || current === savedSnap || current === BLANK) return;
    const t = setTimeout(() => {
      setDraft("saving");
      saveDraft(values).then((r) => { setSavedSnap(current); setDraft(r.queued ? "queued" : "saved"); }, () => setDraft("failed"));
    }, AUTOSAVE_MS);
    return () => clearTimeout(t);
  }, [mode, sent, current, savedSnap, values]);

  // A new step: bring the panel's top into view and move focus to its title (or to the field that needs a fix).
  useEffect(() => {
    const f = focusNext.current;
    focusNext.current = null;
    if (!f) return;
    if (f !== "title") return focusField(f);
    const panel = panelRef.current;
    // Under the top bar counts as out of sight (a shorter step can leave the page scrolled past its top).
    if (panel && panel.getBoundingClientRect().top < parseFloat(getComputedStyle(panel).scrollMarginTop)) panel.scrollIntoView({ block: "start", behavior: reduced() ? "auto" : "smooth" });
    titleRef.current?.focus({ preventScroll: true });
  }, [step]);

  const fail = () => ui.showToast(E.saveFailed, { tone: "error" });
  const draftNow = useOwnerAction(saveDraft, (r, v) => { setSavedSnap(snap(v)); setDraft(r.queued ? "queued" : "saved"); ui.showToast(r.queued ? W.states.queued : E.draft.saved, { tone: r.queued ? "info" : "success" }); }, () => { setDraft("failed"); fail(); });
  const submit = useOwnerAction(publishArena, (r, v) => {
    setSent(v);
    setLink(arenaLink(r.slug));
    if (r.queued) ui.showToast(W.states.queued, { tone: "info" });
    else ui.hideToast();
    window.scrollTo({ top: 0, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }, fail);
  const save = useOwnerAction(saveArena, (r, arenaId, v) => {
    const prev = baseline;
    setBaseline(v);
    setTouched(new Set());
    setAttempted(false);
    setShown(new Set());
    ui.showToast(r.queued ? W.states.queued : E.saved(v.name.trim()), {
      tone: r.queued ? "info" : "success",
      undo: () => { setValues(prev); setBaseline(prev); void saveArena(arenaId, prev).then(() => invalidateMerchant()); },
    });
  }, fail);
  const hide = useOwnerAction(setListed, (_r, ids) => { setRemoving(false); ui.showToast(E.remove.hidden(baseline.name), { undo: undoAction(setListed, ids, true) }); }, fail);
  const remove = useOwnerAction(removeArena, () => { setRemoving(false); ui.showToast(E.remove.removed(baseline.name)); guard.leaveTo("/m/arenas"); }, fail);
  const future = useFutureBookings(removing && id ? id : null, now);

  /** Show step i's errors and take the owner to the first of them. */
  const reveal = (i: number) => {
    setShown((x) => new Set(x).add(i));
    const f = STEP_FIELDS[STEPS[i]!].find((x) => errors[x]);
    if (i === step) { if (f) focusField(f); return; }
    focusNext.current = f ?? "title";
    setStep(i);
  };
  const goTo = (to: number) => {
    if (to === step || to < 0 || to > LAST) return;
    // A new arena opens a step only once every step before it is right; an edit moves freely.
    const bad = mode === "new" && to > step ? firstBadIn(errors, step, to) : -1;
    if (bad >= 0) return reveal(bad);
    focusNext.current = "title";
    ui.hideToast(); // moving on accepts the last change; its Undo would land on a step that's out of sight
    setStep(to);
    setReached((r) => Math.max(r, to));
  };
  const check = () => {
    setAttempted(true);
    const bad = firstBadIn(errors);
    if (bad >= 0) reveal(bad);
    return bad < 0;
  };
  const onSubmit = () => { if (check()) submit.mutate([values]); };
  const onSave = () => { if (id && check()) save.mutate([id, values]); };
  const onDiscard = () => {
    const was = values;
    setValues(baseline);
    setCentre(baseline.location);
    setTouched(new Set());
    setAttempted(false);
    setShown(new Set());
    ui.showToast(E.discarded, { tone: "info", undo: () => setValues(was) });
  };
  const onArea = (area: string) => {
    if (mode === "new") { const c = centreOf(area); setCentre(c); setValues((x) => ({ ...x, area, location: { ...c } })); }
    else set("area", area);
  };
  const copyVenue = () => {
    const t = venueTemplate(owner.data?.arenas[0]?.id);
    if (!t) return;
    const was = values;
    const wasCentre = centre;
    setValues((x) => ({ ...x, ...t.values }));
    setCentre(t.values.location ?? centre);
    setOfferUsed(true);
    ui.showToast(E.copied(t.venue), { tone: "info", undo: () => { setValues(was); setCentre(wasCentre); setOfferUsed(false); } });
    requestAnimationFrame(() => document.getElementById("af-name")?.focus());
  };
  const startOver = () => {
    const was = values;
    void clearDraft();
    onRestart?.(blankValues());
    ui.showToast(E.draftCleared, { tone: "info", undo: () => { void restoreDraft(was); onRestart?.(was); } });
  };

  if (sent) {
    return (
      <Sent
        values={sent}
        link={link}
        onBack={() => router.push("/m/arenas")}
        onAnother={() => {
          // docs/14: another arena at this venue starts with its details; only the name, description and photos are new.
          const { venueName, address, area, location, amenities, indoor, sport, surface, priceWeekday, priceWeekend, bufferMinutes, minMinutes, maxMinutes, paymentMode, cancellationPreset } = sent;
          const next = { ...blankValues(), venueName, address, area, amenities, indoor, sport, surface, priceWeekday, priceWeekend, bufferMinutes, minMinutes, maxMinutes, paymentMode, cancellationPreset, location: { lat: location.lat + 0.0004, lng: location.lng + 0.0004 } };
          onRestart?.(next, venueName.trim() || sent.name.trim());
        }}
      />
    );
  }

  const offer = mode === "new" && !restored && !copied && !offerUsed && !!owner.data?.arenas.length;
  const venue = owner.data?.venue ?? "";
  const key = STEPS[step]!;
  const last = step === LAST;
  const copyOf = (k: StepKey) => (k === "review" && mode === "edit" ? E.reviewEdit : E.steps[k]);
  const badCount = (i: number) => STEP_FIELDS[STEPS[i]!].filter((f) => errors[f]).length;
  const status = (i: number): StepStatus => {
    if (i === step) return "current";
    if (i === LAST) return "todo";
    if (badCount(i) > 0 && (attempted || shown.has(i) || i < reached)) return "error";
    return mode === "edit" || i < reached ? "done" : "todo";
  };
  const openHours = () => { if (id) { ui.setArenaId(id); guard.go("/m/availability"); } };
  const openPolicies = () => { if (id) { ui.setArenaId(id); guard.go("/m/policies"); } };

  return (
    <div className={s.page}>
      <BackLink />
      <PageHead
        title={mode === "new" ? E.newTitle : E.editTitle(baseline.name)}
        line={mode === "edit" ? (
          <span className={s.headLine}>
            {listing && <StatusBadge status={LISTING[listing.listingStatus]} pulse={false}>{E.status[listing.listingStatus]}</StatusBadge>}
            <span>{[baseline.venueName, baseline.area].filter(Boolean).join(" · ")}</span>
          </span>
        ) : undefined}
      >
        {mode === "edit" && id && <Button variant="secondary" size="m" icon="plus" onClick={() => guard.go(`/m/arenas/new?from=${id}`)}>{E.addHere}</Button>}
      </PageHead>

      {mode === "new" && restored && (
        <div className={s.notice}>
          <span className={cx("t-body", s.noticeText)}><Icon name="document" size={20} className={s.secondary} />{E.draftBack}</span>
          <Button variant="ghost" size="s" onClick={startOver}>{E.startOver}</Button>
        </div>
      )}
      {mode === "new" && copied && (
        <div className={s.notice}>
          <span className={cx("t-body", s.noticeText)}><Icon name="check" size={20} className={s.secondary} />{E.copied(copied)}</span>
        </div>
      )}

      <div className={s.stepper}>
        <div className={s.railCol}>
          <nav className={s.rail} aria-label={E.stepsLabel}>
            <ol className={s.steps}>
              {STEPS.map((k, i) => {
                const st = status(i);
                const open = i !== step && (mode === "edit" || i <= reached);
                return (
                  <li key={k} className={cx(s.stepItem, i < LAST && s.stepJoin)}>
                    <button
                      type="button"
                      className={cx(s.step, STEP_CLASS[st])}
                      aria-current={i === step ? "step" : undefined}
                      disabled={!open && i !== step}
                      onClick={() => goTo(i)}
                    >
                      <span className={cx("t-label", "tnum", s.marker)} aria-hidden="true">
                        {st === "done" ? <Icon name="check" size={16} /> : st === "error" ? <Icon name="alert" size={16} /> : i + 1}
                      </span>
                      <span className={s.stepText}>
                        <span className={cx("t-label", s.stepName)}>{copyOf(k).title}</span>
                        <span className={cx("t-caption", s.stepLine)}>{st === "error" ? E.toFix(badCount(i)) : copyOf(k).line}</span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ol>
            {mode === "new" && draft !== "idle" && (
              <div className={s.railFoot}><DraftLine state={draft} onRetry={() => draftNow.mutate([values])} /></div>
            )}
            {mode === "edit" && dirty && (
              <div className={s.railFoot}>
                <span className={cx("t-caption", s.secondary)}>{E.unsaved}</span>
                <Button variant="ghost" size="s" onClick={onDiscard}>{E.discard}</Button>
              </div>
            )}
          </nav>
          {key !== "review" && (
            <aside className={s.railPreview} aria-label={E.preview}>
              <span className={cx("t-label", s.secondary)}>{E.preview}</span>
              <PreviewCard values={values} stars={stars} />
            </aside>
          )}
        </div>

        <form
          ref={panelRef}
          className={s.stepForm}
          noValidate
          aria-labelledby="af-step-title"
          onSubmit={(e) => {
            e.preventDefault();
            if (mode === "edit") { if (dirty) onSave(); }
            else if (last) onSubmit();
            else goTo(step + 1);
          }}
        >
          <div className={s.compact}>
            <span className="t-label">{E.stepOf(step + 1, STEPS.length)} · {copyOf(key).title}</span>
            <span className={s.progress} aria-hidden="true">
              <span className={s.progressOn} style={{ transform: `scaleX(${(step + 1) / STEPS.length})` }} />
            </span>
          </div>
          <Panel className={s.stepPanel}>
            <div className={s.stepHead}>
              <h2 id="af-step-title" ref={titleRef} tabIndex={-1} className={cx("t-title-m", s.stepTitle)}>{copyOf(key).title}</h2>
              {key === "photos" && <span className={cx("t-caption", s.secondary)}>{E.photosNote}</span>}
              {key === "basics" && offer && <Button variant="secondary" size="s" onClick={copyVenue}>{E.copyFrom(venue)}</Button>}
            </div>

            <div key={key} className={cx(liftClass, s.stepBody)}>
              {key === "basics" && (
                <>
                  <div className={s.pair}>
                    <Input id="af-name" label={E.name} placeholder={example(E.namePlaceholder)} value={values.name} autoComplete="off" onChange={(e) => set("name", e.target.value)} onBlur={blur("name")} error={err("name")} />
                    <Input label={E.venue} value={values.venueName} autoComplete="off" helper={E.venueHelper} onChange={(e) => set("venueName", e.target.value)} />
                  </div>
                  <TextArea id="af-description" label={E.description} placeholder={example(E.descriptionPlaceholder) ?? ""} value={values.description} max={DESCRIPTION_MAX} onChange={(v) => set("description", v)} onBlur={blur("description")} error={err("description")} />
                  <Group label={E.sport}>
                    <div className={s.chips} role="radiogroup" aria-label={E.sport}>
                      {SPORTS.map((sp) => (
                        <Chip key={sp} role="radio" aria-checked={values.sport === sp} aria-pressed={undefined} selected={values.sport === sp} icon={SPORT_ICON[sp]}
                          onClick={() => setValues((x) => ({ ...x, sport: sp, surface: SURFACES[sp].includes(x.surface) ? x.surface : SURFACES[sp][0]! }))}>
                          {en.sport[sp]}
                        </Chip>
                      ))}
                    </div>
                  </Group>
                  <div className={s.pair}>
                    <Select label={E.surface} value={values.surface} onChange={(v) => set("surface", v as ArenaValues["surface"])} options={SURFACES[values.sport].map((x) => ({ value: x, label: E.surfaces[x] }))} />
                    <Group label={E.setting}>
                      <SegmentedControl label={E.setting} value={values.indoor ? "indoor" : "outdoor"} onChange={(v) => set("indoor", v === "indoor")} options={[{ value: "outdoor", label: E.outdoor }, { value: "indoor", label: E.indoor }]} />
                    </Group>
                  </div>
                </>
              )}

              {key === "place" && (
                <>
                  <div className={s.addressRow}>
                    <Input id="af-address" label={E.address} placeholder={example(E.addressPlaceholder)} value={values.address} autoComplete="street-address" onChange={(e) => set("address", e.target.value)} onBlur={blur("address")} error={err("address")} />
                    <div id="af-area" className={s.areaField}>
                      <Select label={E.area} value={values.area} onChange={(v) => { onArea(v); setTouched((t) => new Set(t).add("area")); }} options={[{ value: "", label: E.areaPick }, ...AREAS.map((a) => ({ value: a, label: a }))]} />
                      {err("area") && <p className={cx("t-caption", s.error)} role="alert"><Icon name="alert" size={16} />{err("area")}</p>}
                    </div>
                  </div>
                  <PinPicker id="af-pin" centre={centre} value={values.location} sport={values.sport} onChange={(v) => set("location", v)} />
                  <Group label={E.amenities}>
                    <div className={s.chips}>
                      {AMENITIES.map((am) => {
                        const on = values.amenities.includes(am);
                        return (
                          <Chip key={am} selected={on} icon={AMENITY_ICON[am]} onClick={() => setValues((x) => ({ ...x, amenities: on ? x.amenities.filter((a) => a !== am) : [...x.amenities, am] }))}>
                            {en.amenity[am]}
                          </Chip>
                        );
                      })}
                    </div>
                  </Group>
                </>
              )}

              {key === "photos" && (
                <Photos id="af-photos" photos={values.photos} setPhotos={setPhotos} name={values.name.trim()} error={err("photos")} />
              )}

              {key === "price" && (
                <>
                  <SubGroup title={E.groups.price}>
                    <div className={s.pair}>
                      <PriceInput id="af-weekday" label={E.weekday} helper={E.weekdayNote} value={values.priceWeekday} onChange={(v) => set("priceWeekday", v)} onBlur={blur("priceWeekday")} error={err("priceWeekday")} />
                      <PriceInput id="af-weekend" label={E.weekend} helper={E.weekendNote} value={values.priceWeekend} onChange={(v) => set("priceWeekend", v)} onBlur={blur("priceWeekend")} error={err("priceWeekend")} />
                    </div>
                  </SubGroup>
                  <SubGroup title={E.groups.hours}>
                    {mode === "edit" && id ? (
                      <Hours arenaId={id} onOpen={openHours} />
                    ) : (
                      <div className={s.hoursNew}>
                        <span className="t-body">{E.hoursNew}</span>
                        <span className={cx("t-caption", s.secondary)}>{E.hoursLater}</span>
                      </div>
                    )}
                  </SubGroup>
                </>
              )}

              {key === "rules" && (
                <>
                  <SubGroup title={E.groups.bookings}>
                    <Group label={E.buffer} note={E.bufferNote}>
                      <SegmentedControl label={E.buffer} value={String(values.bufferMinutes)} onChange={(v) => set("bufferMinutes", Number(v))} options={BUFFERS.map((b) => ({ value: String(b), label: b ? E.mins(b) : E.none }))} />
                    </Group>
                    <div className={s.pair}>
                      <Select label={E.shortest} value={String(values.minMinutes)} onChange={(v) => { const m = Number(v); setValues((x) => ({ ...x, minMinutes: m, maxMinutes: Math.max(m, x.maxMinutes) })); }} options={SHORTEST.map((m) => ({ value: String(m), label: E.duration(m) }))} />
                      <Select label={E.longest} value={String(values.maxMinutes)} onChange={(v) => set("maxMinutes", Number(v))} options={LONGEST.filter((m) => m >= values.minMinutes).map((m) => ({ value: String(m), label: E.duration(m) }))} />
                    </div>
                  </SubGroup>
                  <SubGroup title={E.groups.policy}>
                    {mode === "edit" && id ? (
                      <PolicySummary arenaId={id} onOpen={openPolicies} />
                    ) : (
                      <>
                        <Group label={E.payment} note={E.paymentLine[values.paymentMode]}>
                          <SegmentedControl label={E.payment} value={values.paymentMode} onChange={(v) => set("paymentMode", v as PaymentMode)} options={[{ value: "prepay", label: W.policies.prepay.title }, { value: "pay_at_venue", label: W.policies.venue.title }]} />
                        </Group>
                        <Group label={E.cancellation} note={en.policy[values.cancellationPreset]}>
                          <SegmentedControl label={E.cancellation} value={values.cancellationPreset} onChange={(v) => set("cancellationPreset", v as CancellationPreset)} options={(["flexible", "moderate", "strict"] as const).map((p) => ({ value: p, label: en.policyName[p] }))} />
                        </Group>
                        <span className={cx("t-caption", s.secondary)}>{E.policyLater}</span>
                      </>
                    )}
                  </SubGroup>
                </>
              )}

              {key === "review" && (
                <div className={s.review}>
                  <Review values={values} errors={errors} mode={mode} onOpen={goTo} />
                  <aside className={s.reviewSide} aria-label={E.preview}>
                    <span className={cx("t-label", s.secondary)}>{E.preview}</span>
                    <PreviewCard values={values} stars={stars} />
                  </aside>
                  {mode === "edit" && (
                    <div className={s.removeRow}>
                      <Button variant="ghost" size="m" icon="trash" className={s.dangerText} onClick={() => setRemoving(true)}>{E.removeArena}</Button>
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className={s.foot}>
              <div>
                {step > 0 && <Button variant="ghost" size="m" icon="back" onClick={() => goTo(step - 1)}>{E.stepBack}</Button>}
              </div>
              <div className={s.footEnd}>
                {mode === "new" ? (
                  <>
                    <Button variant="ghost" size="m" loading={draftNow.isPending} onClick={() => draftNow.mutate([values])}>{E.saveDraft}</Button>
                    <Button type="submit" variant="go" size="m" loading={last && submit.isPending}>{last ? E.submit : E.next}</Button>
                  </>
                ) : (
                  <>
                    {!last && <Button variant="secondary" size="m" onClick={() => goTo(step + 1)}>{E.next}</Button>}
                    <Button id="af-save" type="submit" variant="go" size="m" loading={save.isPending} disabled={!dirty} reason={dirty ? undefined : E.nothingChanged}>{E.save}</Button>
                  </>
                )}
              </div>
            </div>
          </Panel>
        </form>
      </div>

      <Dialog
        open={guard.pending !== null}
        title={E.leave.title}
        onClose={guard.stay}
        actions={
          <>
            <Button variant="danger" size="m" onClick={guard.leave}>{E.leave.go}</Button>
            <Button variant="secondary" size="m" onClick={guard.stay} data-autofocus>{E.leave.stay}</Button>
          </>
        }
      >
        {uploading ? E.leave.uploading : mode === "edit" ? E.leave.edit(baseline.name) : E.leave.draft}
      </Dialog>

      {mode === "edit" && id && (
        <Dialog
          open={removing}
          title={E.remove.title(baseline.name)}
          onClose={() => setRemoving(false)}
          actions={
            future.data === undefined ? (
              <Button variant="secondary" size="m" onClick={() => setRemoving(false)} data-autofocus>{E.remove.keep}</Button>
            ) : future.data > 0 ? (
              <>
                <Button variant="ghost" size="m" onClick={() => setRemoving(false)}>{E.remove.keep}</Button>
                <Button variant="secondary" size="m" loading={hide.isPending} onClick={() => hide.mutate([[id], false])} data-autofocus>{E.remove.hide}</Button>
              </>
            ) : (
              <>
                <Button variant="secondary" size="m" onClick={() => setRemoving(false)} data-autofocus>{E.remove.keep}</Button>
                <Button variant="danger" size="m" loading={remove.isPending} onClick={() => remove.mutate([id])}>{E.remove.confirm}</Button>
              </>
            )
          }
        >
          {future.data === undefined ? (future.isError ? <span className={s.errorText}>{E.saveFailed}</span> : <Skeleton width="100%" height={44} />) : future.data > 0 ? E.remove.ahead(baseline.name, future.data) : E.remove.none}
        </Dialog>
      )}
    </div>
  );
}

// ── Pieces

/** A quiet heading over one group of a step's fields; groups after the first sit under a divider. */
function SubGroup({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className={s.subGroup}>
      <h3 className={cx("t-body-strong", s.subTitle)}>{title}</h3>
      <div className={s.subFields}>{children}</div>
    </section>
  );
}

/** Review: each step in a line or two, with Change (or Fix, in red, when something is missing). */
function Review({ values: v, errors, mode, onOpen }: { values: ArenaValues; errors: Partial<Record<Field, string>>; mode: "new" | "edit"; onOpen: (step: number) => void }) {
  const dot = (...xs: (string | false | undefined)[]) => xs.filter(Boolean).join(" · ");
  const ready = v.photos.filter((p) => p.state === "ready");
  const lines: Record<Exclude<StepKey, "review">, ReactNode[]> = {
    basics: [dot(v.name.trim(), v.venueName.trim()), dot(en.sport[v.sport], E.surfaces[v.surface], v.indoor ? E.indoor : E.outdoor), v.description.trim() && <span className={cx(s.secondary, s.clamp)}>{v.description.trim()}</span>],
    place: [v.area && v.address.includes(v.area) ? v.address.trim() : dot(v.address.trim(), v.area), v.amenities.length > 0 && <span className={s.secondary}>{v.amenities.map((a) => en.amenity[a]).join(" · ")}</span>],
    photos: ready.length > 0 && [
      <span key="t" className={s.thumbs}>
        {/* eslint-disable-next-line @next/next/no-img-element -- local object URLs and fixture photos */}
        {ready.slice(0, 5).map((p) => <img key={p.id} className={s.thumb} src={p.url} alt="" />)}
      </span>,
      E.review.photos(ready.length),
    ] || [],
    price: [v.priceWeekday && v.priceWeekend ? E.review.prices(naira(v.priceWeekday), naira(v.priceWeekend)) : "", <span key="h" className={s.secondary}>{mode === "new" ? E.review.hoursNew : E.review.hoursEdit}</span>],
    rules: [dot(E.review.buffer(v.bufferMinutes), E.review.lengths(E.duration(v.minMinutes), E.duration(v.maxMinutes))), mode === "new" && <span className={s.secondary}>{dot(v.paymentMode === "prepay" ? W.policies.prepay.title : W.policies.venue.title, en.policyName[v.cancellationPreset])}</span>],
  };
  return (
    <Rows pad={20} className={s.reviewRows}>
      {STEPS.slice(0, LAST).map((k, i) => {
        const bad = STEP_FIELDS[k].map((f) => errors[f]).filter(Boolean);
        return (
          <div key={k} className={s.reviewRow}>
            <div className={s.reviewText}>
              <span className={cx("t-label", s.secondary)}>{E.steps[k].title}</span>
              {lines[k as Exclude<StepKey, "review">].filter(Boolean).map((l, j) => <span key={j} className="t-body">{l}</span>)}
              {bad.map((m) => <span key={m} className={cx("t-caption", s.error)}><Icon name="alert" size={16} />{m}</span>)}
            </div>
            <Button variant={bad.length ? "secondary" : "ghost"} size="s" onClick={() => onOpen(i)}>{bad.length ? E.fix : E.change}</Button>
          </div>
        );
      })}
    </Rows>
  );
}

/** Payment and refunds belong to Policies (W06, with its change log); an edit shows them and links there. */
function PolicySummary({ arenaId, onOpen }: { arenaId: string; onOpen: () => void }) {
  const q = usePolicies();
  const p = q.data?.byArena[arenaId];
  return (
    <div className={s.hours}>
      {q.isPending ? (
        <div className={s.hoursSkeleton}><Skeleton width="60%" height={20} /><Skeleton width="45%" height={20} /></div>
      ) : p ? (
        <dl className={s.hoursList}>
          <div className={s.hoursRow}>
            <dt className={cx("t-body", s.secondary)}>{E.payment}</dt>
            <dd className="t-body">{p.paymentMode === "prepay" ? W.policies.prepay.title : W.policies.venue.title}</dd>
          </div>
          <div className={s.hoursRow}>
            <dt className={cx("t-body", s.secondary)}>{E.cancellation}</dt>
            <dd className="t-body">{en.policyName[p.cancellationPreset]} · <span className={s.secondary}>{en.policy[p.cancellationPreset]}</span></dd>
          </div>
        </dl>
      ) : (
        <span className={cx("t-body", s.secondary)}>{E.policyLater}</span>
      )}
      <div>
        <Button variant="secondary" size="m" icon="document" onClick={onOpen}>{E.policyEdit}</Button>
      </div>
    </div>
  );
}

/** A label over a control that isn't a text field (chips, a segmented control), with an optional note beside it. */
function Group({ label, note, children }: { label: string; note?: string; children: ReactNode }) {
  return (
    <div className={s.group}>
      <span className={cx("t-label", s.secondary)}>{label}</span>
      <div className={s.groupRow}>
        {children}
        {note && <span className={cx("t-caption", s.secondary)}>{note}</span>}
      </div>
    </div>
  );
}

function TextArea({ id, label, placeholder, value, max, onChange, onBlur, error }: { id: string; label: string; placeholder: string; value: string; max: number; onChange: (v: string) => void; onBlur: () => void; error?: string }) {
  const note = useId();
  const over = value.trim().length > max;
  return (
    <div className={cx(s.field, error && s.invalid)}>
      <span className={s.labelRow}>
        <label htmlFor={id} className={cx("t-label", s.secondary)}>{label}</label>
        <span className={cx("t-caption", "tnum", over ? s.errorText : s.secondary)}>{E.count(value.trim().length, max)}</span>
      </span>
      <textarea id={id} rows={3} className={cx("t-body", s.textarea)} placeholder={placeholder} value={value} onChange={(e) => onChange(e.target.value)} onBlur={onBlur} aria-invalid={!!error || undefined} aria-describedby={error ? note : undefined} />
      {error && <p id={note} className={cx("t-caption", s.error)} role="alert"><Icon name="alert" size={16} />{error}</p>}
    </div>
  );
}

/** Naira in, kobo out. Digits only; shown with thousands separators. */
function PriceInput({ id, label, helper, value, onChange, onBlur, error }: { id: string; label: string; helper: string; value: number; onChange: (kobo: number) => void; onBlur: () => void; error?: string }) {
  return (
    <Input
      id={id}
      label={label}
      prefix="₦"
      inputMode="numeric"
      autoComplete="off"
      helper={helper}
      error={error}
      value={value ? Math.round(value / 100).toLocaleString("en-NG") : ""}
      onChange={(e) => onChange(Number(e.target.value.replace(/\D/g, "").slice(0, 7) || 0) * 100)}
      onBlur={onBlur}
    />
  );
}

/** The arena's public card as players see it in the feed (ArenaCard's look, read-only), from the form as it stands. */
function PreviewCard({ values, stars }: { values: ArenaValues; stars?: Arena["rating"] }) {
  const cover = values.photos.find((p) => p.state === "ready");
  const name = values.name.trim();
  const venue = values.venueName.trim();
  const prices = [values.priceWeekday, values.priceWeekend].filter((p) => p > 0);
  const from = prices.length ? Math.min(...prices) : 0;
  const title = name ? (venue ? `${name} · ${venue}` : name) : E.previewName;
  return (
    <article className={s.card} aria-label={title} aria-live="polite">
      <div className={s.frame}>
        {cover ? (
          // eslint-disable-next-line @next/next/no-img-element -- local object URLs and fixture photos
          <img key={cover.id} className={s.cardImg} src={cover.url} alt={cover.alt} />
        ) : (
          <div className={s.noPhoto}>
            <svg viewBox="0 0 160 104" aria-hidden="true">
              <path d="M10 4h140a6 6 0 0 1 6 6v84a6 6 0 0 1-6 6H10a6 6 0 0 1-6-6V10a6 6 0 0 1 6-6zM80 4v96M4 34h22v36H4M156 34h-22v36h22" />
              <circle cx="80" cy="52" r="14" />
            </svg>
            <span className={cx("t-caption", s.secondary)}>{en.arena.noPhotos}</span>
          </div>
        )}
      </div>
      <div className={s.cardText}>
        <div className={s.cardTitle}>
          <h3 className={cx("t-title-m", !name && s.placeholder)}>{title}</h3>
          {stars && stars.count > 0 ? (
            <span className={cx("t-label", s.cardRating)} aria-label={en.arena.rating(rating(stars.avg), stars.count)}><Icon name="star" size={16} />{rating(stars.avg)}</span>
          ) : (
            <span className={cx("t-label", s.cardRating)}>{E.fresh}</span>
          )}
        </div>
        <span className={cx("t-caption", s.cardMeta)}>
          <span className={cx(!values.area && s.placeholder)}>{values.area || E.previewArea}</span>
          {" · "}
          {from ? <span className={s.nowrap}><span className={s.cardPrice}>{naira(from)}</span>{en.arena.perHour}</span> : <span className={s.placeholder}>{E.previewPrice}</span>}
        </span>
      </div>
    </article>
  );
}

function DraftLine({ state, onRetry }: { state: DraftState; onRetry: () => void }) {
  return (
    <p className={cx("t-caption", s.draftLine, state === "failed" && s.errorText)} aria-live="polite">
      {state === "saving" && E.draft.saving}
      {state === "saved" && <><Icon name="check" size={16} />{E.draft.saved}</>}
      {state === "queued" && <><Icon name="offline" size={16} />{E.draft.queued}</>}
      {state === "failed" && <><Icon name="alert" size={16} />{E.draft.failed}<Button variant="ghost" size="s" onClick={onRetry}>{E.retry}</Button></>}
    </p>
  );
}

// ── Hours: the week as Availability has it, summarised; changing it happens there.
const DAY = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const WEEK = [1, 2, 3, 4, 5, 6, 0];
const hhmm = (m: number) => (m >= 1440 ? "00:00" : `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`);
const span = (a: number, b: number) => (b >= 1440 ? `${time(hhmm(a))} to ${time("00:00")}` : timeRange(hhmm(a), hhmm(b)));

function hoursRows(av: ArenaAvailability): { days: string; hours: string; blocked?: boolean }[] {
  const per = WEEK.map((d) => av.weekly.filter((h) => h.day === d && h.kind === "open").sort((x, y) => x.start - y.start).map((h) => span(h.start, h.end)).join(" · ") || E.closed);
  const rows: { days: string; hours: string; blocked?: boolean }[] = [];
  let i = 0;
  while (i < 7) {
    let j = i;
    while (j + 1 < 7 && per[j + 1] === per[i]) j++;
    const days = j - i === 6 ? E.everyDay : j === i ? DAY[WEEK[i]!]! : j === i + 1 ? E.dayPair(DAY[WEEK[i]!]!, DAY[WEEK[j]!]!) : E.dayRange(DAY[WEEK[i]!]!, DAY[WEEK[j]!]!);
    rows.push({ days, hours: per[i]! });
    i = j + 1;
  }
  for (const h of av.weekly.filter((x) => x.kind === "blocked").sort((x, y) => WEEK.indexOf(x.day) - WEEK.indexOf(y.day))) {
    rows.push({ days: DAY[h.day]!, hours: `${span(h.start, h.end)}${h.label ? ` · ${h.label}` : ""}`, blocked: true });
  }
  return rows;
}

function Hours({ arenaId, onOpen }: { arenaId: string; onOpen: () => void }) {
  const q = useAvailability();
  const av = q.data?.find((a) => a.arenaId === arenaId);
  return (
    <div className={s.hours}>
      {q.isPending ? (
        <div className={s.hoursSkeleton}><Skeleton width="60%" height={20} /><Skeleton width="45%" height={20} /></div>
      ) : av ? (
        <dl className={s.hoursList}>
          {hoursRows(av).map((r) => (
            <div key={`${r.days}${r.hours}`} className={s.hoursRow}>
              <dt className={cx("t-body", s.secondary)}>{r.days}</dt>
              <dd className={cx("t-body", r.blocked && s.secondary)}>
                {r.blocked && <span className={s.blockedTag}><Icon name="close" size={16} />{E.blockedPlain}</span>}
                {r.hours}
              </dd>
            </div>
          ))}
        </dl>
      ) : (
        <span className={cx("t-body", s.secondary)}>{E.hoursNew}</span>
      )}
      <div>
        <Button variant="secondary" size="m" icon="clock" onClick={onOpen}>{E.hoursEdit}</Button>
      </div>
    </div>
  );
}

// ── Whole-page states

function BackLink() {
  return <Link href="/m/arenas" className={cx("t-label", s.back)}><Icon name="back" size={20} />{E.back}</Link>;
}

/** Published: live at once. One line, a look at it as players see it, its link to share, and the way to the next one. */
function Sent({ values, link, onBack, onAnother }: { values: ArenaValues; link: string; onBack: () => void; onAnother: () => void }) {
  const [viewing, setViewing] = useState(false);
  // Share opens the dialog with the card that goes (features/merchant/share.tsx); the link shown is the one it sends.
  const item = arenaShare({ slug: link.slice(link.lastIndexOf("/") + 1), name: values.name.trim(), area: values.area });
  const share = () => openShare(item);
  return (
    <div className={s.page}>
      <BackLink />
      <div className={s.columns}>
        <Panel className={s.sent}>
          <StatusBadge status="available" pulse={false}>{E.status.active}</StatusBadge>
          <div className={s.sentText}>
            <h1 className="t-title-l">{E.sent.title(values.name.trim())}</h1>
            <p className={cx("t-body", s.secondary)}>{E.sent.line}</p>
            <p className={cx("t-body", s.secondary, s.sentLink)}>{item.url.replace(/^https:\/\//, "").replace(/\/$/, "")}</p>
          </div>
          <div className={s.sentActions}>
            <Button variant="go" size="m" onClick={() => setViewing(true)}>{E.sent.view}</Button>
            <Button variant="secondary" size="m" icon="share" onClick={share}>{E.sent.share}</Button>
          </div>
          <div className={s.sentMore}>
            <Button variant="ghost" size="s" icon="plus" onClick={onAnother}>{E.sent.another}</Button>
            <Button variant="ghost" size="s" onClick={onBack}>{E.sent.back}</Button>
          </div>
        </Panel>
        <aside className={s.side} aria-label={E.preview}>
          <span className={cx("t-label", s.secondary)}>{E.preview}</span>
          <PreviewCard values={values} />
        </aside>
      </div>
      <Dialog open={viewing} title={E.preview} onClose={() => setViewing(false)} actions={<Button variant="secondary" size="m" onClick={() => setViewing(false)} data-autofocus>{E.sent.close}</Button>}>
        <PreviewCard values={values} />
      </Dialog>
    </div>
  );
}

function NotFound() {
  const router = useRouter();
  return (
    <div className={s.page}>
      <BackLink />
      <Panel>
        <EmptyState title={E.notFound.title} body={E.notFound.body} action={E.notFound.back} actionVariant="go" onAction={() => router.push("/m/arenas")} />
      </Panel>
    </div>
  );
}

export function FormSkeleton() {
  return (
    <div className={s.page} aria-hidden="true">
      <Skeleton width={96} height={20} />
      <div className={s.skeletonHead}><Skeleton width={240} height={30} /><Skeleton width={180} height={20} /></div>
      <div className={s.stepper}>
        <div className={s.railCol}>
          <Skeleton height={420} radius="var(--radius-lg)" />
          <div className={s.railPreview}><Skeleton width={140} height={18} /><ArenaCardSkeleton /></div>
        </div>
        <div className={s.stepForm}>
          <Skeleton height={560} radius="var(--radius-lg)" />
        </div>
      </div>
    </div>
  );
}
