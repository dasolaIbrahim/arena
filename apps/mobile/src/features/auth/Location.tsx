// P04 Location: the pin over court lines, one honest sentence, allow or pick an area. Denied players keep an area chip
// and a way to Settings. Then Preferences (P05) for a player who has none yet.
import { useState } from "react";
import { Linking, ScrollView, View } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import Animated, { FadeIn, ReduceMotion } from "react-native-reanimated";
import { PinMark } from "@arena/brand/native";
import { en } from "@arena/copy";
import { BottomSheet, Button, Chip, CourtLines, Icon, Press, Row, Rows, T, buzz, c, dur, ease, space, stack } from "@arena/ui-native";
import { useApp } from "@/lib/store";
import { AuthFrame } from "./AuthFrame";
import { areas } from "./data";
import { afterAuth, param } from "./session";

export function Location() {
  const router = useRouter();
  const { returnTo } = useLocalSearchParams<{ returnTo?: string }>();
  const location = useApp((s) => s.location);
  const area = useApp((s) => s.area);
  const [sheet, setSheet] = useState(false);
  // A player who hasn't told us what they play gets the last step (P05, skippable); everyone else goes straight on.
  const finish = () => {
    const next = param(returnTo) || undefined;
    if (useApp.getState().session?.user.prefs) router.replace(afterAuth(next));
    else router.push({ pathname: "/preferences", params: { returnTo: next ?? "" } });
  };

  // TODO(native): ask the OS through expo-location when the team adds it; the prototype records the answer and moves on.
  const allow = () => { useApp.getState().setLocation("granted"); finish(); };
  const pick = (a: string) => { buzz("light"); useApp.getState().setLocation("denied", a); setSheet(false); finish(); };

  return (
    <AuthFrame
      step={3}
      title={en.core.auth.locationTitle}
      lede={en.permission.location}
      actions={
        <>
          <Button variant="go" icon="location" onPress={allow}>{en.permission.locationAction}</Button>
          <Button variant="ghost" onPress={() => setSheet(true)}>{en.core.auth.chooseArea}</Button>
        </>
      }
    >
      <View style={{ flex: 1, gap: stack.group }}>
        <Animated.View entering={FadeIn.duration(dur.enter).easing(ease).reduceMotion(ReduceMotion.System)} style={{ alignItems: "center", justifyContent: "center", paddingVertical: space[6] }}>
          <CourtLines width={240} color={c.line.strong} />
          <View style={{ position: "absolute", alignItems: "center" }}>
            <PinMark size={72} dot="live" />
          </View>
        </Animated.View>
        {location === "denied" && (
          <View style={{ gap: stack.item }}>
            <Row style={{ gap: space[3] }}>
              <Chip selected icon="location" onPress={() => setSheet(true)}>{area}</Chip>
              <T v="caption" tone="secondary" style={{ flex: 1 }}>{en.core.auth.nearArea(area)}</T>
            </Row>
            <Row style={{ gap: space[2], flexWrap: "wrap" }}>
              <T v="caption" tone="secondary">{en.core.auth.settingsNote}</T>
              <Press onPress={() => void Linking.openSettings()} accessibilityRole="link" style={{ minHeight: 24, justifyContent: "center" }}>
                <T v="label" tone="link">{en.core.auth.openSettings}</T>
              </Press>
            </Row>
          </View>
        )}
      </View>

      <BottomSheet open={sheet} onClose={() => setSheet(false)} title={en.core.auth.pickArea} closeLabel={en.menu.close}>
        <ScrollView style={{ maxHeight: 440 }} showsVerticalScrollIndicator={false}>
          <Rows>
            {areas().map((a) => {
              const on = location === "denied" && a === area;
              return (
                <Press key={a} onPress={() => pick(a)} accessibilityState={{ selected: on }} style={{ minHeight: 52, flexDirection: "row", alignItems: "center", gap: space[3] }}>
                  <T v="body" style={{ flex: 1 }}>{a}</T>
                  {on && <Icon name="check" size={20} />}
                </Press>
              );
            })}
          </Rows>
        </ScrollView>
      </BottomSheet>
    </AuthFrame>
  );
}
