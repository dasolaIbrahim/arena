import type { Metadata } from "next";
import { en } from "@arena/copy";
import { dateLong } from "@arena/format";
import { showcase } from "@arena/mocks";
import { buildAlerts } from "@/features/push/alerts";
import { PushDemo } from "@/features/push/PushDemo";

// The push notification prototype (owner, 23 Dec 2026: "add the push notification prototype to the last card" of the hub).
export const metadata: Metadata = {
  title: `ARENA · ${en.hub.push.what}`,
  robots: { index: false, follow: false },
};

export default function PushPage() {
  // Built here, on the server, so the dates and amounts are fixed when the site is exported.
  return <PushDemo alerts={buildAlerts()} date={dateLong(showcase.NOW)} />;
}
