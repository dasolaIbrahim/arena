import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Shell } from "@/features/admin/Shell";

// The ARENA team's console (docs/screens/admin_and_public.md, Phase 9): the sign-in gate at /admin and the screens under
// it, every one inside the Shell (the ink rail, ⌘K, the shortcuts sheet) and reading through features/admin/data.ts, the
// TODO(api) module. Static export, never indexed.
export const metadata: Metadata = {
  title: { default: "Admin · ARENA", template: "%s · Admin · ARENA" },
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: { children: ReactNode }) {
  return <Shell>{children}</Shell>;
}
