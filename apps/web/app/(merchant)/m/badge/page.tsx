import type { Metadata } from "next";
import { Badge } from "@/features/merchant/screens/Badge";

export const metadata: Metadata = { title: "Verified badge" };

export default function BadgePage() {
  return <Badge />;
}
