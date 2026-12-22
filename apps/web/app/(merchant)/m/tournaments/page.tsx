import type { Metadata } from "next";
import { ComingSoon } from "@/features/merchant/shared";

// Batch 5b. The nav item stays; this panel says what the screen will hold.
export const metadata: Metadata = { title: "Tournaments" };

export default function TournamentsPage() {
  return <ComingSoon page="tournaments" />;
}
