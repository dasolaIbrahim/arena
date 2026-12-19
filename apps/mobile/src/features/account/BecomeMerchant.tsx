// P27 Become a merchant: a Night hero with the pin and one line, three reasons, what you need, Start.
import { View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { PinMark } from "@arena/brand/native";
import { en } from "@arena/copy";
import type { IconName } from "@arena/icons";
import { Button, Icon, IconButton, Row, T, c, gutter, space, stack } from "@arena/ui-native";
import { Screen } from "@/features/shared/Screen";
import { BottomBar, Group, GroupRow, SectionLabel, Settle, Shell, href, useScenarioParam } from "@/features/bookings/lib";

const BENEFIT_ICONS: IconName[] = ["calendar", "list", "card"];
const NEED_ICONS: IconName[] = ["verified", "camera", "location"];

export function BecomeMerchantScreen() {
  useScenarioParam();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  return (
    <Shell bar={<BottomBar><Button variant="go" onPress={() => router.push(href("/merchant-signup"))}>{en.account.start}</Button></BottomBar>}>
    <Screen bottom="bar" gutters={false} top={false}>
      <Settle i={0} style={{ backgroundColor: c.surface.panel, paddingTop: insets.top + space[3], paddingHorizontal: gutter, paddingBottom: stack.section, gap: stack.block }}>
        <Row style={{ minHeight: 44 }}><IconButton icon="back" label={en.actions.back} tone="plain" onPress={() => router.back()} /></Row>
        <PinMark size={64} status="live" pulse />
        <View style={{ gap: stack.item }}>
          <T v="displayM" tone="onPanel" accessibilityRole="header">{en.account.merchantTitle}</T>
          <T v="body" tone="onPanelMuted">{en.account.merchantLine}</T>
        </View>
      </Settle>

      <View style={{ paddingHorizontal: gutter, paddingTop: stack.section, gap: stack.section }}>
        <Settle i={1} style={{ gap: stack.group }}>
          {en.account.benefits.map(([title, line], i) => (
            <Row key={title} style={{ gap: space[4], alignItems: "flex-start" }}>
              <View style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: c.surface.base, alignItems: "center", justifyContent: "center" }}>
                <Icon name={BENEFIT_ICONS[i] ?? "check"} size={20} />
              </View>
              <View style={{ flex: 1, gap: stack.pair, paddingTop: space[1] }}>
                <T v="bodyStrong">{title}</T>
                <T v="caption" tone="secondary">{line}</T>
              </View>
            </Row>
          ))}
        </Settle>

        <Settle i={2} style={{ gap: stack.item }}>
          <SectionLabel>{en.account.youNeed}</SectionLabel>
          <Group>
            {en.account.needs.map((n, i) => <GroupRow key={n} label={n} icon={NEED_ICONS[i]} />)}
          </Group>
        </Settle>
      </View>
    </Screen>
    </Shell>
  );
}
