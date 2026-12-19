// M06: a walk-in. Pick the pitch (mini lanes show what's free), how long, who; Mark in use makes the arena live
// everywhere. If a booking starts before the time is up, the sheet offers to stop at that hour instead.
import { useState } from "react";
import { ScrollView, View, useWindowDimensions } from "react-native";
import type { Arena } from "@arena/api";
import { en } from "@arena/copy";
import { clock, lagosHHMM } from "@arena/format";
import type { OwnerBooking } from "@arena/mocks";
import { Banner, BottomSheet, Button, Chip, DayLanes, Input, Row, T, buzz, space, stack } from "@arena/ui-native";
import { nextBookingOn, toLaneBlocks, useOwnerAction, walkIn } from "./data";
import { useMerchantUi } from "./ui";

const DURATIONS = [30, 60, 90, 120];
const hourOf = (t: number) => Number(lagosHHMM(new Date(t).toISOString()).slice(0, 2));

export function MarkInUseSheet({ open, onClose, arenas, bookings, now, defaultArenaId }: { open: boolean; onClose: () => void; arenas: readonly Arena[]; bookings: readonly OwnerBooking[]; now: number; defaultArenaId?: string | null }) {
  const { height } = useWindowDimensions();
  const [arenaId, setArenaId] = useState(defaultArenaId ?? arenas[0]?.id ?? "");
  const [minutes, setMinutes] = useState(60);
  const [custom, setCustom] = useState<string | null>(null);
  const [name, setName] = useState("");
  const showToast = useMerchantUi((s) => s.showToast);
  // Fresh each time it opens: state adjusted while rendering, not in an effect.
  const [prevOpen, setPrevOpen] = useState(open);
  if (open !== prevOpen) {
    setPrevOpen(open);
    if (open) { setArenaId(defaultArenaId && arenas.some((a) => a.id === defaultArenaId) ? defaultArenaId : arenas[0]?.id ?? ""); setMinutes(60); setCustom(null); setName(""); }
  }
  const act = useOwnerAction(walkIn, (b) => { buzz("success"); showToast(en.status.liveUntil(b.arena.name, clock(b.end))); onClose(); });

  const next = arenaId ? nextBookingOn(bookings, arenaId, now) : undefined;
  const fit = next ? Math.floor((Date.parse(next.start) - now) / 60_000) : 0;
  const conflict = !!next && fit < minutes;
  const h = hourOf(now);
  const lanes = toLaneBlocks(bookings, [], now);
  return (
    <BottomSheet open={open} onClose={onClose} title={en.merchant.inUse.title} closeLabel={en.menu.close}
      footer={<Button variant="go" loading={act.isPending} disabled={!arenaId || minutes <= 0} onPress={() => act.mutate([arenaId, minutes, name, now])}>{en.owner.markInUse}</Button>}>
      <ScrollView style={{ maxHeight: height * 0.56 }} contentContainerStyle={{ gap: stack.group }} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
        {arenas.length > 1 && (
          <View style={{ gap: space[3] }}>
            <T v="label" tone="secondary">{en.merchant.inUse.arena}</T>
            <Row style={{ gap: space[2], flexWrap: "wrap" }}>
              {arenas.map((a) => <Chip key={a.id} selected={a.id === arenaId} onPress={() => setArenaId(a.id)}>{a.name}</Chip>)}
            </Row>
          </View>
        )}
        <DayLanes arenas={arenas} blocks={lanes} from={h} till={Math.min(23, h + 4)} now={now} hourHeight={40} compact label={en.merchant.lanes.label} />
        {/* The clash sits right above the durations it argues with, where the sheet shows it without a scroll. */}
        {conflict && next && (
          <Banner tone="warning" action={en.merchant.inUse.conflictAction(clock(next.start))} onAction={() => { setCustom(null); setMinutes(fit); }}>
            {en.merchant.inUse.conflict(next.arena.name, clock(next.start))}
          </Banner>
        )}
        <View style={{ gap: space[3] }}>
          <T v="label" tone="secondary">{en.merchant.inUse.duration}</T>
          <Row style={{ gap: space[2], flexWrap: "wrap" }}>
            {DURATIONS.map((m) => <Chip key={m} selected={custom === null && minutes === m} onPress={() => { setCustom(null); setMinutes(m); }}>{en.merchant.inUse.durations[m] ?? `${m}`}</Chip>)}
            <Chip selected={custom !== null} onPress={() => { setCustom(String(minutes)); }}>{en.merchant.inUse.custom}</Chip>
          </Row>
          {custom !== null && (
            <Input label={en.merchant.inUse.customMinutes} value={custom} keyboardType="number-pad" onChangeText={(t) => { const v = t.replace(/\D/g, "").slice(0, 3); setCustom(v); setMinutes(Number(v) || 0); }} />
          )}
        </View>
        <Input label={en.merchant.inUse.name} placeholder={en.merchant.inUse.namePlaceholder} value={name} onChangeText={setName} autoCapitalize="words" />
      </ScrollView>
    </BottomSheet>
  );
}
