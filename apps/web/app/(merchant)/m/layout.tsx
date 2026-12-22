import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Shell } from "@/features/merchant/Shell";

// The owner's web dashboard (docs/screens/merchant_web.md): the Dugout on a laptop. Every screen under /m reads
// through features/merchant/data.ts (the TODO(api) module) and sits inside this shell. Static export, not indexed.
export const metadata: Metadata = {
  title: { default: "Dashboard · ARENA", template: "%s · ARENA" },
  robots: { index: false, follow: false },
};

export default function MerchantLayout({ children }: { children: ReactNode }) {
  return <Shell>{children}</Shell>;
}
