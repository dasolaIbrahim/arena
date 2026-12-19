// M01: which arena to run. All of the venue (lanes side by side) or one pitch. Opens from the mode pill, and the first
// time an owner with more than one arena lands in merchant mode.
import { View } from "react-native";
import { en, statusLine } from "@arena/copy";
import { BottomSheet, Icon, Press, Rows, StatusBadge, T, c, radius, space, stack } from "@arena/ui-native";
import { useApp } from "@/lib/store";
import { ownerId, ownerName, useOwnerArenas } from "./data";
import { useMerchantUi } from "./ui";

export function ArenaChooser() {
  const open = useMerchantUi((s) => s.chooserOpen);
  const setOpen = useMerchantUi((s) => s.openChooser);
  const current = useApp((s) => s.merchantArenaId);
  const setMode = useApp((s) => s.setMode);
  const { data: arenas = [] } = useOwnerArenas();
  const pick = (id: string) => { setMode("merchant", id); setOpen(false); };
  const allOn = !arenas.some((a) => a.id === current);
  const row = (label: string, note: string | undefined, on: boolean, onPress: () => void, trailing?: React.ReactNode) => (
    <Press key={label} onPress={onPress} accessibilityRole="radio" accessibilityState={{ checked: on }}
      style={{ minHeight: 64, paddingHorizontal: space[4], marginHorizontal: -space[4], borderRadius: radius.md, flexDirection: "row", alignItems: "center", gap: space[4], backgroundColor: on ? c.surface.selected : "transparent" }}>
      <View style={{ flex: 1, gap: stack.pair }}>
        <T v="bodyStrong">{label}</T>
        {note && <T v="caption" tone="secondary">{note}</T>}
      </View>
      {trailing}
      {on && <Icon name="check" size={20} />}
    </Press>
  );
  return (
    <BottomSheet open={open} onClose={() => setOpen(false)} title={en.merchant.chooser.title} closeLabel={en.menu.close}>
      <Rows>
        {row(en.merchant.chooser.all(ownerName), en.merchant.chooser.allNote(arenas.length), allOn, () => pick(ownerId))}
        {arenas.map((a) => row(a.name, undefined, a.id === current, () => pick(a.id), <StatusBadge status={a.status} size="dot">{statusLine(a)}</StatusBadge>))}
      </Rows>
    </BottomSheet>
  );
}
