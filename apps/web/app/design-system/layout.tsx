import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Nav } from "./Nav";
import s from "./ds.module.css";

// Floodlight, the ARENA design system, for the whole team (owner, 18 Dec 2026), built as a light web app (owner, 19 Dec 2026: "the
// design system should be built like a web app lightweight"): a fixed side menu, a fixed app bar per page with its
// sub-categories, one scrolling content pane. Static export on Netlify (scripts/build-design-site.mjs), not indexed.
export const metadata: Metadata = {
  title: { default: "Floodlight · ARENA design system", template: "%s · Floodlight" },
  robots: { index: false, follow: false },
};

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <div className={s.shell}>
      <Nav />
      <div className={s.app}>{children}</div>
    </div>
  );
}
