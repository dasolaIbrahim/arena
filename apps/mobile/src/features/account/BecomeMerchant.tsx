// P27 Become a merchant: a Signal hero with the pin and one line over a pitch drawn in Black, three reasons, what you need,
// Start. Signal as a ground here is the owner's call (19 Dec 2026: "add background visuals to this, and use the bright
// green"); type and the mark are Black on it (Black on Signal passes AAA).
// The owner start begins here (owner, 22 Dec 2026, 13:16: "the merchant onboarding flow … is no where to be found"):
// Start → the sign-up chooser (a phone number and password, Apple, Google or a social account; skipped when signed in)
// → the business, NIN and ID photo (M02) → the first arena → Today. Under Start, the quiet way in for an owner who has an
// account: Log in → the same chooser → merchant Today. No codes anywhere (owner, 22 Dec 2026, 14:10).
import { StyleSheet, View } from "react-native";
import { StatusBar } from "expo-status-bar";
import Svg, { Circle, G, Path, Rect } from "react-native-svg";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { HEAD_PATH, PinMark, svgA11y } from "@arena/brand/native";
import { palette } from "@arena/tokens";
import { en } from "@arena/copy";
import type { IconName } from "@arena/icons";
import { Button, Icon, IconButton, Row, T, c, gutter, space, stack, type } from "@arena/ui-native";
import { Screen } from "@/features/shared/Screen";
import { BottomBar, Group, GroupRow, SectionLabel, Settle, Shell, useScenarioParam } from "@/features/bookings/lib";
import { useGoBack } from "@/features/shared/actions";
import { OwnerLoginLink } from "@/features/merchant/setup";
import { useApp } from "@/lib/store";

const BENEFIT_ICONS: IconName[] = ["calendar", "list", "card"];
const NEED_ICONS: IconName[] = ["verified", "camera", "location"];

export function BecomeMerchantScreen() {
  useScenarioParam();
  const router = useRouter();
  const goBack = useGoBack("/profile");
  const insets = useSafeAreaInsets();
  const signedIn = useApp((s) => !!s.session);
  // Signed in: straight to the business details. Otherwise the ways in first, as an owner (no player steps).
  const start = () => (signedIn ? router.push({ pathname: "/merchant-signup", params: { start: "1" } }) : router.push({ pathname: "/sign-up", params: { role: "owner" } }));
  return (
    <Shell bar={
      <BottomBar>
        <Button variant="go" onPress={start}>{en.account.start}</Button>
        {!signedIn && <OwnerLoginLink onPress={() => router.push({ pathname: "/log-in", params: { role: "owner" } })} />}
      </BottomBar>
    }>
    <Screen bottom="bar" gutters={false} top={false}>
      <StatusBar style="light" />
      {/* Night, not Signal: the owner, 23 Dec 2026, about 01:44: "Tone down this green". Signal stays for the one button and the live dot (CLAUDE.md, docs/15 p 10: the mark in colour on Night). */}
      <Settle i={0} style={{ backgroundColor: palette.night, overflow: "hidden", paddingTop: insets.top + space[3], paddingHorizontal: gutter, paddingBottom: stack.section, gap: stack.block }}>
        <FillArt />
        <Row style={{ minHeight: 44 }}><IconButton icon="back" label={en.actions.back} tone="plain" color={palette.chalk} onPress={goBack} /></Row>
        <PinMark size={64} />
        <View style={{ gap: stack.item }}>
          <T v="displayM" accessibilityRole="header">{en.account.merchantTitle}</T>
          <T v="body" style={{ color: palette.mint, maxWidth: 300 }}>{en.account.merchantLine}</T>
        </View>
      </Settle>

      {/* The bar holds Start and the log-in line, taller than the standard bar, so the last group clears it. */}
      <View style={{ paddingHorizontal: gutter, paddingTop: stack.section, paddingBottom: signedIn ? 0 : space[12], gap: stack.section }}>
        <Settle i={1} style={{ gap: stack.group }}>
          {en.account.benefits.map(([title, line], i) => (
            <Row key={title} style={{ gap: space[4], alignItems: "flex-start" }}>
              {/* The icon stands on its own beside the words, no tile (QA 22 Dec 2026), centred on the title's line. */}
              <View style={{ height: type.bodyStrong.lineHeight, justifyContent: "center" }}>
                <Icon name={BENEFIT_ICONS[i] ?? "check"} size={24} color={c.text.secondary} />
              </View>
              <View style={{ flex: 1, gap: stack.pair }}>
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

/** Behind the hero, top right and clear of the words: a pitch in faint Black lines running off the edge, three quiet pins on it. */
function FillArt() {
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <Svg width="100%" height="100%" viewBox="0 0 390 340" preserveAspectRatio="xMaxYMin slice" {...svgA11y()}>
        <G fill="none" stroke={palette.pitch} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" opacity={0.5}>
          <Rect x={176} y={28} width={300} height={136} rx={14} />
          <Path d="M330 28v136" />
          <Circle cx={330} cy={96} r={28} />
          <Path d="M176 66h30v60h-30" />
          <Path d="M176 82h12v28h-12" />
        </G>
        <G fill={palette.pitch} opacity={0.45}>
          <Path d={HEAD_PATH} transform="translate(236 40) scale(0.52)" />
          <Path d={HEAD_PATH} transform="translate(352 104) scale(0.52)" />
          <Path d={HEAD_PATH} transform="translate(270 110) scale(0.44)" />
        </G>
      </Svg>
    </View>
  );
}
