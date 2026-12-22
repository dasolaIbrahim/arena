// Which demo scenarios are on, for the screens that change with them (offline, an empty day, a new owner…). The switcher
// sheet and its pill came off every screen on 22 Dec 2026 (owner, 13:42: "remove the \"Scenerio\" badges from all UI").
// Scenarios now come from ?scenario= or from what the app saved; the file keeps its name so the screens' imports stand.
import { useEffect, useState } from "react";
import { onScenarios, scenarios, type Scenario } from "@arena/mocks";

export function useScenarios() {
  const [on, setOn] = useState<ReadonlySet<Scenario>>(() => new Set(scenarios()));
  useEffect(() => onScenarios((next) => setOn(new Set(next))), []);
  return on;
}
