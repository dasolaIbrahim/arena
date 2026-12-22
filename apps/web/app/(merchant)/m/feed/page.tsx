import type { Metadata } from "next";
import { en } from "@arena/copy";
import { LiveFeed } from "@/features/merchant/screens/LiveFeed";

export const metadata: Metadata = { title: en.merchantWeb.nav.feed };

export default function FeedPage() {
  return <LiveFeed />;
}
