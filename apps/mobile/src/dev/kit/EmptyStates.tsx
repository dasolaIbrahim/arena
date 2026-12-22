// The phone kit's empty states: one for every screen that can be empty (team meeting, 20 Dec 2026: "add more empty-state designs to the design system").
import { T } from "@arena/ui-native";
import { Section } from "./parts";

export function EmptyStatesKit() {
  return (
    <Section title="Empty states" note="One per screen · a reason and one way forward">
      <T v="body" tone="secondary">Coming in today's pass.</T>
    </Section>
  );
}
