import { useLocalSearchParams } from "expo-router";
import { WalkthroughScreen } from "@/features/walkthrough/WalkthroughScreen";

/** Studio only: `?p=<0..4>` freezes the stage at that point of the timeline (no autoplay, no splash); `?t=<ms>` freezes the splash. */
const num = (v?: string) => (__DEV__ && v !== undefined && v !== "" && !Number.isNaN(Number(v)) ? Number(v) : undefined);

export default function Walkthrough() {
  const { p, t } = useLocalSearchParams<{ p?: string; t?: string }>();
  return <WalkthroughScreen frozen={num(p)} splashAt={num(t)} />;
}
