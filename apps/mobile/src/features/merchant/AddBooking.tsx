// M07 Add an offline booking: the pitch, the hour (the same picker players use), who, their phone, the price the
// pitch quotes (editable), a note. Save blocks the hour; then offer the payment link.
import { useState } from "react";
import { View } from "react-native";
import { useRouter } from "expo-router";
import { useQuery } from "@tanstack/react-query";
import type { Slot } from "@arena/api";
import { en } from "@arena/copy";
import { clock, day, naira } from "@arena/format";
import { showcase, type OwnerBooking } from "@arena/mocks";
import { BottomSheet, Button, Chip, Input, Row, SlotPicker, T, buzz, space, stack } from "@arena/ui-native";
import { api } from "@/lib/api";
import { keys } from "@/lib/query";
import { DugoutHeader, DugoutScreen } from "./chrome";
import { addOfflineBooking, useOwnerAction, useOwnerArenas } from "./data";
import { useMerchantNow } from "./ui";

const kobo = (s: string) => Math.round(Number(s.replace(/[^\d.]/g, "")) * 100) || 0;

export function AddBooking() {
  const router = useRouter();
  const now = useMerchantNow();
  const arenas = useOwnerArenas().data ?? [];
  const [chosenArena, setChosenArena] = useState("");
  const arenaId = chosenArena || arenas[0]?.id || "";
  const [date, setDate] = useState(showcase.TODAY);
  const [duration, setDuration] = useState(60);
  // The picked hour belongs to one pitch, day and length; change any of those and it is stale, so it is keyed to them.
  const slotKey = `${arenaId}|${date}|${duration}`;
  const [pick, setPick] = useState<{ key: string; slot: Slot } | null>(null);
  const slot = pick?.key === slotKey ? pick.slot : undefined;
  const setSlot = (s: Slot | undefined) => setPick(s ? { key: slotKey, slot: s } : null);
  const slots = useQuery({ queryKey: keys.availability(arenaId, date, duration), queryFn: () => api().arenas.availability(arenaId, date, duration), enabled: !!arenaId });
  const [name, setName] = useState("");
  const [digits, setDigits] = useState("");
  const [typedPrice, setTypedPrice] = useState<string | null>(null);
  const price = typedPrice ?? (slot ? naira(slot.price.amount).replace("₦", "") : "");
  const [note, setNote] = useState("");
  const [saved, setSaved] = useState<OwnerBooking | null>(null);
  // Where the hour picker sits in the form: a picked day scrolls its hour row up above the bar.
  const [picker, setPicker] = useState({ y: 0, height: 0 });
  const save = useOwnerAction(addOfflineBooking, (b) => { buzz("success"); setSaved(b); });
  const ready = !!slot && name.trim().length > 1 && digits.replace(/\D/g, "").length >= 10 && kobo(price) > 0;
  const arena = arenas.find((a) => a.id === arenaId);
  const submit = () => {
    if (!slot || !ready) return;
    save.mutate([{ arenaId, start: slot.start, end: slot.end, name, phone: `+234${digits.replace(/\D/g, "").replace(/^0/, "")}`, priceKobo: kobo(price), note }]);
  };
  return (
    <DugoutScreen header={<DugoutHeader back title={en.merchant.addBooking.title} />} bottom="bar" reveal={{ key: date, ...picker }}
      footer={<Button variant="primary" loading={save.isPending} disabled={!ready} reason={!slot ? en.merchant.addBooking.pickTime : undefined} onPress={submit}>{en.merchant.addBooking.save}</Button>}>
      <View style={{ gap: stack.block }}>
        <T v="body" tone="secondary">{en.merchant.addBooking.subtitle}</T>
        {arenas.length > 1 && (
          <View style={{ gap: space[3] }}>
            <T v="label" tone="secondary">{en.merchant.addBooking.arena}</T>
            <Row style={{ gap: space[2], flexWrap: "wrap" }}>
              {arenas.map((a) => <Chip key={a.id} selected={a.id === arenaId} onPress={() => setChosenArena(a.id)}>{a.name}</Chip>)}
            </Row>
          </View>
        )}
        <View onLayout={(e) => setPicker({ y: e.nativeEvent.layout.y, height: e.nativeEvent.layout.height })}>
          <SlotPicker days={showcase.DAYS} date={date} today={showcase.TODAY} onDate={setDate} duration={duration} onDuration={setDuration} slots={slots.data ?? []} selected={slot} onSelect={setSlot} now={now} />
        </View>
        <View style={{ gap: space[5] }}>
          <Input label={en.merchant.addBooking.customer} value={name} onChangeText={setName} autoCapitalize="words" textContentType="name" />
          <Input label={en.merchant.addBooking.phone} prefix="+234" value={digits} onChangeText={(t) => setDigits(t.replace(/\D/g, "").slice(0, 11))} keyboardType="phone-pad" textContentType="telephoneNumber" />
          <Input label={en.merchant.addBooking.price} prefix="₦" value={price} onChangeText={setTypedPrice} keyboardType="decimal-pad" helper={en.merchant.addBooking.priceHelper} />
          <Input label={en.merchant.addBooking.note} placeholder={en.merchant.addBooking.notePlaceholder} value={note} onChangeText={setNote} />
        </View>
      </View>

      <BottomSheet open={!!saved} onClose={() => router.back()} title={en.merchant.addBooking.savedTitle} closeLabel={en.actions.done}
        footer={saved ? (
          <View style={{ gap: space[3] }}>
            <Button variant="go" onPress={() => router.replace({ pathname: "/payment-link", params: { booking: saved.id } })}>{en.merchant.addBooking.sendLink}</Button>
            <Button variant="secondary" onPress={() => router.back()}>{en.actions.done}</Button>
          </View>
        ) : undefined}>
        {saved && <T v="body" tone="secondary">{en.merchant.addBooking.savedLine(arena?.name ?? saved.arena.name, `${day(saved.start)} · ${clock(saved.start)} ${en.ticket.to(clock(saved.end))}`)}</T>}
      </BottomSheet>
    </DugoutScreen>
  );
}
