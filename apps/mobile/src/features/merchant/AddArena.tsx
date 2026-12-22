// Add arena on the phone (owner, 22 Dec 2026, 13:16: "i cant fint add arena in merchant mobile"): six steps under the Dugout
// header (The basics · Where it is · Photos · Hours and price · Rules · Review), the web form's fields and checks laid out
// for one thumb. New: a step is checked before the next opens, every change autosaves a draft on the phone, and Review
// shows the public card. Publish puts it live at once (owner, 13:33: no review for anything an owner creates); the done
// state says so and offers Share link and See it as players do. Edit (`?id=`): opens on the summary, any step one tap
// away, Save changes with Undo, Show to players. First (`?first=1`): the owner start's last step, then Today. Data: ./arenas.ts.
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { View } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useMutation } from "@tanstack/react-query";
import type { CancellationPreset, PaymentMode } from "@arena/api";
import { PinMark } from "@arena/brand/native";
import { en } from "@arena/copy";
import { naira, time } from "@arena/format";
import { AMENITY_ICON, SPORT_ICON } from "@arena/icons";
import { AREAS, shareFor } from "@arena/mocks";
import { shareThing } from "@/features/share";
import { useOwnerArenas } from "./data";
import { ArenaCard, Banner, BottomSheet, Button, Chip, EmptyState, Input, ProgressSteps, Rise, Row, SegmentedControl, Skeleton, Switch, T, buzz, c, radius, space, stack } from "@arena/ui-native";
import { useScenarios } from "@/dev/ScenarioSheet";
import { useApp } from "@/lib/store";
import { href, param } from "@/features/auth/session";
import { DugoutHeader, DugoutScreen, ToastHost } from "./chrome";
import {
  AMENITIES, BUFFERS, DESCRIPTION_MAX, LONGEST, MAX_PHOTOS, NAME_MAX, SHORTEST, SPORTS, STEP_FIELDS, STEP_KEYS, SURFACES,
  arenaFrom, blankValues, centreOf, clearArenaDraft, hhmm, invalidateArenas, newId, policyExamples, publishArena, readArenaDraft,
  saveArena, setHidden, uploadPhoto, useArenaForEdit, validate, writeArenaDraft, type ArenaValues, type DraftPhoto, type EditableArena, type Field, type StepKey,
} from "./arenas";
import { AreaSheet, ChoiceTile, HourStepper, PhotoGrid, PhotoPicker, PinNote, PinPicker, PriceField, SelectField, SummaryCard, TextArea, type SummaryItem } from "./setup";
import { useMerchantUi } from "./ui";

const A = en.merchant.addArena;
const LAST = STEP_KEYS.length - 1;
const TOTAL = STEP_KEYS.length;
/** The bottom bar's height with one button, so the toast floats above it. */
const BAR_LIFT = 88;
type Mode = "first" | "new" | "edit";

/** What counts as a change: every field, and the photos that finished uploading, in order. */
const snap = (v: ArenaValues) => JSON.stringify({ ...v, photos: v.photos.filter((p) => p.state === "ready").map((p) => p.url) });

export function AddArena() {
  const p = useLocalSearchParams<{ id?: string; first?: string }>();
  const id = param(p.id);
  if (id) return <EditArena id={id} />;
  return <NewArena first={param(p.first) === "1"} />;
}

// ── New: the draft comes back where it was left; Start over clears it.
function NewArena({ first }: { first: boolean }) {
  const [boot, setBoot] = useState(() => {
    const d = readArenaDraft();
    return d ? { key: 0, values: d.values, step: d.step, restored: true } : { key: 0, values: blankValues(), step: 0, restored: false };
  });
  const startOver = () => { clearArenaDraft(); setBoot((b) => ({ key: b.key + 1, values: blankValues(), step: 0, restored: false })); };
  return <Body key={boot.key} mode={first ? "first" : "new"} initial={boot.values} startStep={boot.step} restored={boot.restored} onStartOver={startOver} />;
}

// ── Edit: loading, error with retry, not found.
function EditArena({ id }: { id: string }) {
  const router = useRouter();
  const q = useArenaForEdit(id);
  const header = <DugoutHeader back title={en.merchant.arenas.title} />;
  if (q.isPending) {
    return (
      <DugoutScreen header={header} bottom="none">
        <View style={{ gap: stack.block }} aria-hidden>
          <Skeleton height={64} radius={radius.lg} />
          <Skeleton height={320} radius={radius.lg} />
          <Skeleton height={240} radius={radius.lg} />
        </View>
      </DugoutScreen>
    );
  }
  if (q.isError || !q.data) {
    const code = (q.error as { code?: keyof typeof en.errors } | null)?.code ?? "server_error";
    return (
      <DugoutScreen header={header} bottom="none">
        {code === "not_found"
          ? <EmptyState art="pin" title={A.notFound} body={A.notFoundBody} action={en.merchant.arenas.title} onAction={() => router.replace(href("/my-arenas"))} />
          : <EmptyState title={en.errors[code]} action={en.actions.retry} onAction={() => void q.refetch()} />}
      </DugoutScreen>
    );
  }
  return <Body key={q.data.id} mode="edit" arena={q.data} initial={q.data.values} />;
}

/** A field group: a quiet label, then its control. */
function Group({ label, note, children }: { label: string; note?: string; children: ReactNode }) {
  return (
    <View style={{ gap: space[3] }}>
      <T v="label" tone="secondary">{label}</T>
      {children}
      {note ? <T v="caption" tone="tertiary">{note}</T> : null}
    </View>
  );
}
const Chips = ({ children }: { children: ReactNode }) => <Row style={{ gap: space[2], flexWrap: "wrap" }}>{children}</Row>;

function Body({ mode, initial, arena, startStep = 0, restored = false, onStartOver }: {
  mode: Mode; initial: ArenaValues; arena?: EditableArena; startStep?: number; restored?: boolean; onStartOver?: () => void;
}) {
  const router = useRouter();
  const showToast = useMerchantUi((s) => s.showToast);
  const offline = useScenarios().has("offline");
  const edit = mode === "edit";
  const [values, setValues] = useState(initial);
  const [baseline, setBaseline] = useState(initial);
  // Edit opens on the summary (-1); a new arena on the step it was left at.
  const [step, setStep] = useState(edit ? -1 : Math.max(0, Math.min(LAST, startStep)));
  const [tried, setTried] = useState<ReadonlySet<number>>(() => new Set(restored ? Array.from({ length: startStep }, (_, i) => i) : []));
  const [origin, setOrigin] = useState(initial.location);
  const [picker, setPicker] = useState(false);
  const [areaOpen, setAreaOpen] = useState(false);
  const [leave, setLeave] = useState(false);
  const [resumed, setResumed] = useState(restored);
  // The restored note belongs to the step it opened on; moving on means the owner has picked up.
  const [resumeStep] = useState(step);
  useEffect(() => { if (step !== resumeStep) setResumed(false); }, [step, resumeStep]);
  const [hidden, setHiddenNow] = useState(arena?.status === "hidden");
  const [live, setLive] = useState<{ id: string; name: string; slug: string } | null>(null);
  const arenasQ = useOwnerArenas();
  const [asPlayer, setAsPlayer] = useState(false);
  const blankSnap = useMemo(() => snap(blankValues()), []);
  const errs = useMemo(() => validate(values), [values]);
  const dirty = snap(values) !== snap(baseline);
  const name = values.name.trim() || baseline.name.trim() || A.namePlaceholder;
  const set = <K extends keyof ArenaValues>(k: K, v: ArenaValues[K]) => setValues((x) => ({ ...x, [k]: v }));

  // The draft keeps itself: every change to a new arena lands on the phone a moment later.
  useEffect(() => {
    if (edit || live || snap(values) === blankSnap) return;
    const t = setTimeout(() => writeArenaDraft(step, values), 400);
    return () => clearTimeout(t);
  }, [edit, live, values, step, blankSnap]);

  const stepOf = (f: Field) => STEP_KEYS.findIndex((k) => STEP_FIELDS[k].includes(f));
  const show = (f: Field) => (tried.has(stepOf(f)) ? errs[f] : undefined);
  const badIn = (k: StepKey) => STEP_FIELDS[k].filter((f) => errs[f]);

  // ── Photos: picked ones upload one by one; a failed one offers Try again; a removed one comes back with Undo.
  const patchPhoto = (pid: string, patch: Partial<DraftPhoto>) => setValues((x) => ({ ...x, photos: x.photos.map((p) => (p.id === pid ? { ...p, ...patch } : p)) }));
  const upload = (pid: string) => {
    patchPhoto(pid, { state: "uploading", progress: 0 });
    uploadPhoto((pct) => patchPhoto(pid, { progress: pct })).then(() => patchPhoto(pid, { state: "ready", progress: 100 }), () => { buzz("warning"); patchPhoto(pid, { state: "failed" }); });
  };
  const addPhotos = (picked: { url: string; alt: string }[]) => {
    const add: DraftPhoto[] = picked.map((p) => ({ id: newId("ph"), url: p.url, alt: p.alt, state: "uploading", progress: 0 }));
    setValues((x) => ({ ...x, photos: [...x.photos, ...add].slice(0, MAX_PHOTOS) }));
    add.forEach((p) => upload(p.id));
  };
  const changePhotos = (next: DraftPhoto[], removed?: DraftPhoto) => {
    const before = values.photos;
    set("photos", next);
    if (removed) showToast(A.removed, { undo: () => set("photos", before) });
  };

  // ── Moving through the steps
  const exit = () => (router.canGoBack() ? router.back() : router.replace(href("/my-arenas")));
  /** Where a finished or parked new arena lands: Today for the owner start (the account is an owner's already), else Your arenas. */
  const land = () => (mode === "first" ? router.replace("/today") : router.dismissTo(href("/my-arenas")));
  const keepDraft = () => {
    if (snap(values) !== blankSnap) { writeArenaDraft(Math.max(0, step), values); showToast(A.draftSaved); }
    if (mode === "first") router.replace("/today");
    else exit();
  };
  const back = () => {
    buzz("light");
    if (live) { land(); return; }
    if (edit) {
      if (step >= 0) setStep(-1);
      else if (dirty) setLeave(true);
      else exit();
      return;
    }
    if (step > 0) setStep(step - 1);
    else keepDraft();
  };

  const publish = useMutation({
    mutationFn: () => publishArena(values),
    onSuccess: (r) => {
      clearArenaDraft();
      buzz("success");
      void invalidateArenas();
      // The owner start: the pill names the new arena, and Today opens on it.
      if (mode === "first") useApp.getState().setMode("merchant", r.id);
      setLive(r);
    },
  });
  const save = useMutation({
    mutationFn: () => saveArena(arena!.id, values),
    onSuccess: (r) => {
      const before = baseline;
      setBaseline(values);
      buzz("success");
      void invalidateArenas();
      showToast(r.queued ? A.queued : A.saved(name), { undo: () => { void saveArena(arena!.id, before).then(() => invalidateArenas()); } });
      exit();
    },
  });
  const visibility = useMutation({
    mutationFn: (h: boolean) => setHidden(arena!.id, h),
    onSuccess: (_r, h) => {
      void invalidateArenas();
      showToast(h ? A.hiddenToast(name) : A.shown(name), { undo: () => { setHiddenNow(!h); void setHidden(arena!.id, !h).then(() => invalidateArenas()); } });
    },
    onError: (_e, h) => setHiddenNow(!h),
  });

  const next = () => {
    if (edit && step < 0) {
      // Save changes: every step must pass; the summary shows what doesn't.
      if (STEP_KEYS.some((k) => badIn(k).length > 0)) { buzz("warning"); setTried(new Set(STEP_KEYS.map((_, i) => i))); return; }
      save.mutate();
      return;
    }
    const k = STEP_KEYS[step]!;
    if (badIn(k).length) { buzz("warning"); setTried((t) => new Set(t).add(step)); return; }
    buzz("light");
    if (edit) { setStep(-1); return; }
    if (step < LAST) { setStep(step + 1); return; }
    const bad = STEP_KEYS.findIndex((x) => badIn(x).length > 0);
    if (bad >= 0) { setTried(new Set(STEP_KEYS.map((_, i) => i))); setStep(bad); return; }
    publish.mutate();
  };

  // The new arena goes out as its card once the list has it back (owner, 22 Dec 2026: every share carries its design).
  const share = () => { const a = live && arenasQ.data?.find((x) => x.id === live.id); if (a) shareThing(shareFor.arena(a)); };

  const key: StepKey | "hub" = step < 0 ? "hub" : STEP_KEYS[step]!;
  const title = edit ? name : mode === "first" ? A.titleFirst : A.titleNew;
  const ex = policyExamples(values);
  const summary: SummaryItem[] = [
    { key: "basics", label: A.steps[0]!, value: [values.name.trim(), en.sport[values.sport], A.surfaces[values.surface], values.indoor ? A.indoor : A.outdoor].filter(Boolean).join(" · ") },
    { key: "place", label: A.steps[1]!, value: values.area && !values.address.toLowerCase().includes(values.area.toLowerCase()) ? [values.address.trim(), values.area].filter(Boolean).join(" · ") : values.address.trim() || values.area },
    { key: "photos", label: A.steps[2]!, value: A.summary.photos(values.photos.filter((p) => p.state === "ready").length) },
    { key: "price", label: A.steps[3]!, value: `${A.summary.prices(naira(values.priceWeekday), naira(values.priceWeekend))} · ${A.summary.hours(time(hhmm(values.openFrom)), time(hhmm(values.openTill)))}` },
    { key: "rules", label: A.steps[4]!, value: `${A.payName[values.paymentMode]} · ${en.policyName[values.cancellationPreset]}` },
  ].map((it, i) => ({ ...it, error: tried.has(i) ? STEP_FIELDS[STEP_KEYS[i]!].map((f) => errs[f]).find(Boolean) : undefined, onChange: () => { buzz("light"); setStep(i); } }));
  const preview = { ...arenaFrom(live?.id ?? arena?.id ?? "preview", values), ...(arena?.rating ? { rating: arena.rating } : {}) };

  // ── Published: it's live. Share it, see it as players do, then Today or Your arenas.
  if (live) {
    return (
      <View style={{ flex: 1 }}>
        <DugoutScreen header={<DugoutHeader back onBack={land} title={title} />} bottom="bar"
          footer={
            <View style={{ gap: space[2] }}>
              <Button variant="go" icon="share" onPress={() => void share()}>{A.share}</Button>
              <Button variant="ghost" size="m" onPress={land}>{mode === "first" ? en.merchant.start.toToday : A.done}</Button>
            </View>
          }>
          <Rise style={{ alignItems: "center", gap: stack.group, paddingTop: space[10], paddingBottom: space[8] }}>
            <PinMark size={72} dot="live" title={A.liveTitle(live.name)} />
            <View style={{ alignItems: "center", gap: space[3] }}>
              <T v="displayM" accessibilityRole="header" style={{ textAlign: "center" }}>{A.liveTitle(live.name)}</T>
              <T v="body" tone="secondary" style={{ textAlign: "center" }}>{A.liveLine}</T>
            </View>
            <View style={{ alignSelf: "center" }}><Button variant="secondary" size="m" full={false} onPress={() => setAsPlayer(true)}>{A.seeAsPlayer}</Button></View>
          </Rise>
        </DugoutScreen>
        <ToastHost aboveTabs={false} lift={BAR_LIFT + 48} />
        <BottomSheet open={asPlayer} onClose={() => setAsPlayer(false)} title={A.seeAsPlayer} closeLabel={en.menu.close}>
          <View style={{ paddingBottom: space[2] }}><ArenaCard arena={preview} /></View>
        </BottomSheet>
      </View>
    );
  }

  const footer = edit ? (
    step >= 0
      ? <Button variant="primary" onPress={next}>{A.done}</Button>
      : <Button variant="go" disabled={!dirty} reason={dirty ? undefined : A.nothingChanged} loading={save.isPending} onPress={next}>{A.save}</Button>
  ) : (
    <View style={{ gap: space[2] }}>
      {step === LAST
        ? <Button variant="go" loading={publish.isPending} disabled={offline} reason={offline ? A.offlineReason : undefined} onPress={next}>{A.publish}</Button>
        : <Button variant="primary" onPress={next}>{A.continue}</Button>}
      <Button variant="ghost" size="m" onPress={keepDraft}>{A.saveDraft}</Button>
    </View>
  );

  return (
    <View style={{ flex: 1 }}>
      <DugoutScreen header={<DugoutHeader back onBack={back} title={title} />} bottom="bar" footer={footer} scrollKey={String(step)}>
        <View style={{ gap: stack.block, paddingBottom: space[8] }}>
          {!edit && <ProgressSteps total={TOTAL} current={step + 1} label={A.step(step + 1, TOTAL)} />}
          {offline && <Banner tone="offline">{A.offline}</Banner>}
          {resumed && <Banner tone="info" action={A.startOver} onAction={onStartOver}>{A.resume}</Banner>}
          {publish.isError && <Banner tone="warning" action={en.actions.retry} onAction={() => publish.mutate()}>{A.publishFailed}</Banner>}
          {save.isError && <Banner tone="warning" action={en.actions.retry} onAction={() => save.mutate()}>{A.saveFailed}</Banner>}
          <Rise key={step} style={{ gap: stack.block }}>
            {key === "hub" && (
              <>
                <View style={{ paddingHorizontal: space[5], paddingVertical: space[3], borderRadius: radius.lg, backgroundColor: c.surface.base }}>
                  <Switch value={!hidden} label={A.visible} caption={A.visibleNote} onChange={(on) => { setHiddenNow(!on); visibility.mutate(!on); }} />
                </View>
                <SummaryCard items={summary} />
                <Group label={A.preview}><ArenaCard arena={preview} /></Group>
              </>
            )}

            {key === "basics" && (
              <>
                <T v="titleM" accessibilityRole="header">{A.steps[0]}</T>
                <Input label={A.name} placeholder={A.namePlaceholder} value={values.name} onChangeText={(t) => set("name", t)} helper={A.nameHelper} error={show("name")} autoCapitalize="words" maxLength={NAME_MAX + 8} />
                <Input label={A.venue} value={values.venueName} onChangeText={(t) => set("venueName", t)} helper={A.venueHelper} autoCapitalize="words" />
                <Group label={A.sport}>
                  <Chips>
                    {SPORTS.map((sp) => (
                      <Chip key={sp} icon={SPORT_ICON[sp]} selected={values.sport === sp}
                        onPress={() => setValues((x) => ({ ...x, sport: sp, surface: SURFACES[sp].includes(x.surface) ? x.surface : SURFACES[sp][0]! }))}>{en.sport[sp]}</Chip>
                    ))}
                  </Chips>
                </Group>
                <Group label={A.surface}>
                  <Chips>{SURFACES[values.sport].map((sf) => <Chip key={sf} selected={values.surface === sf} onPress={() => set("surface", sf)}>{A.surfaces[sf]}</Chip>)}</Chips>
                </Group>
                <Group label={A.setting}>
                  <SegmentedControl label={A.setting} value={values.indoor ? "indoor" : "outdoor"} onChange={(v) => set("indoor", v === "indoor")} options={[{ value: "outdoor", label: A.outdoor }, { value: "indoor", label: A.indoor }]} />
                </Group>
                <TextArea label={A.description} value={values.description} onChangeText={(t) => set("description", t)} placeholder={A.descriptionPlaceholder} max={DESCRIPTION_MAX} error={show("description")} />
              </>
            )}

            {key === "place" && (
              <>
                <T v="titleM" accessibilityRole="header">{A.steps[1]}</T>
                <Input label={A.address} placeholder={A.addressPlaceholder} value={values.address} onChangeText={(t) => set("address", t)} error={show("address")} autoComplete="street-address" />
                <SelectField label={A.area} value={values.area} placeholder={A.areaPick} error={show("area")} onPress={() => setAreaOpen(true)} />
                <Group label={A.pin}>
                  <PinPicker value={values.location} origin={origin} onChange={(v) => set("location", v)} />
                  <PinNote value={values.location} origin={origin} onReset={() => set("location", origin)} />
                </Group>
                <Group label={A.amenities}>
                  <Chips>
                    {AMENITIES.map((am) => {
                      const on = values.amenities.includes(am);
                      return <Chip key={am} icon={AMENITY_ICON[am]} selected={on} onPress={() => set("amenities", on ? values.amenities.filter((x) => x !== am) : [...values.amenities, am])}>{en.amenity[am]}</Chip>;
                    })}
                  </Chips>
                </Group>
              </>
            )}

            {key === "photos" && (
              <>
                <T v="titleM" accessibilityRole="header">{A.steps[2]}</T>
                <PhotoGrid photos={values.photos} name={values.name.trim()} error={show("photos")} onChange={changePhotos} onAdd={() => setPicker(true)} onRetry={upload} />
              </>
            )}

            {key === "price" && (
              <>
                <T v="titleM" accessibilityRole="header">{A.steps[3]}</T>
                <Group label={A.price}>
                  <View style={{ gap: space[5] }}>
                    <PriceField label={A.weekday} helper={A.weekdayNote} value={values.priceWeekday} onChange={(v) => set("priceWeekday", v)} error={show("priceWeekday")} />
                    <PriceField label={A.weekend} helper={A.weekendNote} value={values.priceWeekend} onChange={(v) => set("priceWeekend", v)} error={show("priceWeekend")} />
                  </View>
                </Group>
                <Group label={A.hours} note={A.everyDay}>
                  <View style={{ borderRadius: radius.lg, backgroundColor: c.surface.base, paddingHorizontal: space[5] }}>
                    <HourStepper label={A.opens} value={values.openFrom} max={values.openTill - 1} onChange={(h) => set("openFrom", h)} />
                    <HourStepper label={A.closes} value={values.openTill} min={values.openFrom + 1} onChange={(h) => set("openTill", h)} />
                  </View>
                </Group>
                <Group label={A.length}>
                  <View style={{ gap: space[4] }}>
                    <View style={{ gap: space[2] }}>
                      <T v="caption" tone="secondary">{A.shortest}</T>
                      <Chips>{SHORTEST.map((m) => <Chip key={m} selected={values.minMinutes === m} onPress={() => setValues((x) => ({ ...x, minMinutes: m, maxMinutes: Math.max(m, x.maxMinutes) }))}>{A.duration(m)}</Chip>)}</Chips>
                    </View>
                    <View style={{ gap: space[2] }}>
                      <T v="caption" tone="secondary">{A.longest}</T>
                      <Chips>{LONGEST.filter((m) => m >= values.minMinutes).map((m) => <Chip key={m} selected={values.maxMinutes === m} onPress={() => set("maxMinutes", m)}>{A.duration(m)}</Chip>)}</Chips>
                    </View>
                  </View>
                </Group>
                <Group label={A.buffer}>
                  <SegmentedControl label={A.buffer} value={String(values.bufferMinutes)} onChange={(v) => set("bufferMinutes", Number(v))} options={BUFFERS.map((b) => ({ value: String(b), label: b ? A.mins(b) : A.none }))} />
                </Group>
              </>
            )}

            {key === "rules" && (
              <>
                <View style={{ gap: stack.pair }}>
                  <T v="titleM" accessibilityRole="header">{A.steps[4]}</T>
                  <T v="caption" tone="secondary">{A.exampleOn(naira(ex.price))}</T>
                </View>
                <Group label={A.pay}>
                  {(["prepay", "pay_at_venue"] as const satisfies readonly PaymentMode[]).map((m) => (
                    <ChoiceTile key={m} label={A.payName[m]} selected={values.paymentMode === m} onPress={() => set("paymentMode", m)}
                      example={m === "prepay" ? A.prepayEx(naira(ex.prepay.pays), naira(ex.prepay.net)) : A.venueEx(naira(ex.venue.pays))} />
                  ))}
                </Group>
                <Group label={A.cancel}>
                  {(["flexible", "moderate", "strict"] as const satisfies readonly CancellationPreset[]).map((p) => (
                    <ChoiceTile key={p} label={en.policyName[p]} rule={en.policy[p]} selected={values.cancellationPreset === p} onPress={() => set("cancellationPreset", p)}
                      example={A.cancelEx(ex.cancel[p] > 0 ? naira(ex.cancel[p]) : null)} />
                  ))}
                </Group>
              </>
            )}

            {key === "review" && (
              <>
                <T v="titleM" accessibilityRole="header">{A.steps[5]}</T>
                <Group label={A.preview}><ArenaCard arena={preview} /></Group>
                <SummaryCard items={summary} />
                <T v="caption" tone="secondary">{A.liveNote}</T>
              </>
            )}
          </Rise>
        </View>
      </DugoutScreen>
      <ToastHost aboveTabs={false} lift={edit ? BAR_LIFT : BAR_LIFT + 48} />
      <PhotoPicker open={picker} onClose={() => setPicker(false)} taken={values.photos.map((p) => p.url)} room={MAX_PHOTOS - values.photos.length} onAdd={addPhotos} />
      <AreaSheet open={areaOpen} onClose={() => setAreaOpen(false)} areas={AREAS} value={values.area}
        onPick={(a) => { const at = centreOf(a); setOrigin(at); setValues((x) => ({ ...x, area: a, location: at })); }} />
      <BottomSheet open={leave} onClose={() => setLeave(false)} title={A.leave.title} closeLabel={en.menu.close}
        footer={
          <View style={{ gap: space[3] }}>
            <Button variant="secondary" onPress={() => setLeave(false)}>{A.leave.stay}</Button>
            <Button variant="danger" onPress={() => { setLeave(false); exit(); }}>{A.leave.go}</Button>
          </View>
        }>
        <T v="body" tone="secondary">{A.leave.body(name)}</T>
      </BottomSheet>
    </View>
  );
}
