import type { Metadata } from "next";
import { en } from "@arena/copy";
import { Website } from "@/features/site/Website";

// The public website (PW3), at /website/ in the prototype because / is the hub (owner, 22 Dec 2026, 12:46).
export const metadata: Metadata = {
  title: en.site.title,
  description: en.site.description,
  robots: { index: false, follow: false },
};

export default function WebsitePage() {
  return <Website />;
}
