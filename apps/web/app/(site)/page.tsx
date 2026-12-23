import type { Metadata } from "next";
import { site } from "@arena/copy";
import { Home } from "@/features/site/home/Home";

export const metadata: Metadata = { title: site.home.seo.title, description: site.home.seo.description };

export default function WebsiteHome() {
  return <Home />;
}
