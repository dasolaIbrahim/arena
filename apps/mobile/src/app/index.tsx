// The front door. First open → the walkthrough. After that → Home (browse before sign-up, Phase 0 gate), or the
// merchant's Today when the owner left the app in merchant mode. The Kitchen Sink lives at /kitchen-sink.
import { Redirect } from "expo-router";
import { useApp } from "@/lib/store";

export default function Index() {
  const seen = useApp((s) => s.seenWalkthrough);
  const mode = useApp((s) => s.mode);
  if (!seen) return <Redirect href="/walkthrough" />;
  return <Redirect href={mode === "merchant" ? "/today" : "/home"} />;
}
