import type { ReactNode } from "react";
import { KitchenSinkClient } from "../../kitchen-sink/ClientOnly";
import { KS_SECTIONS } from "../../kitchen-sink/sections";
import { AppPage } from "../AppPage";
import { EmptyStatesWeb } from "./EmptyStates";

export const metadata = { title: "Web components" };

const items: { id: string; label: string; content: ReactNode }[] = KS_SECTIONS.map(([id, label]) => ({ id, label, content: <KitchenSinkClient embedded only={id} /> }));
// The dashboard's empty states, after Status (team meeting, 20 Dec 2026: "add more empty-state designs to the design system").
items.splice(items.findIndex((i) => i.id === "status") + 1, 0, { id: "empty", label: "Empty states", content: <EmptyStatesWeb /> });

/** The web components, one group at a time (the components load only on this page, in the browser). */
export default function WebComponents() {
  return <AppPage title="Web components" wide items={items} />;
}
