"use client";
import { useEffect, useState } from "react";
import { SCENARIOS, SCENARIO_GROUPS, initScenarios, onScenarios, scenarios, setScenarios, toggleScenario, type Scenario } from "@arena/mocks";
import { Icon } from "@arena/ui-web";
import s from "./dev.module.css";

const GROUPS = SCENARIO_GROUPS;

/**
 * The scenario switcher (dev only): every state a screen can be in, one tap away. Saved in localStorage and readable
 * from the URL (?scenario=offline,strike_1), so a link opens a screen in that state. Studio tooling, not product UI.
 */
export function ScenarioPanel() {
  const [open, setOpen] = useState(false);
  const [on, setOn] = useState<ReadonlySet<Scenario>>(new Set());
  useEffect(() => {
    initScenarios();
    setOn(new Set(scenarios()));
    return onScenarios((next) => setOn(new Set(next)));
  }, []);
  return (
    <div className={s.dock}>
      {open && (
        <div className={s.panel} role="dialog" aria-label="Scenarios">
          <div className={s.panelHead}>
            <span className="t-title-m">Scenarios</span>
            <button type="button" className={`t-label ${s.reset}`} onClick={() => setScenarios([])}>Reset</button>
          </div>
          <div className={s.groups}>
            {GROUPS.map(([g, list]) => (
              <section key={g} className={s.group}>
                <h3 className={`t-label ${s.groupName}`}>{g}</h3>
                {list.map((k) => (
                  <label key={k} className={s.row}>
                    <input type="checkbox" checked={on.has(k)} onChange={() => toggleScenario(k)} />
                    <span className="t-body">{SCENARIOS[k]}</span>
                  </label>
                ))}
              </section>
            ))}
          </div>
        </div>
      )}
      <button type="button" className={`t-label ${s.toggle}`} onClick={() => setOpen((o) => !o)} aria-expanded={open}>
        <Icon name="filter" size={16} />
        Scenarios{on.size ? ` · ${on.size}` : ""}
      </button>
    </div>
  );
}
