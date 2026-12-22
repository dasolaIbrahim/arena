// Your arenas (owner, 22 Dec 2026, 13:16: "i cant fint add arena in merchant mobile"): every arena the owner has, one row
// each with its photo, name, area and status as a symbol and a word (Active · Hidden; nothing waits for review since
// 13:33). A draft not yet published sits on top to finish. Tap an arena to edit it; Add arena is the one action.
// Reached from More (first row), the chooser and Today's ＋.
import { useCallback, useState } from "react";
import { View } from "react-native";
import { useFocusEffect, useRouter } from "expo-router";
import { Image } from "expo-image";
import { en } from "@arena/copy";
import { clock } from "@arena/format";
import { Banner, Button, EmptyState, Icon, Press, Rows, Skeleton, T, c, photoUri, radius, space, stack } from "@arena/ui-native";
import { useScenarios } from "@/dev/ScenarioSheet";
import { href } from "@/features/auth/session";
import { DugoutHeader, DugoutScreen, ToastHost } from "./chrome";
import { readArenaDraft, useMyArenas, type ArenaDraft } from "./arenas";
import { MyArenaRow } from "./setup";
import { useMerchantNow } from "./ui";

const A = en.merchant.addArena;

export function MyArenas() {
  const router = useRouter();
  const now = useMerchantNow();
  const q = useMyArenas();
  const offline = useScenarios().has("offline");
  const [draft, setDraft] = useState<ArenaDraft | null>(() => readArenaDraft());
  // Back from Add arena: the draft may be gone (published) or new, and the list may have changed.
  useFocusEffect(useCallback(() => { setDraft(readArenaDraft()); void q.refetch(); }, [q.refetch])); // eslint-disable-line react-hooks/exhaustive-deps
  const add = () => router.push(href("/add-arena"));
  const list = q.data ?? [];
  const cover = draft?.values.photos.find((p) => p.state === "ready");

  return (
    <View style={{ flex: 1 }}>
      <DugoutScreen header={<DugoutHeader back title={en.merchant.arenas.title} />} bottom="bar" footer={<Button variant="go" icon="plus" onPress={add}>{en.merchant.arenas.add}</Button>}>
        <View style={{ gap: stack.block }}>
          {offline && <Banner tone="offline">{en.offline.banner(clock(new Date(now).toISOString()))}</Banner>}
          {draft && (
            <Press onPress={add} accessibilityLabel={`${draft.values.name.trim() || A.titleNew}, ${en.merchant.arenas.draft(A.steps[draft.step] ?? "")}`}
              style={{ minHeight: 80, paddingVertical: space[4], paddingHorizontal: space[5], borderRadius: radius.lg, backgroundColor: c.surface.base, flexDirection: "row", alignItems: "center", gap: space[4] }}>
              {cover && <Image source={photoUri(cover.url, 56)} alt={cover.alt ?? ""} style={{ width: 56, height: 56, borderRadius: radius.xs }} contentFit="cover" />}
              <View style={{ flex: 1, gap: stack.pair }}>
                <T v="bodyStrong" numberOfLines={1}>{draft.values.name.trim() || A.titleNew}</T>
                <T v="caption" tone="secondary" numberOfLines={1}>{en.merchant.arenas.draft(A.steps[draft.step] ?? "")}</T>
              </View>
              <Icon name="chevron" size={20} color={c.text.tertiary} />
            </Press>
          )}
          {q.isPending ? (
            <View style={{ gap: space[3] }} aria-hidden>{[0, 1, 2].map((i) => <Skeleton key={i} height={80} radius={radius.lg} />)}</View>
          ) : q.isError ? (
            <EmptyState title={en.errors[(q.error as { code?: keyof typeof en.errors }).code ?? "server_error"]} action={en.actions.retry} onAction={() => void q.refetch()} />
          ) : list.length === 0 ? (
            draft ? null : <EmptyState art="pin" title={en.emptyStates.noArenas.title} body={en.emptyStates.noArenas.body} />
          ) : (
            <View style={{ borderRadius: radius.lg, backgroundColor: c.surface.base, paddingHorizontal: space[5] }}>
              <Rows>{list.map((a) => <MyArenaRow key={a.id} arena={a} onPress={() => router.push({ pathname: href("/add-arena") as "/add-arena", params: { id: a.id } })} />)}</Rows>
            </View>
          )}
        </View>
      </DugoutScreen>
      <ToastHost aboveTabs={false} lift={88} />
    </View>
  );
}
