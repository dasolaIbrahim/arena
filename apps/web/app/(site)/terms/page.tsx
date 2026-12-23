import type { Metadata } from "next";
import { site } from "@arena/copy";
import { LegalPage } from "@/features/website/legal/LegalPage";

export const metadata: Metadata = { title: site.terms.seo.title, description: site.terms.seo.description };

export default function TermsPage() {
  return <LegalPage page={site.terms} />;
}
