"use client";
import { Fragment, type ReactNode } from "react";
import Link from "next/link";
import { en } from "@arena/copy";
import { teamAvatarFor } from "@arena/mocks";
import { CommandPalette, TeamAvatarsProvider } from "@arena/ui-web";
import { ScenarioPanel } from "../_dev/ScenarioPanel";
import { AdminKit } from "./Admin";
import { Arenas } from "./Arenas";
import { Bookings } from "./Bookings";
import { Chrome } from "./Chrome";
import { Community } from "./Community";
import { Buttons, Choices, Holds, Inputs } from "./Controls";
import { Feedback } from "./Feedback";
import { HelpKit } from "./Help";
import { Icons } from "./Icons";
import { Live } from "./Live";
import { Owner } from "./Owner";
import { PushKit } from "./Push";
import { ReferralKit } from "./Referral";
import { SignIn } from "./SignIn";
import { SplashKit } from "./Splash";
import { TeamsKit } from "./Teams";
import { WalkthroughKit } from "./Walkthrough";
import { WebsiteKit } from "./Website";
import { WebsitePagesKit } from "./WebsitePages";
import s from "./ks.module.css";

import { KS_SECTIONS as NAV } from "./sections";

const SECTIONS: Record<(typeof NAV)[number][0], () => ReactNode> = {
  icons: () => <Icons />, buttons: () => <Buttons />, hold: () => <Holds />, inputs: () => <Inputs />, signin: () => <SignIn />, choices: () => <Choices />,
  status: () => <Feedback />, arenas: () => <Arenas />, booking: () => <Bookings />, chrome: () => <Chrome />, splash: () => <SplashKit />, walkthrough: () => <WalkthroughKit />, owner: () => <Owner />,
  community: () => <Community />, teams: () => <TeamsKit />, referral: () => <ReferralKit />, admin: () => <AdminKit />, push: () => <PushKit />, help: () => <HelpKit />, live: () => <Live />,
  website: () => <WebsiteKit />,
  "website-pages": () => <WebsitePagesKit />,
};
export type KsSection = keyof typeof SECTIONS;

/**
 * `embedded` + `only`: inside the design-system site, which has its own title and a sticky menu of sections, and shows
 * one section at a time (owner, 19 Dec 2026: "users can switch between sub categories within that menu").
 */
export function KitchenSink({ embedded = false, only }: { embedded?: boolean; only?: KsSection }) {
  return (
    <TeamAvatarsProvider lookup={teamAvatarFor}>
    <div className={`${s.root} ${embedded ? s.embedded : ""}`}>
      {!embedded && (
        <header className={s.top}>
          <Link href="/design-system/" className={`t-label ${s.back}`}>‹ Design system</Link>
          <h1 className="t-display-m">Kitchen sink</h1>
          <p className={`t-body ${s.note}`}>Every component in every state · dark · {en.brand.name}</p>
          <nav className={s.toc} aria-label="Sections">
            {NAV.map(([id, label]) => <a key={id} href={`#${id}`} className="t-label">{label}</a>)}
          </nav>
        </header>
      )}
      {only ? SECTIONS[only]() : NAV.map(([id]) => <Fragment key={id}>{SECTIONS[id]()}</Fragment>)}
      <CommandPalette
        placeholder="Search arenas, bookings, actions"
        emptyLabel="Nothing matches. Try another word."
        commands={[
          { id: "book", label: "Book Pitch A · Legends Court", icon: "plus", hint: "7 pm", run: () => {} },
          { id: "bookings", label: "Your bookings", icon: "bookings", run: () => {} },
          { id: "map", label: "Explore the map", icon: "map", run: () => {} },
          { id: "live", label: "What's live now", icon: "live", run: () => {} },
        ]}
      />
      <ScenarioPanel />
    </div>
    </TeamAvatarsProvider>
  );
}
