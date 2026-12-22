// P22 Create post: camera or gallery (mocked until expo-image-picker lands), a 4:5 preview with the compressed size, a
// caption, the arena tag suggested from your last games, where else to share, then Post. The upload shows in the feed.
import { useState } from "react";
import { Linking, View } from "react-native";
import { Image } from "expo-image";
import { useLocalSearchParams, useRouter } from "expo-router";
import { en } from "@arena/copy";
import { arenaName } from "@arena/format";
import { Banner, Button, c, Chip, Icon, imageFade, Input, photoUri, Press, radius, Row, space, stack, Switch, T } from "@arena/ui-native";
import { Screen, TopBar } from "@/features/shared/Screen";
import { BottomBar, ChipRow, Group, GroupRow, SwitchRow, Headline, Settle, Shell, one, useRequireSession, useScenarioParam } from "@/features/bookings/lib";
import { RECENT_ARENA_IDS, arenaOf, megabytes, startUpload, useFeedLocal } from "./data";

const PICKS = { camera: "/tiles/pitch-player.jpg", gallery: "/tiles/night-run.jpg" } as const;
const COMPRESSED_BYTES = 1_100_000;

export function CreatePostScreen() {
  useScenarioParam();
  const router = useRouter();
  const need = useRequireSession();
  const { perm } = useLocalSearchParams<{ perm?: string }>();
  const denied = one(perm) === "denied";
  const [photo, setPhoto] = useState<string>();
  const [caption, setCaption] = useState("");
  const [arenaId, setArenaId] = useState<string>(RECENT_ARENA_IDS[0]);
  const [also, setAlso] = useState({ whatsapp: false, instagram: false });
  const post = () => need(() => {
    const id = `local_${Date.now()}`;
    useFeedLocal.getState().add({ id, arenaId, caption, photo: photo!, status: "uploading", progress: 0, at: new Date().toISOString() });
    startUpload(id);
    router.replace("/live");
  });
  return (
    <Shell bar={photo ? <BottomBar><Button variant="go" icon="share" onPress={post}>{en.live.post}</Button></BottomBar> : undefined}>
    <Screen bottom={photo ? "bar" : "none"}>
      <TopBar onBack="router" />
      <Headline>{en.live.newPost}</Headline>
      {!photo ? (
        <Settle i={0} style={{ gap: stack.group }}>
          {denied && <Banner tone="warning" action={en.core.auth.openSettings} onAction={() => void Linking.openSettings()}>{en.permission.camera}</Banner>}
          <Row style={{ gap: space[3] }}>
            <Source icon="camera" label={en.live.camera} disabled={denied} onPress={() => setPhoto(PICKS.camera)} />
            <Source icon="gallery" label={en.live.gallery} onPress={() => setPhoto(PICKS.gallery)} />
          </Row>
        </Settle>
      ) : (
        <Settle i={0} style={{ gap: stack.block }}>
          <View style={{ gap: stack.item }}>
            <View style={{ aspectRatio: 4 / 5, borderRadius: radius.lg, overflow: "hidden", backgroundColor: c.surface.base }}>
              <Image source={photoUri(photo)} alt="" accessible={false} style={{ flex: 1 }} contentFit="cover" transition={imageFade()} />
              <View style={{ position: "absolute", top: space[3], right: space[3] }}>
                <Press onPress={() => setPhoto(undefined)} accessibilityLabel={en.menu.close} style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: c.surface.scrim, alignItems: "center", justifyContent: "center" }}>
                  <Icon name="close" size={20} />
                </Press>
              </View>
            </View>
            <T v="caption" tone="secondary">{en.live.compressed(megabytes(COMPRESSED_BYTES))}</T>
          </View>
          <Input label={en.live.caption} placeholder={en.live.captionHint} value={caption} onChangeText={setCaption} multiline />
          <View style={{ gap: stack.item }}>
            <T v="label" tone="secondary">{en.live.tagArena}</T>
            <ChipRow>
              {RECENT_ARENA_IDS.map((id) => { const a = arenaOf(id); return a ? <Chip key={id} selected={arenaId === id} onPress={() => setArenaId(id)}>{arenaName(a)}</Chip> : null; })}
            </ChipRow>
          </View>
          <View style={{ gap: stack.item }}>
            <T v="label" tone="secondary">{en.live.shareTo}</T>
            <Group>
              <SwitchRow value disabled label={en.live.feed} />
              <SwitchRow value={also.whatsapp} onChange={(v) => setAlso((s) => ({ ...s, whatsapp: v }))} label={en.live.whatsapp} />
              <SwitchRow value={also.instagram} onChange={(v) => setAlso((s) => ({ ...s, instagram: v }))} label={en.live.instagram} />
            </Group>
          </View>
        </Settle>
      )}
    </Screen>
    </Shell>
  );
}

function Source({ icon, label, onPress, disabled }: { icon: "camera" | "gallery"; label: string; onPress: () => void; disabled?: boolean }) {
  return (
    <Press onPress={onPress} disabled={disabled} accessibilityLabel={label} accessibilityState={{ disabled: !!disabled }}
      style={{ flex: 1, height: 132, borderRadius: radius.lg, backgroundColor: c.surface.base, alignItems: "center", justifyContent: "center", gap: space[3], opacity: disabled ? 0.5 : 1 }}>
      <Icon name={icon} size={32} />
      <T v="label">{label}</T>
    </Press>
  );
}
