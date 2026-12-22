import type { Metadata } from "next";
import { Disputes } from "@/features/admin/screens/Disputes";

export const metadata: Metadata = { title: "Strike disputes" };

export default function DisputesPage() {
  return <Disputes />;
}
