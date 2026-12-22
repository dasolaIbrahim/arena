import type { Metadata } from "next";
import { Analytics } from "@/features/merchant/screens/Analytics";

export const metadata: Metadata = { title: "Analytics" };

export default function AnalyticsPage() {
  return <Analytics />;
}
