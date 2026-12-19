// Studio affordance: when a scenario is switched on or off in the Scenarios sheet, every cached query refetches, so each
// designed state (offline, empty, blocked, a taken slot) is reachable without reloading the app.
import { useEffect, useRef } from "react";
import { queryClient } from "@/lib/query";
import { useScenarios } from "@/dev/ScenarioSheet";

export function useRefetchOnScenario() {
  const on = useScenarios();
  const key = [...on].sort().join(",");
  const last = useRef(key);
  useEffect(() => {
    if (last.current === key) return;
    last.current = key;
    void queryClient.invalidateQueries();
  }, [key]);
}
