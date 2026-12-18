import { useEffect, useState } from "react";
import { ApiError, type Arena } from "@arena/api";
import { en } from "@arena/copy";
import { onScenarios } from "@arena/mocks";
import { ArenaCard, ArenaCardSkeleton, Banner, EmptyState } from "@arena/ui-web";
import { api } from "@/lib/api";
import { Section, Spec } from "./Section";
import s from "./ks.module.css";

type State = { kind: "loading" } | { kind: "ready"; items: Arena[] } | { kind: "error"; code: ApiError["code"] };

/** Arenas near you, through the mock API. Flip a scenario (offline, slow, server error, empty) and this follows. */
export function Live() {
  const [state, setState] = useState<State>({ kind: "loading" });
  const [n, setN] = useState(0);
  useEffect(() => onScenarios(() => setN((x) => x + 1)), []);
  useEffect(() => {
    let live = true;
    setState({ kind: "loading" });
    api().arenas.search({ sort: "now" })
      .then((p) => live && setState({ kind: "ready", items: p.items.slice(0, 2) }))
      .catch((e: unknown) => live && setState({ kind: "error", code: e instanceof ApiError ? e.code : "server_error" }));
    return () => { live = false; };
  }, [n]);
  return (
    <Section id="live" title="Through the mock API" note="Open Scenarios (bottom right) and switch on offline, slow network, server error or empty">
      <div className={s.phones}>
        <Spec label={`Near you · ${state.kind}`}>
          <div className={s.phone}>
            {state.kind === "loading" && <><ArenaCardSkeleton /><ArenaCardSkeleton /></>}
            {state.kind === "error" && <Banner tone={state.code === "offline" ? "offline" : "warning"} action={en.actions.retry} onAction={() => setN((x) => x + 1)}>{en.errors[state.code]}</Banner>}
            {state.kind === "ready" && state.items.length === 0 && <EmptyState title="No arenas near you yet" body={en.empty.search("5-a-side")} />}
            {state.kind === "ready" && state.items.map((a, i) => <ArenaCard key={a.id} arena={a} onOpen={() => {}} onSave={() => {}} priority={i === 0} />)}
          </div>
        </Spec>
      </div>
    </Section>
  );
}
