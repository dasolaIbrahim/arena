import { Suspense } from "react";
import { SignIn, SignInSkeleton } from "@/features/admin/SignIn";

// A01 Team sign-in. useSearchParams (?fresh=1 clears the session) needs the Suspense boundary for the static export.
export default function AdminGate() {
  return (
    <Suspense fallback={<SignInSkeleton />}>
      <SignIn />
    </Suspense>
  );
}
