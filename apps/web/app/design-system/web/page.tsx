import { KitchenSinkClient } from "../../kitchen-sink/ClientOnly";
import { KS_SECTIONS } from "../../kitchen-sink/sections";
import { AppPage } from "../AppPage";

export const metadata = { title: "Web components" };

/** The web components, one group at a time (the components load only on this page, in the browser). */
export default function WebComponents() {
  return (
    <AppPage
      title="Web components"
      wide
      items={KS_SECTIONS.map(([id, label]) => ({ id, label, content: <KitchenSinkClient embedded only={id} /> }))}
    />
  );
}
