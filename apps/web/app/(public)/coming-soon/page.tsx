import type { Metadata } from "next";
import { en } from "@arena/copy";
import { ComingSoon } from "@/features/site/ComingSoon";

// The page before launch (owner, 22 Dec 2026, 12:46: "coming soon page").
export const metadata: Metadata = {
  title: en.comingSoon.title,
  description: en.comingSoon.description,
  robots: { index: false, follow: false },
};

export default function ComingSoonPage() {
  return <ComingSoon />;
}
