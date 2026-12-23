import type { Metadata } from "next";
import { Suspense } from "react";
import { en } from "@arena/copy";
import { SplashStage } from "@arena/ui-web";
import { Start, StartSkeleton } from "@/features/merchant/start/Start";

// The owner start: sign up or log in, business · NIN · ID photo · review, then the dashboard. Shell renders it without
// the dashboard's chrome. useSearchParams (?fresh, ?mode, ?step) needs the Suspense boundary for the static export.
// It opens on ARENA's own splash (owner, 23 Dec 2026, about 01:59: "arena ownsers web should start from its own splash
// screen"): the reveal plays once per visit, then its lockup lands on the start page's own lockup (the Link marked
// data-splash-land in Start.tsx) while the page settles in. ?splash=1 plays it again, ?splash=0 skips it.
export const metadata: Metadata = { title: en.merchantWeb.ownerStartDesk.title };

export default function StartPage() {
  return (
    <SplashStage storageKey="owner-start" landOn="[data-splash-land] > *">
      <Suspense fallback={<StartSkeleton />}>
        <Start />
      </Suspense>
    </SplashStage>
  );
}
