import Link from "next/link";
import { Logo } from "@arena/brand";

export default function StudioHome() {
  return (
    <main style={{ padding: "var(--space-10)", display: "grid", gap: "var(--space-6)", maxWidth: 640 }}>
      <Logo size={32} />
      <h1 className="t-display-l">Studio</h1>
      <p className="t-body" style={{ color: "var(--color-text-secondary)" }}>
        The working pages of ARENA Studio. Dark first; add <code>?theme=chalk</code> for the light variant.
      </p>
      <ul className="t-body" style={{ display: "grid", gap: "var(--space-3)", padding: 0, listStyle: "none" }}>
        <li>
          <Link href="/studio/brand">Brand specimen</Link>
          <span style={{ color: "var(--color-text-secondary)" }}> · the Live Pin, badges, sport pins, app icon, type and colour from the final brand book</span>
        </li>
        <li>
          <Link href="/studio/tiles">Style tiles</Link>
          <span style={{ color: "var(--color-text-secondary)" }}> · Phase 1: three directions, one pick</span>
        </li>
      </ul>
    </main>
  );
}
