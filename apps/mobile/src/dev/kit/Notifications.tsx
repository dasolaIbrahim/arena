// Push notifications as ARENA sends them, on iOS and on Android, with the same status symbols (team meeting action items, 20 Dec 2026).
import { T } from "@arena/ui-native";
import { Section } from "./parts";

export function NotificationsKit() {
  return (
    <Section title="Notifications" note="The same status on iOS and Android">
      <T v="body" tone="secondary">Coming in today's pass.</T>
    </Section>
  );
}
