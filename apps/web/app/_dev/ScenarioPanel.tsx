"use client";
import { useEffect } from "react";
import { initScenarios } from "@arena/mocks";

/**
 * The scenario reader (studio only). The switcher's button and panel came off every screen (owner, 22 Dec 2026, 13:42:
 * "remove the \"Scenerio\" badges from all UI"); a link still opens a screen in a state (?scenario=offline,strike_1),
 * which the studio's screenshots use. Mounted first in the shell, so it runs before any screen's first query.
 */
export function ScenarioPanel() {
  useEffect(() => {
    initScenarios();
  }, []);
  return null;
}
