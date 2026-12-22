import type { Metadata } from "next";
import { Moderation } from "@/features/admin/screens/Moderation";

export const metadata: Metadata = { title: "Moderation" };

export default function ModerationPage() {
  return <Moderation />;
}
