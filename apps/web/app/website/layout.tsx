import type { Metadata } from "next";
import type { ReactNode } from "react";
import { site } from "@arena/copy";
import { WebsiteShell } from "@/features/site/shell";

// The official website (owner, 23 Dec 2026, 00:45: "an official website … loader screens … several pages … a menu page …
// beautiful big logo at the footer animated … text reveal"). Every page under /website/ sits in this frame: the
// first-visit splash, the header, the full-screen menu, the bank between pages and the footer with the big lockup
// (docs/website/direction.md). Kept out of search until it moves to its own domain, like the coming-soon page.
export const metadata: Metadata = {
  title: site.home.seo.title,
  description: site.home.seo.description,
  robots: { index: false, follow: false },
};

export default function WebsiteLayout({ children }: { children: ReactNode }) {
  return <WebsiteShell>{children}</WebsiteShell>;
}
