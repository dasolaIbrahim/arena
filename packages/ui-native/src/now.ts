import { useEffect, useState } from "react";
import { Platform } from "react-native";
import * as Haptics from "expo-haptics";

/** The current time, ticking every `everyMs`. Pass `pinned` (ms) to freeze it, as the Kitchen Sink does. */
export function useNow(everyMs = 30_000, pinned?: number): number {
  const [now, setNow] = useState(() => pinned ?? Date.now());
  useEffect(() => {
    if (pinned !== undefined) return;
    const id = setInterval(() => setNow(Date.now()), everyMs);
    return () => clearInterval(id);
  }, [everyMs, pinned]);
  return pinned ?? now;
}

/** Haptics for the moments that matter: a tap on start, a firm tick on success, a double on warning. */
export function buzz(kind: "light" | "success" | "warning" | "error" = "light") {
  if (Platform.OS === "web") return;
  if (kind === "light") void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  else void Haptics.notificationAsync(kind === "success" ? Haptics.NotificationFeedbackType.Success : kind === "warning" ? Haptics.NotificationFeedbackType.Warning : Haptics.NotificationFeedbackType.Error);
}
