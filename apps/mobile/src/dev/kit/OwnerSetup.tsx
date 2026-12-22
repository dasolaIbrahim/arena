// Kit parts for the owner start and Add arena on the phone (owner, 22 Dec 2026, 13:16: "the merchant onboarding flow
// for both mobile and web is no where to be found, also i cant fint add arena in merchant mobile"). Nothing an owner
// makes waits for review (owner, 13:33), so the parts show Active and Hidden only, and a done state that says it's live.
// Studio tooling: spec labels are spec words; the parts speak the product's copy. Screens: features/merchant/AddArena.tsx,
// MyArenas.tsx, Signup.tsx (start mode), features/account/BecomeMerchant.tsx.
import { useState } from "react";
import { View } from "react-native";
import { PinMark } from "@arena/brand/native";
import { en } from "@arena/copy";
import { naira } from "@arena/format";
import { ArenaCard, Rows, T, c, radius, space, stack } from "@arena/ui-native";
import { DugoutHeader } from "@/features/merchant/chrome";
import { LIBRARY, arenaFrom, blankValues, centreOf, policyExamples, type DraftPhoto, type LatLng, type MyArena } from "@/features/merchant/arenas";
import { ChoiceTile, HourStepper, MyArenaRow, OwnerLoginLink, PhotoGrid, PinNote, PinPicker, PriceField, SelectField, SummaryCard, TextArea } from "@/features/merchant/setup";
import { Section, Spec } from "./parts";

const A = en.merchant.addArena;
const ORIGIN: LatLng = centreOf("Surulere");

const PHOTOS: DraftPhoto[] = [
  ...LIBRARY.slice(0, 4).map((p, i) => ({ id: `k${i}`, url: p.url, alt: p.alt, state: "ready" as const, progress: 100 })),
  { id: "k4", url: LIBRARY[4]!.url, alt: LIBRARY[4]!.alt, state: "uploading", progress: 45 },
  { id: "k5", url: LIBRARY[5]!.url, alt: LIBRARY[5]!.alt, state: "failed", progress: 30 },
];

const ROWS: MyArena[] = [
  { id: "kit_a", name: "Pitch A", venueName: "Adeola Sports Centre", area: "Surulere", sport: "football5", photo: { url: LIBRARY[0]!.url, alt: LIBRARY[0]!.alt }, status: "active", local: true },
  { id: "kit_b", name: "Court 2", venueName: "Adeola Sports Centre", area: "Surulere", sport: "basketball", photo: { url: LIBRARY[7]!.url, alt: LIBRARY[7]!.alt }, status: "hidden", local: true },
];

function sample() {
  const v = blankValues();
  return { ...v, name: "Pitch A", venueName: "Adeola Sports Centre", area: "Surulere", address: "14 Bode Thomas St", location: ORIGIN, photos: PHOTOS.slice(0, 4), priceWeekday: 2_500_000, priceWeekend: 3_000_000 };
}

export function OwnerSetupKit() {
  const [photos, setPhotos] = useState<DraftPhoto[]>(PHOTOS);
  const [pin, setPin] = useState<LatLng>(ORIGIN);
  const [text, setText] = useState("Floodlit five-a-side pitch by the stadium.");
  const [price, setPrice] = useState(2_500_000);
  const [from, setFrom] = useState(6);
  const [pay, setPay] = useState<"prepay" | "pay_at_venue">("prepay");
  const v = sample();
  const ex = policyExamples({ ...v, priceWeekday: price });
  const card = arenaFrom("kit_preview", v);
  return (
    <Section title="Owner start and Add arena" note="Live the moment it's saved · Active or Hidden, never In review">
      <Spec label="Owner log-in link · quiet, under the start button on P27 · 44 pt">
        <OwnerLoginLink onPress={() => {}} />
      </Spec>
      <Spec label="Dugout header · back runs the step's own back (onBack), title in the middle">
        <View style={{ borderRadius: radius.lg, backgroundColor: c.surface.base, overflow: "hidden" }}>
          <DugoutHeader back onBack={() => {}} title={A.titleNew} />
        </View>
      </Spec>
      <Spec label="Your arenas row · photo, name, area · sport, status symbol + word (Active · Hidden)">
        <View style={{ borderRadius: radius.lg, backgroundColor: c.surface.base, paddingHorizontal: space[5] }}>
          <Rows>{ROWS.map((a) => <MyArenaRow key={a.id} arena={a} onPress={() => {}} />)}</Rows>
        </View>
      </Spec>
      <Spec label="Select field · empty · chosen · error">
        <SelectField label={A.area} placeholder={A.areaPick} onPress={() => {}} />
        <SelectField label={A.area} value="Surulere" placeholder={A.areaPick} onPress={() => {}} />
        <SelectField label={A.area} placeholder={A.areaPick} error={A.errors.area} onPress={() => {}} />
      </Spec>
      <Spec label="Text area · counter turns red past the limit">
        <TextArea label={A.description} value={text} onChangeText={setText} max={160} />
      </Spec>
      <Spec label="Price field · ₦ prefix, grouped digits, per hour · error under the minimum">
        <PriceField label={A.weekday} helper={naira(price) + "/hr"} value={price} onChange={setPrice} />
        <PriceField label={A.weekend} helper="" value={50_000} onChange={() => {}} error={A.errors.price(naira(100_000))} />
      </Spec>
      <Spec label="Hour stepper · 5 am to midnight, minus and plus 44 pt">
        <HourStepper label={A.opens} value={from} onChange={setFrom} />
      </Spec>
      <Spec label="Choice tile · rule and a worked naira example · selected tone with tick">
        <ChoiceTile label={A.payName.prepay} example={A.prepayEx(naira(ex.prepay.pays), naira(ex.prepay.net))} selected={pay === "prepay"} onPress={() => setPay("prepay")} />
        <ChoiceTile label={A.payName.pay_at_venue} example={A.venueEx(naira(ex.venue.pays))} selected={pay === "pay_at_venue"} onPress={() => setPay("pay_at_venue")} />
      </Spec>
      <Spec label="Photo grid · cover big, three to a row, Add last · uploading · failed with retry · tap a photo for the move bar">
        <PhotoGrid photos={photos} name="Pitch A" onChange={(next) => setPhotos(next)} onAdd={() => {}} onRetry={(id) => setPhotos((p) => p.map((x) => (x.id === id ? { ...x, state: "uploading", progress: 10 } : x)))} />
      </Spec>
      <Spec label="Pin picker · drag the pin 1:1, 200 m ring · arrows for screen readers · note with Reset once moved">
        <PinPicker value={pin} origin={ORIGIN} onChange={setPin} />
        <PinNote value={pin} origin={ORIGIN} onReset={() => setPin(ORIGIN)} />
      </Spec>
      <Spec label="Summary card · each line opens its step · an error line in red">
        <SummaryCard items={[
          { key: "basics", label: A.steps[0]!, value: "Pitch A · 5-a-side · Artificial turf · Outdoor", onChange: () => {} },
          { key: "photos", label: A.steps[2]!, value: A.summary.photos(4), onChange: () => {} },
          { key: "price", label: A.steps[3]!, value: `${naira(2_500_000)}/hr · 6 am to 11 pm`, error: A.errors.price(naira(100_000)), onChange: () => {} },
        ]} />
      </Spec>
      <Spec label="Public card preview · no stars until the first review">
        <ArenaCard arena={card} />
      </Spec>
      <Spec label="Done · the mark with a live dot, the name in the headline, one line">
        <View style={{ alignItems: "center", gap: stack.block, paddingVertical: space[8] }}>
          <PinMark size={72} dot="live" title={A.liveTitle("Pitch A")} />
          <View style={{ gap: stack.pair, alignItems: "center" }}>
            <T v="displayM" style={{ textAlign: "center" }}>{A.liveTitle("Pitch A")}</T>
            <T v="body" tone="secondary" style={{ textAlign: "center" }}>{A.liveLine}</T>
          </View>
        </View>
      </Spec>
    </Section>
  );
}
