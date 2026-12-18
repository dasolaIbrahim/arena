"use client";
import { en } from "@arena/copy";
import { CommandPalette } from "@arena/ui-web";
import { ScenarioPanel } from "../_dev/ScenarioPanel";
import { Arenas } from "./Arenas";
import { Bookings } from "./Bookings";
import { Chrome } from "./Chrome";
import { Community } from "./Community";
import { Buttons, Choices, Holds, Inputs } from "./Controls";
import { Feedback } from "./Feedback";
import { Icons } from "./Icons";
import { Live } from "./Live";
import { Owner } from "./Owner";
import s from "./ks.module.css";

const NAV = [["icons", "Icons"], ["buttons", "Buttons"], ["hold", "Hold"], ["inputs", "Inputs"], ["choices", "Chips"], ["status", "Status"], ["arenas", "Arenas"], ["booking", "Booking"], ["chrome", "Chrome"], ["owner", "Owner"], ["community", "Tournaments"], ["live", "Mock API"]] as const;

export function KitchenSink() {
  return (
    <main className={s.root}>
      <header className={s.top}>
        <h1 className="t-display-m">Kitchen sink</h1>
        <p className={`t-body ${s.note}`}>Every component in every state · dark · {en.brand.name}</p>
        <nav className={s.toc} aria-label="Sections">
          {NAV.map(([id, label]) => <a key={id} href={`#${id}`} className="t-label">{label}</a>)}
        </nav>
      </header>
      <Icons />
      <Buttons />
      <Holds />
      <Inputs />
      <Choices />
      <Feedback />
      <Arenas />
      <Bookings />
      <Chrome />
      <Owner />
      <Community />
      <Live />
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
    </main>
  );
}
