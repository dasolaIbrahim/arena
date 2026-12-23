import type { Metadata } from "next";
import { site } from "@arena/copy";
import { HelpIndex } from "@/features/website/help/HelpIndex";

export const metadata: Metadata = { title: site.help.seo.title, description: site.help.seo.description };

export default function HelpPage() {
  return <HelpIndex />;
}
