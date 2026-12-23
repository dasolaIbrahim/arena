import type { Metadata } from "next";
import { en } from "@arena/copy";
import { SplashStage } from "@arena/ui-web";
import { ComingSoon } from "@/features/site/ComingSoon";

// The page before launch (owner, 22 Dec 2026, 12:46: "coming soon page"). v3, 23 Dec 2026: the loader comes first
// (owner: "loader screen before seeing the coming soon page"), ARENA's own splash, once per visit; its lockup lands on the
// page's lockup ([data-splash-land] in ComingSoon.tsx) as the hero comes in. ?splash=1 plays it again, ?splash=0 skips it.
export const metadata: Metadata = {
  title: en.comingSoon.title,
  description: en.comingSoon.description,
  robots: { index: false, follow: false },
};

export default function ComingSoonPage() {
  return (
    <SplashStage storageKey="coming-soon" landOn="[data-splash-land] > *">
      <ComingSoon />
    </SplashStage>
  );
}
