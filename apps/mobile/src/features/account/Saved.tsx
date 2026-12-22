// P26 Saved arenas: the arenas you've hearted, with their live status, one per row. Swipe left to remove, Undo in a toast.
import { useState } from "react";
import { View } from "react-native";
import Animated, {  } from "react-native-reanimated";
import { useRouter } from "expo-router";
import { useQuery } from "@tanstack/react-query";
import type { Arena } from "@arena/api";
import { en } from "@arena/copy";
import { ArenaRow, dur, EmptyState, fadeOut, ROW_INSET, settle, space, SwipeRow, Toast } from "@arena/ui-native";
import { api } from "@/lib/api";
import { keys } from "@/lib/query";
import { Screen, TopBar, useBottomPad } from "@/features/shared/Screen";
import { Async, Group, Headline, RowsSkeleton, Settle, href, useScenarioParam } from "@/features/bookings/lib";
import { useAccountLocal } from "./data";

export function SavedScreen() {
  useScenarioParam();
  const router = useRouter();
  const saved = useAccountLocal((s) => s.saved);
  const setSaved = useAccountLocal((s) => s.setSaved);
  const [undo, setUndo] = useState<{ id: string; index: number } | null>(null);
  const q = useQuery({ queryKey: keys.arenas({ saved: true }), queryFn: () => api().arenas.search({ limit: 50 }) });
  const pad = useBottomPad("none");
  const remove = (id: string) => { setUndo({ id, index: saved.indexOf(id) }); setSaved(saved.filter((x) => x !== id)); };
  const restore = () => { if (undo) { const next = [...saved]; next.splice(undo.index, 0, undo.id); setSaved(next); setUndo(null); } };
  return (
    <>
      <Screen bottom="none">
        <TopBar onBack="router" />
        <Headline>{en.account.saved}</Headline>
        <Async q={q} skeleton={<RowsSkeleton rows={3} height={64} />}
          empty={(page) => saved.some((id) => page.items.some((a) => a.id === id)) ? null : <EmptyState art="pin" title={en.emptyStates.saved.title} body={en.emptyStates.saved.body} action={en.empty.bookingsAction} onAction={() => router.push("/explore")} />}>
          {(page) => {
            const list = saved.map((id) => page.items.find((a) => a.id === id)).filter((a): a is Arena => !!a);
            return (
              <Settle>
                <Group inset={space[5] + ROW_INSET}>
                  {list.map((a) => (
                    <Animated.View key={a.id} exiting={fadeOut(dur.change)} layout={settle()}>
                      <SwipeRow action={{ label: en.account.clear, icon: "heart", tone: "secondary" }} onAction={() => remove(a.id)}>
                        <View style={{ paddingHorizontal: space[5] }}>
                          <ArenaRow arena={a} onOpen={() => router.push(href(`/arena/${a.id}`))} />
                        </View>
                      </SwipeRow>
                    </Animated.View>
                  ))}
                </Group>
              </Settle>
            );
          }}
        </Async>
      </Screen>
      {undo && (
        <View pointerEvents="box-none" style={{ position: "absolute", left: space[4], right: space[4], bottom: pad + space[4] }}>
          <Toast tone="info" undoLabel={en.account.undo} onUndo={restore} onDismiss={() => setUndo(null)}>{en.account.removed}</Toast>
        </View>
      )}
    </>
  );
}
