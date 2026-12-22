import type { Metadata } from "next";
import { Overview } from "@/features/merchant/screens/Overview";

export const metadata: Metadata = { title: "Overview" };

export default function OverviewPage() {
  return <Overview />;
}
