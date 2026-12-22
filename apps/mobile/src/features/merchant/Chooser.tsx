// M01: which arena to run. All of the venue (lanes side by side) or one pitch. Opens from the mode pill, and the first
// time an owner with more than one arena lands in merchant mode. Ends with "Add an arena" (owner, 22 Dec 2026: "i cant
// fint add arena in merchant mobile"); an arena the owner hid says Hidden; an owner with none gets the empty state.
import { View } from "react-native";
import { useRouter } from "expo-router";
import { en, statusLine } from "@arena/copy";
import { BottomSheet, EmptyState, Icon, Press, Rows, StatusBadge, T, c, dur, radius, space, stack } from "@arena/ui-native";
import { useApp } from "@/lib/store";
import { href } from "@/features/auth/session";
import { LISTING_SYMBOL, useMyArenas } from "./arenas";
import { ownerId, ownerName, useOwnerArenas } from "./data";
import { useMerchantUi } from "./ui";

export function ArenaChooser() {
  const router = useRouter();
  const open = useMerchantUi((s) => s.chooserOpen);
  const setOpen = useMerchantUi((s) => s.openChooser);
  const current = useApp((s) => s.merchantArenaId);
  const setMode = useApp((s) => s.setMode);
  const { data: arenas = [] } = useOwnerArenas();
  const { data: mine = [] } = useMyArenas();
  const hidden = new Set(mine.filter((a) => a.status === "hidden").map((a) => a.id));
  const pick = (id: string) => { setMode("merchant", id); setOpen(false); };
  const add = () => { setOpen(false); setTimeout(() => router.push(href("/add-arena")), dur.change); };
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
      {arenas.length === 0 ? (
        <EmptyState art="pin" title={en.emptyStates.noArenas.title} body={en.emptyStates.noArenas.body} action={en.merchant.arenas.add} actionVariant="go" onAction={add} />
      ) : (
        <Rows>
          {arenas.length > 1 && row(en.merchant.chooser.all(ownerName), en.merchant.chooser.allNote(arenas.length), allOn, () => pick(ownerId))}
          {arenas.map((a) => row(a.name, undefined, a.id === current || (arenas.length === 1 && allOn), () => pick(a.id),
            hidden.has(a.id)
              ? <StatusBadge status={LISTING_SYMBOL.hidden} size="dot">{en.merchant.arenas.status.hidden}</StatusBadge>
              : <StatusBadge status={a.status} size="dot">{statusLine(a)}</StatusBadge>))}
          <Press key="add" onPress={add} accessibilityLabel={en.merchant.arenas.addRow}
            style={{ minHeight: 64, flexDirection: "row", alignItems: "center", gap: space[4] }}>
            <Icon name="plus" size={20} color={c.text.secondary} />
            <T v="body" style={{ flex: 1 }}>{en.merchant.arenas.addRow}</T>
            <Icon name="chevron" size={20} color={c.text.tertiary} />
          </Press>
        </Rows>
      )}
    </BottomSheet>
  );
}
