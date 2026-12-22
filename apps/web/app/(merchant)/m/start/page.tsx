import type { Metadata } from "next";
import { Suspense } from "react";
import { en } from "@arena/copy";
import { Start, StartSkeleton } from "@/features/merchant/start/Start";

// The owner start: sign up or log in, business · NIN · ID photo · review, then the dashboard. Shell renders it without
// the dashboard's chrome. useSearchParams (?fresh, ?mode, ?step) needs the Suspense boundary for the static export.
export const metadata: Metadata = { title: en.merchantWeb.ownerStartDesk.title };

export default function StartPage() {
  return (
    <Suspense fallback={<StartSkeleton />}>
      <Start />
    </Suspense>
  );
}
