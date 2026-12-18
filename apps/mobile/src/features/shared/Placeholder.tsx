// Studio scaffold for a screen that is not built yet. Replaced screen by screen; never ships.
import { View } from "react-native";
import { T, c, space } from "@arena/ui-native";
import { Screen, TopBar } from "./Screen";

export function Placeholder({ id, title, bottom = "tabs", back }: { id: string; title: string; bottom?: "tabs" | "none"; back?: boolean }) {
  return (
    <Screen bottom={bottom}>
      <TopBar title={title} onBack={back ? "router" : undefined} />
      <View style={{ marginTop: space[12], gap: space[2] }}>
        <T v="caption" tone="secondary">{id}</T>
        <T v="body" tone="secondary" style={{ color: c.text.tertiary }}>In the build.</T>
      </View>
    </Screen>
  );
}
