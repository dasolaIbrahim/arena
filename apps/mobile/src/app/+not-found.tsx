// Any link the app doesn't know (a mistyped or old deep link). In the product's own look, not Expo's "Unmatched Route"
// page: the empty-state court, one line, and one way back. Home for players, Today in merchant mode; "/" sends a first
// visit to the walkthrough instead.
import { View } from "react-native";
import { useRouter } from "expo-router";
import { en } from "@arena/copy";
import { Button, EmptyState, Rise } from "@arena/ui-native";
import { Screen } from "@/features/shared/Screen";
import { useApp } from "@/lib/store";

export default function NotFound() {
  const router = useRouter();
  const merchant = useApp((s) => s.mode === "merchant");
  return (
    <Screen scroll={false} bottom="none">
      <Rise style={{ flex: 1, justifyContent: "center" }}>
        <View accessibilityRole="alert">
          <EmptyState art="pin" title={en.notFound.title} body={en.notFound.body} />
        </View>
      </Rise>
      <Button onPress={() => router.replace("/")}>{merchant ? en.notFound.today : en.notFound.home}</Button>
    </Screen>
  );
}
