import type { Metadata } from "next";
import { site } from "@arena/copy";
import { About } from "@/features/site/pages/About";

export const metadata: Metadata = { title: site.about.seo.title, description: site.about.seo.description };

export default function AboutPage() {
  return <About />;
}
