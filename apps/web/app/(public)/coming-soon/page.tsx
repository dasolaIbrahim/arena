import type { Metadata } from "next";
import { en } from "@arena/copy";
import { SplashStage } from "@arena/ui-web";
import { ComingSoon } from "@/features/site/ComingSoon";

// The page before launch (owner, 22 Dec 2026, 12:46: "coming soon page"). The loader comes first (owner, 23 Dec 2026:
// "loader screen before seeing the coming soon page"), ARENA's own splash, every time the page opens (07:12: "the brandned
// loader screen before the coming soon pagee opens is missing", after a reload had skipped it); its lockup lands on the
// page's lockup ([data-splash-land] in ComingSoon.tsx) as the hero comes in. ?splash=0 skips it (reviews, screenshots).
export const metadata: Metadata = {
  title: en.comingSoon.title,
  description: en.comingSoon.description,
  robots: { index: false, follow: false },
};

export default function ComingSoonPage() {
  return (
    <SplashStage storageKey="coming-soon" landOn="[data-splash-land] > *" always progress>
      <ComingSoon />
    </SplashStage>
  );
}
