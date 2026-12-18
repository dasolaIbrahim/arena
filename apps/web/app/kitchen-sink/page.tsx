import type { Metadata } from "next";
import { KitchenSinkClient } from "./ClientOnly";

export const metadata: Metadata = { title: "Kitchen Sink · ARENA" };

/** Every component in every state (docs/04 §7), dark only (owner, 18 Dec 2026). The Phase 2 gate is reviewed here. */
export default function Page() {
  return (
    <main>
      <KitchenSinkClient />
    </main>
  );
}
