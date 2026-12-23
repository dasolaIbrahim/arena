import type { ReactNode } from "react";
import { KitchenSinkClient } from "../../kitchen-sink/ClientOnly";
import { KS_SECTIONS } from "../../kitchen-sink/sections";
import { AppPage } from "../AppPage";
import { EmailsWeb } from "./Emails";
import { EmptyStatesWeb } from "./EmptyStates";
import { OwnerStart } from "./OwnerStart";
import { ShareWeb } from "./Share";

export const metadata = { title: "Web components" };

const items: { id: string; label: string; content: ReactNode }[] = KS_SECTIONS.map(([id, label]) => ({ id, label, content: <KitchenSinkClient embedded only={id} /> }));
// The dashboard's empty states, after Status (team meeting, 20 Dec 2026: "add more empty-state designs to the design system").
items.splice(items.findIndex((i) => i.id === "status") + 1, 0, { id: "empty", label: "Empty states", content: <EmptyStatesWeb /> });
// The owner start's parts, after Owner (owner, 22 Dec 2026: "always update the design system as we add new components").
items.splice(items.findIndex((i) => i.id === "owner") + 1, 0, { id: "start", label: "Owner start", content: <OwnerStart /> });
// Sharing, last (owner, 22 Dec 2026, about 14:36: everything shared goes out as its designed card).
items.push({ id: "share", label: "Sharing", content: <ShareWeb /> });
// Emails, after Sharing (owner, 23 Dec 2026, 01:32: "email templates, for all email templates scenerios"): the kit's blocks and one email.
items.push({ id: "emails", label: "Emails", content: <EmailsWeb /> });

/** The web components, one group at a time (the components load only on this page, in the browser). */
export default function WebComponents() {
  return <AppPage title="Web components" wide items={items} />;
}
