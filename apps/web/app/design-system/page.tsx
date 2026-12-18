import Link from "next/link";
import { Icon, Rows } from "@arena/ui-web";
import { AppPage } from "./AppPage";
import s from "./ds.module.css";

export const metadata = { title: "Overview" };

const AREAS = [
  { href: "/design-system/foundations/", title: "Foundations", line: "Colour, type, spacing, radius, dividers, motion and the logo, read from the tokens." },
  { href: "/design-system/web/", title: "Web components", line: "Every component in every state, for the website and the owner dashboard." },
  { href: "/design-system/phone/", title: "Phone components", line: "The same set in React Native, running in a phone frame." },
] as const;

const RULES = [
  ["Calm screens", "One thing per row. Space separates; lines are rare."],
  ["Spacing roles", "6 inside a pair · 12 between items · 24 between groups · 32 between blocks · 48 between sections."],
  ["Dividers group", "A quiet hairline between rows of one list, above a total. Nowhere else."],
  ["Signal is rare", "The one main button and the live dot. Never a background."],
  ["Status = symbol + words", "Never colour alone."],
  ["Glass floats", "Only on floating chrome: tab bar, peek card, toasts, sheet header. Content stays solid."],
  ["One easing", "150 · 250 · 400 ms on cubic-bezier(0.22, 1, 0.36, 1). No bounce. Drags settle with velocity."],
] as const;

const PACKAGES = [
  ["@arena/tokens", "Colour, type, spacing, motion, as CSS variables and TypeScript"],
  ["@arena/ui-web", "React components for the website and dashboard (Next.js)"],
  ["@arena/ui-native", "The same components for the app (Expo, React Native)"],
  ["@arena/brand", "The Live Pin, the logo, map pins, status symbols"],
  ["@arena/icons", "The icon set as path data, one source for both platforms"],
  ["@arena/copy", "Every word in the interface"],
  ["@arena/format", "Money and times: ₦12,500 · 7 pm"],
  ["@arena/api · @arena/mocks", "The typed API and the mock that stands in for it"],
] as const;

export default function Overview() {
  return (
    <AppPage
      title="Overview"
      items={[
        {
          id: "start",
          label: "Start here",
          content: (
            <div className={s.block}>
              <p className={`t-lede ${s.measure}`}>Everything ARENA is built from, on the web and on the phone. All of it is live: tap, type, drag, and switch the network off.</p>
              <Rows>
                {AREAS.map((a) => (
                  <Link key={a.href} href={a.href} className={s.linkRow}>
                    <span className={s.pair}>
                      <span className="t-title-m">{a.title}</span>
                      <span className={`t-body ${s.muted}`}>{a.line}</span>
                    </span>
                    <Icon name="chevron" size={20} className={s.chev} />
                  </Link>
                ))}
              </Rows>
            </div>
          ),
        },
        {
          id: "states",
          label: "Try every state",
          content: (
            <div className={s.block}>
              <p className={`t-body ${s.muted} ${s.measure}`}>
                Open <strong>Scenarios</strong> (bottom right on the web, top right on the phone) and switch on offline, slow network, a server
                error, empty results, a booking that is live now and more. Components that talk to the mock API follow at once.
              </p>
            </div>
          ),
        },
        {
          id: "rules",
          label: "Rules",
          content: (
            <Rows pad={16}>
              {RULES.map(([k, v]) => (
                <div key={k} className={s.rule}>
                  <span className="t-body-strong">{k}</span>
                  <span className={`t-body ${s.muted}`}>{v}</span>
                </div>
              ))}
            </Rows>
          ),
        },
        {
          id: "code",
          label: "In the code",
          content: (
            <div className={s.block}>
              <p className={`t-body ${s.muted} ${s.measure}`}>
                One monorepo, the same names on both platforms. The apps use the mock API until a real one is set:
                <code className={s.code}>NEXT_PUBLIC_API_URL</code> on the web, <code className={s.code}>EXPO_PUBLIC_API_URL</code> in the app.
              </p>
              <Rows pad={12}>
                {PACKAGES.map(([k, v]) => (
                  <div key={k} className={s.rule}>
                    <code className={`t-label ${s.pkg}`}>{k}</code>
                    <span className={`t-body ${s.muted}`}>{v}</span>
                  </div>
                ))}
              </Rows>
            </div>
          ),
        },
      ]}
    />
  );
}
