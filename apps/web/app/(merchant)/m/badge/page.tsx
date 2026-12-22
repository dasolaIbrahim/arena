import type { Metadata } from "next";
import { ComingSoon } from "@/features/merchant/shared";

// Batch 5b. The nav item stays; this panel says what the screen will hold.
export const metadata: Metadata = { title: "Verified badge" };

export default function BadgePage() {
  return <ComingSoon page="badge" />;
}
