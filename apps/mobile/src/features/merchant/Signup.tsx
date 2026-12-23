// M02 Merchant sign-up and KYC: four steps (Business · NIN · ID photo · Review). NIN is checked with NIMC as you
// finish typing; the camera mock frames the ID and rejects a blurry shot once; a draft can be saved and resumed.
// Both checks are instant, so finishing means verified (owner, 22 Dec 2026, 13:33: nothing waits for review).
// `?start=1` is the owner start from P27 (22 Dec 2026, 13:16): Back walks the steps, and Finish leads on to the first
// arena (Add arena, first mode) instead of the verification result.
import { useEffect, useRef, useState } from "react";
import { Linking, Platform, View } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useQuery } from "@tanstack/react-query";
import { Image } from "expo-image";
import { en } from "@arena/copy";
import { Banner, Button, buzz, c, Chip, dur, Icon, imageFade, Input, photoUri, Press, ProgressSteps, radius, Rise, Row, Rows, space, stack, T } from "@arena/ui-native";
import { api } from "@/lib/api";
import { keys } from "@/lib/query";
import { useScenarios } from "@/dev/ScenarioSheet";
import { href } from "@/features/auth/session";
import { DugoutHeader, DugoutScreen, ToastHost } from "./chrome";
import { setOwnerProfile } from "./arenas";
import { ownerId, refreshOwnerName, submitKyc, useOwnerAction } from "./data";
import { useApp } from "@/lib/store";
import { COACH_KEY, KYC_DRAFT_KEY, flag, merchantNowIso, setFlag, useMerchantUi } from "./ui";

interface Draft { step: number; name: string; type: string; phone: string; email: string; address: string; nin: string; ninOk: boolean; photo: boolean }
const FRESH: Draft = { step: 0, name: "", type: "", phone: "", email: "", address: "", nin: "", ninOk: false, photo: false };
const readDraft = (): Draft | null => { try { const raw = flag(KYC_DRAFT_KEY); return raw ? { ...FRESH, ...(JSON.parse(raw) as Partial<Draft>) } : null; } catch { return null; } };
const TOTAL = 4;
/**
 * The number players can call, without +234. The owner start passes `phone`: the number they signed up with, or nothing
 * after an email, Apple, Google or a social account (then they type it; no code, owner 22 Dec 2026, 14:10). Without the
 * param (a signed-in player listing an arena) it starts from the account's number. An owner who signed up with an email
 * gets it in the business email (`email`), to keep or change.
 */
const localPhone = (n?: string) => (n ?? useApp.getState().session?.user.phone ?? "").replace(/^\+234/, "").replace(/\D/g, "").slice(0, 11);

export function Signup() {
  const router = useRouter();
  const { step: stepParam, start: startParam, phone: phoneParam, email: emailParam } = useLocalSearchParams<{ step?: string; start?: string; phone?: string; email?: string }>();
  const start = startParam === "1";
  const offline = useScenarios().has("offline");
  const showToast = useMerchantUi((s) => s.showToast);
  const [d, setD] = useState<Draft>(() => ({ ...FRESH, phone: localPhone(phoneParam), email: (emailParam ?? "").trim(), step: Math.min(TOTAL - 1, Math.max(0, (Number(stepParam) || 1) - 1)) }));
  const [resume, setResume] = useState<Draft | null>(() => readDraft());
  const patch = (p: Partial<Draft>) => setD((x) => ({ ...x, ...p }));
  // Finished: the checks passed on the spot, so the account is a verified merchant from here and the Dugout takes over.
  const submit = useOwnerAction(submitKyc, () => {
    setFlag(KYC_DRAFT_KEY, null);
    buzz("success");
    if (start) {
      // The owner start: their business (the pill, the first arena's venue and address), tips on Today, then the first
      // arena, which lands beside the demo pitches; Today stays the full demo day.
      setOwnerProfile({ name: d.name.trim(), type: d.type, address: d.address.trim(), checkedAt: merchantNowIso() });
      refreshOwnerName();
      setFlag(COACH_KEY, null);
      useApp.getState().setMode("merchant", ownerId);
      showToast(en.merchant.start.verified);
      router.replace(href("/add-arena?first=1"));
      return;
    }
    useApp.getState().setMode("merchant", ownerId);
    router.replace("/verification");
  });
  const s = en.merchant.signup;

  const valid = [
    d.name.trim().length > 1 && !!d.type && d.phone.replace(/\D/g, "").length >= 10 && d.email.includes("@") && d.address.trim().length > 3,
    d.ninOk,
    d.photo,
    true,
  ][d.step] ?? false;
  const last = d.step === TOTAL - 1;
  const next = () => { buzz("light"); if (last) submit.mutate([{ name: d.name, type: d.type, phone: d.phone, email: d.email, address: d.address, nin: d.nin, photo: d.photo }]); else patch({ step: d.step + 1 }); };
  const leave = () => (start ? router.dismissTo(href("/become-a-merchant")) : router.canGoBack() ? router.back() : router.replace("/home"));
  const saveDraft = () => { setFlag(KYC_DRAFT_KEY, JSON.stringify(d)); showToast(s.saved); setTimeout(leave, dur.enter); };
  // Back walks the steps; from the first it leaves (the owner start goes back to P27).
  const back = () => { buzz("light"); if (d.step > 0) patch({ step: d.step - 1 }); else leave(); };

  return (
    <View style={{ flex: 1 }}>
      <DugoutScreen header={<DugoutHeader back onBack={back} title={s.title} />} bottom="bar" scrollKey={String(d.step)}
        footer={
          <View style={{ gap: space[2] }}>
            <Button variant={last ? "go" : "primary"} disabled={!valid || (last && offline)} reason={last && offline ? en.errors.offline : undefined} loading={submit.isPending} onPress={next}>
              {last ? (start ? s.continue : s.review.submit) : s.continue}
            </Button>
            {!last && <Button variant="ghost" size="m" onPress={saveDraft}>{s.saveDraft}</Button>}
          </View>
        }>
        {/* The bar holds two buttons on steps 1 to 3, taller than the standard bar, so the content clears it. */}
        <View style={{ gap: stack.block, paddingBottom: space[8] }}>
          <ProgressSteps total={TOTAL} current={d.step + 1} label={`${s.step(d.step + 1, TOTAL)} · ${s.steps[d.step] ?? ""}`} />
          {resume && (
            <Banner tone="info" action={s.resumeAction} onAction={() => { setD(resume); setResume(null); }} onDismiss={() => { setFlag(KYC_DRAFT_KEY, null); setResume(null); }} dismissLabel={s.startOver}>{s.resume}</Banner>
          )}
          {offline && <Banner tone="offline">{en.merchant.start.offline}</Banner>}
          {submit.isError && <Banner tone="warning" action={en.actions.retry} onAction={next}>{s.review.failed}</Banner>}
          <Rise key={d.step} style={{ gap: stack.group }}>
            {d.step === 0 && <Business d={d} patch={patch} />}
            {d.step === 1 && <Nin d={d} patch={patch} />}
            {d.step === 2 && <IdPhoto d={d} patch={patch} />}
            {d.step === 3 && <Review d={d} start={start} go={(step) => patch({ step })} />}
          </Rise>
        </View>
      </DugoutScreen>
      <ToastHost aboveTabs={false} lift={136} />
    </View>
  );
}

function Business({ d, patch }: { d: Draft; patch: (p: Partial<Draft>) => void }) {
  const s = en.merchant.signup.business;
  return (
    <>
      <T v="titleM">{s.head}</T>
      <View style={{ gap: space[5] }}>
        <Input label={s.name} value={d.name} onChangeText={(name) => patch({ name })} autoCapitalize="words" />
        <View style={{ gap: space[2] }}>
          <T v="label" tone="secondary">{s.type}</T>
          <Row style={{ gap: space[2], flexWrap: "wrap" }}>
            {s.types.map((t) => <Chip key={t} selected={d.type === t} onPress={() => patch({ type: t })}>{t}</Chip>)}
          </Row>
        </View>
        <Input label={s.phone} prefix="+234" value={d.phone} onChangeText={(t) => patch({ phone: t.replace(/\D/g, "").slice(0, 11) })} keyboardType="phone-pad" />
        <Input label={s.email} value={d.email} onChangeText={(email) => patch({ email })} keyboardType="email-address" autoCapitalize="none" autoComplete="email" />
        <Input label={s.address} value={d.address} onChangeText={(address) => patch({ address })} />
      </View>
    </>
  );
}

function Nin({ d, patch }: { d: Draft; patch: (p: Partial<Draft>) => void }) {
  const s = en.merchant.signup.nin;
  const me = useQuery({ queryKey: keys.me, queryFn: () => api().auth.me() });
  const [check, setCheck] = useState<"idle" | "checking" | "match" | "nomatch">(d.ninOk ? "match" : "idle");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  // The check starts from the keystroke that completes the number (a mock of the NIMC lookup, 1.5 s).
  const onNin = (t: string) => {
    const nin = t.replace(/\D/g, "").slice(0, 11);
    clearTimeout(timer.current);
    if (nin.length < 11) { patch({ nin, ninOk: false }); setCheck("idle"); return; }
    patch({ nin });
    setCheck("checking");
    timer.current = setTimeout(() => {
      const ok = !nin.endsWith("0");
      setCheck(ok ? "match" : "nomatch");
      patch({ ninOk: ok });
      buzz(ok ? "success" : "warning");
    }, 1500);
  };
  const name = me.data?.name || d.name;
  return (
    <>
      <T v="titleM">{s.head}</T>
      <View style={{ gap: space[4] }}>
        <Input label={s.label} value={d.nin} onChangeText={onNin} keyboardType="number-pad" maxLength={11}
          helper={check === "nomatch" ? undefined : d.nin.length > 0 && d.nin.length < 11 ? s.short : s.helper} error={check === "nomatch" ? s.noMatch : undefined} />
        {check === "checking" && <Rise><T v="body" tone="secondary">{s.checking}</T></Rise>}
        {check === "match" && (
          <Rise style={{ flexDirection: "row", alignItems: "center", gap: space[2] }}>
            <Icon name="check" size={20} color={c.status.live.fg} />
            <T v="bodyStrong">{s.match(name)}</T>
          </Rise>
        )}
        {check === "nomatch" && <T v="body" tone="secondary">{s.whatToDo}</T>}
      </View>
    </>
  );
}

type Cam = "ask" | "denied" | "camera" | "blurry" | "ok";
function Corner({ style }: { style: object }) {
  return <View style={[{ position: "absolute", width: 24, height: 24, borderColor: c.text.primary }, style]} />;
}

function IdPhoto({ d, patch }: { d: Draft; patch: (p: Partial<Draft>) => void }) {
  const s = en.merchant.signup.photo;
  const [cam, setCam] = useState<Cam>(d.photo ? "ok" : "ask");
  const shots = useRef(0);
  const take = () => { shots.current += 1; buzz("light"); const ok = shots.current > 1; setCam(ok ? "ok" : "blurry"); patch({ photo: ok }); };
  const uploaded = () => { setCam("ok"); patch({ photo: true }); };
  return (
    <>
      <T v="titleM">{s.head}</T>
      <View style={{ gap: space[3] }}>
        <View style={{ aspectRatio: 4 / 3, borderRadius: radius.lg, overflow: "hidden", backgroundColor: cam === "camera" ? c.surface.sunken : c.surface.base, alignItems: "center", justifyContent: "center" }}>
          {cam === "ask" && (
            <View style={{ alignItems: "center", gap: space[5], padding: space[6] }}>
              <Icon name="camera" size={32} color={c.text.secondary} />
              <T v="body" tone="secondary" style={{ textAlign: "center" }}>{s.allowBody}</T>
              <Row style={{ gap: space[3] }}>
                <Button variant="secondary" size="m" full={false} onPress={() => setCam("denied")}>{en.permission.notNow}</Button>
                <Button variant="go" size="m" full={false} onPress={() => setCam("camera")}>{s.allow}</Button>
              </Row>
            </View>
          )}
          {cam === "denied" && (
            <View style={{ alignItems: "center", gap: space[4], padding: space[6] }}>
              <Icon name="camera" size={32} color={c.text.secondary} />
              <View style={{ alignItems: "center", gap: stack.pair }}>
                <T v="titleM">{s.denied}</T>
                <T v="body" tone="secondary" style={{ textAlign: "center" }}>{s.deniedBody}</T>
              </View>
              <Row style={{ gap: space[3], flexWrap: "wrap", justifyContent: "center" }}>
                <Button variant="secondary" size="m" full={false} onPress={() => { if (Platform.OS !== "web") void Linking.openSettings(); else setCam("camera"); }}>{s.settings}</Button>
                <Button variant="ghost" size="m" full={false} onPress={uploaded}>{s.upload}</Button>
              </Row>
            </View>
          )}
          {cam === "camera" && (
            <View style={{ position: "absolute", left: space[6], right: space[6], top: space[6], bottom: space[6] }} aria-hidden>
              <Corner style={{ left: 0, top: 0, borderLeftWidth: 2, borderTopWidth: 2, borderTopLeftRadius: radius.xs }} />
              <Corner style={{ right: 0, top: 0, borderRightWidth: 2, borderTopWidth: 2, borderTopRightRadius: radius.xs }} />
              <Corner style={{ left: 0, bottom: 0, borderLeftWidth: 2, borderBottomWidth: 2, borderBottomLeftRadius: radius.xs }} />
              <Corner style={{ right: 0, bottom: 0, borderRightWidth: 2, borderBottomWidth: 2, borderBottomRightRadius: radius.xs }} />
              <T v="caption" tone="secondary" style={{ position: "absolute", left: 0, right: 0, bottom: space[2], textAlign: "center" }}>{s.tips}</T>
            </View>
          )}
          {(cam === "blurry" || cam === "ok") && (
            <Image source={photoUri("/tiles/avatar.jpg")} style={{ width: "100%", height: "100%" }} contentFit="cover" blurRadius={cam === "blurry" ? 6 : 0} transition={imageFade()} accessibilityLabel={s.head} />
          )}
        </View>
        <Row style={{ justifyContent: "space-between", minHeight: 44 }}>
          {cam === "blurry" ? (
            <Row style={{ gap: space[2], flex: 1 }} accessibilityRole="alert"><Icon name="alert" size={16} color={c.feedback.error} /><T v="caption" tone="error">{s.blurry}</T></Row>
          ) : cam === "ok" ? (
            <Row style={{ gap: space[2], flex: 1 }}><Icon name="check" size={16} color={c.status.live.fg} /><T v="caption" tone="live">{s.sharp}</T></Row>
          ) : <T v="caption" tone="secondary" style={{ flex: 1 }}>{s.accepts}</T>}
          {cam === "camera" && <Button variant="go" size="m" full={false} icon="camera" onPress={take}>{s.take}</Button>}
          {(cam === "blurry" || cam === "ok") && <Button variant="secondary" size="s" full={false} onPress={() => setCam("camera")}>{s.retake}</Button>}
        </Row>
        {cam === "camera" && (
          <Press onPress={uploaded} style={{ minHeight: 44, justifyContent: "center", alignSelf: "flex-start" }}><T v="label" tone="link">{s.upload}</T></Press>
        )}
      </View>
    </>
  );
}

function Review({ d, start, go }: { d: Draft; start: boolean; go: (step: number) => void }) {
  const s = en.merchant.signup;
  const row = (k: string, v: string, step: number) => (
    <Row key={k} style={{ minHeight: 56, paddingVertical: space[3], gap: space[4] }}>
      <View style={{ flex: 1, gap: stack.pair }}>
        <T v="caption" tone="secondary">{k}</T>
        <T v="body">{v}</T>
      </View>
      <Press onPress={() => go(step)} accessibilityLabel={`${s.review.edit} ${k}`} style={{ minHeight: 44, justifyContent: "center", paddingHorizontal: space[2] }}>
        <T v="label" tone="link">{s.review.edit}</T>
      </Press>
    </Row>
  );
  return (
    <>
      <T v="titleM">{s.review.head}</T>
      <Rows>
        {row(s.business.name, `${d.name} · ${d.type}`, 0)}
        {row(s.business.phone, `+234 ${d.phone}`, 0)}
        {row(s.business.email, d.email, 0)}
        {row(s.business.address, d.address, 0)}
        {row(s.steps[1] ?? "", `•••• •••• ${d.nin.slice(-3)}`, 1)}
        {row(s.steps[2] ?? "", s.photo.sharp, 2)}
      </Rows>
      <T v="caption" tone="secondary">{start ? en.merchant.start.agree : s.review.agree}</T>
    </>
  );
}
