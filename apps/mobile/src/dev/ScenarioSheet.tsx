// The scenario switcher on mobile (dev only): the same groups as the web panel, in a bottom sheet. Studio tooling, not
// product UI, so its words live here rather than in @arena/copy.
import { useEffect, useState } from "react";
import { ScrollView, View } from "react-native";
import { SCENARIOS, SCENARIO_GROUPS, onScenarios, scenarios, setScenarios, toggleScenario, type Scenario } from "@arena/mocks";
import { BottomSheet, Button, Icon, Press, Row, T, c, space } from "@arena/ui-native";

export function useScenarios() {
  const [on, setOn] = useState<ReadonlySet<Scenario>>(() => new Set(scenarios()));
  useEffect(() => onScenarios((next) => setOn(new Set(next))), []);
  return on;
}

export function ScenarioSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const on = useScenarios();
  return (
    <BottomSheet open={open} onClose={onClose} title="Scenarios" footer={<Button variant="secondary" size="m" onPress={() => setScenarios([])}>Reset</Button>}>
      <ScrollView style={{ maxHeight: 460 }} contentContainerStyle={{ gap: space[6], paddingBottom: space[2] }}>
        {SCENARIO_GROUPS.map(([group, list]) => (
          <View key={group} style={{ gap: space[1] }}>
            <T v="label" tone="secondary">{group}</T>
            {list.map((k) => {
              const checked = on.has(k);
              return (
                <Press key={k} accessibilityRole="checkbox" accessibilityState={{ checked }} onPress={() => toggleScenario(k)}
                  style={{ minHeight: 48, flexDirection: "row", alignItems: "center", gap: space[3] }}>
                  <View style={{ width: 24, height: 24, borderRadius: 8, alignItems: "center", justifyContent: "center", backgroundColor: checked ? c.surface.selected : c.surface.raised }}>
                    {checked && <Icon name="check" size={16} />}
                  </View>
                  <T v="body" style={{ flex: 1 }}>{SCENARIOS[k]}</T>
                </Press>
              );
            })}
          </View>
        ))}
      </ScrollView>
    </BottomSheet>
  );
}

/** The small dev pill that opens the sheet, with a count when any scenario is on. */
export function ScenarioToggle({ onPress }: { onPress: () => void }) {
  const on = useScenarios();
  return (
    <Press onPress={onPress} accessibilityLabel="Scenarios" style={{ minHeight: 44, paddingHorizontal: space[4], borderRadius: 999, backgroundColor: c.surface.raised, flexDirection: "row", alignItems: "center", gap: space[2] }}>
      <Row style={{ gap: space[2] }}>
        <Icon name="filter" size={16} />
        <T v="label">{on.size ? `Scenarios · ${on.size}` : "Scenarios"}</T>
      </Row>
    </Press>
  );
}
