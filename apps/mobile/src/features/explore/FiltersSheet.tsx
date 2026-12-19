// P08 Filters: one sheet, the spec's sections as quiet chips, and a sticky button whose count rolls as you change things.
import type { ReactNode } from "react";
import { ScrollView, View } from "react-native";
import { en } from "@arena/copy";
import { AMENITY_ICON, SPORT_ICON, type IconName } from "@arena/icons";
import { naira } from "@arena/format";
import { BottomSheet, Button, Icon, Press, RollingNumber, Row, T, buzz, c, radius, space, stack } from "@arena/ui-native";
import { AMENITIES, EMPTY, PRICE_HIGH, PRICE_LOW, SPORTS, WITHIN, toggleIn, type Filters as F } from "./filters";

/**
 * The sheet sits on the base tone, so its chips step up to raised (the shared Chip is base on canvas). Same shape, same
 * quiet selected state. TODO(ui-native): a `tone` prop on Chip would fold this back in.
 */
function SheetChip({ selected, icon, onPress, children }: { selected?: boolean; icon?: IconName; onPress: () => void; children: string }) {
  return (
    <Press onPress={() => { buzz("light"); onPress(); }} accessibilityRole="button" accessibilityState={{ selected: !!selected }}
      style={{ minHeight: 44, paddingHorizontal: space[4], borderRadius: radius.pill, flexDirection: "row", alignItems: "center", gap: space[2], backgroundColor: selected ? c.surface.selected : c.surface.raised }}>
      {icon && <Icon name={icon} size={16} color={selected ? c.text.primary : c.text.secondary} />}
      <T v="label" tone={selected ? "primary" : "secondary"}>{children}</T>
    </Press>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View style={{ gap: stack.item }}>
      <T v="label" tone="secondary">{title}</T>
      <Row style={{ flexWrap: "wrap", gap: space[2] }}>{children}</Row>
    </View>
  );
}

export function FiltersSheet({ open, onClose, value, onChange, count }: { open: boolean; onClose: () => void; value: F; onChange: (f: F) => void; count: number }) {
  const set = (patch: Partial<F>) => onChange({ ...value, ...patch });
  const x = en.core.explore;
  const go = c.action.go;
  const [before, after] = x.show(count).split(String(count));
  return (
    <BottomSheet
      open={open}
      onClose={onClose}
      title={x.filters}
      closeLabel={en.menu.close}
      footer={
        <Row style={{ gap: space[3] }}>
          <Button variant="ghost" full={false} onPress={() => onChange(EMPTY)}>{x.reset}</Button>
          <Press onPress={onClose} accessibilityLabel={x.show(count)} style={{ flex: 1, height: 56, borderRadius: radius.pill, backgroundColor: go.bg, flexDirection: "row", alignItems: "center", justifyContent: "center" }}>
            <T v="button" style={{ color: go.fg }}>{before}</T>
            <RollingNumber value={String(count)} v="button" color={go.fg} />
            <T v="button" style={{ color: go.fg }}>{after}</T>
          </Press>
        </Row>
      }
    >
      <ScrollView style={{ maxHeight: 440 }} showsVerticalScrollIndicator={false} contentContainerStyle={{ gap: stack.group, paddingBottom: space[2] }}>
        <Section title={x.sport}>
          {SPORTS.map((s) => <SheetChip key={s} icon={SPORT_ICON[s]} selected={value.sports.includes(s)} onPress={() => set({ sports: toggleIn(value.sports, s) })}>{en.sport[s]}</SheetChip>)}
        </Section>
        <Section title={x.distance}>
          {WITHIN.map((d) => <SheetChip key={d} selected={value.within === d} onPress={() => set({ within: value.within === d ? undefined : d })}>{x.within(`${d} km`)}</SheetChip>)}
          <SheetChip selected={!value.within} onPress={() => set({ within: undefined })}>{x.any}</SheetChip>
        </Section>
        <Section title={x.when}>
          <SheetChip selected={value.when === "today"} onPress={() => set({ when: value.when === "today" ? undefined : "today" })}>{x.today}</SheetChip>
          <SheetChip selected={value.when === "tomorrow"} onPress={() => set({ when: value.when === "tomorrow" ? undefined : "tomorrow" })}>{x.tomorrow}</SheetChip>
        </Section>
        <Section title={x.availability}>
          <SheetChip selected={!!value.availableNow} onPress={() => set({ availableNow: !value.availableNow, liveNow: false })}>{x.availableNow}</SheetChip>
          <SheetChip icon="live" selected={!!value.liveNow} onPress={() => set({ liveNow: !value.liveNow, availableNow: false })}>{x.liveNow}</SheetChip>
        </Section>
        <Section title={x.amenities}>
          {AMENITIES.map((a) => <SheetChip key={a} icon={AMENITY_ICON[a]} selected={value.amenities.includes(a)} onPress={() => set({ amenities: toggleIn(value.amenities, a) })}>{en.amenity[a]}</SheetChip>)}
        </Section>
        <Section title={x.setting}>
          <SheetChip selected={value.setting === "indoor"} onPress={() => set({ setting: value.setting === "indoor" ? undefined : "indoor" })}>{en.arena.indoor}</SheetChip>
          <SheetChip selected={value.setting === "outdoor"} onPress={() => set({ setting: value.setting === "outdoor" ? undefined : "outdoor" })}>{en.arena.outdoor}</SheetChip>
        </Section>
        <Section title={x.price}>
          <SheetChip selected={value.price === "low"} onPress={() => set({ price: value.price === "low" ? undefined : "low" })}>{x.under(naira(PRICE_LOW))}</SheetChip>
          <SheetChip selected={value.price === "mid"} onPress={() => set({ price: value.price === "mid" ? undefined : "mid" })}>{x.between(naira(PRICE_LOW), naira(PRICE_HIGH))}</SheetChip>
          <SheetChip selected={value.price === "high"} onPress={() => set({ price: value.price === "high" ? undefined : "high" })}>{x.over(naira(PRICE_HIGH))}</SheetChip>
        </Section>
        <Section title={x.payment}>
          <SheetChip selected={value.payment === "prepay"} onPress={() => set({ payment: value.payment === "prepay" ? undefined : "prepay" })}>{en.policy.prepay}</SheetChip>
          <SheetChip selected={value.payment === "pay_at_venue"} onPress={() => set({ payment: value.payment === "pay_at_venue" ? undefined : "pay_at_venue" })}>{en.policy.payAtVenue}</SheetChip>
        </Section>
        <Section title={en.arena.verified}>
          <SheetChip icon="verified" selected={!!value.verified} onPress={() => set({ verified: !value.verified })}>{x.verifiedOnly}</SheetChip>
        </Section>
      </ScrollView>
    </BottomSheet>
  );
}
