import Link from "next/link";
import { Logo, PinMark, type Status } from "@arena/brand";
import { en } from "@arena/copy";
import { font, layout, palette, radius, space, themes } from "@arena/tokens";
import { Rows, StatusBadge } from "@arena/ui-web";
import { AppPage } from "../AppPage";
import { MotionDemo } from "./Motion";
import s from "../ds.module.css";

export const metadata = { title: "Foundations" };

const t = themes.floodlight;
const kebab = (k: string) => k.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase();

const BRAND: Array<[string, string, string]> = [
  ["Black", palette.black, "The canvas"],
  ["Night", palette.night, "Map, ticket, owner chrome"],
  ["Pitch", palette.pitch, "On-state controls"],
  ["Signal", palette.signal, "The one main button, live"],
  ["Chalk", palette.chalk, "Text, the pin"],
  ["Mint", palette.mint, "Light theme accents"],
  ["Stone", palette.stone, "Secondary text"],
];
const GROUPS: Array<[string, Array<[string, string]>]> = [
  ["Surfaces", [["canvas", t.surface.canvas], ["base", t.surface.base], ["raised", t.surface.raised], ["selected", t.surface.selected], ["panel", t.surface.panel], ["inverse", t.surface.inverse]]],
  ["Text", [["primary", t.text.primary], ["secondary", t.text.secondary], ["tertiary", t.text.tertiary], ["disabled", t.text.disabled], ["link", t.text.link]]],
  ["Lines", [["divider", t.line.divider], ["chalk", t.line.chalk], ["default", t.line.default], ["strong", t.line.strong]]],
];
const STATUSES: Status[] = ["live", "available", "booked", "full", "ask", "closed"];
const WORDS: Record<Status, string> = { live: en.status.live(8), available: en.status.available, booked: en.status.booked, full: en.status.full, ask: en.status.ask, closed: en.status.closed };
const SPECIMEN: Record<string, string> = {
  displayXL: "GAME ON", displayL: "GAME ON NEAR YOU", displayM: "YOUR SLOT IS LOCKED IN", titleL: "Pitch A · Legends Court", titleM: "Tonight at 7 pm",
  lede: "Find a game near you.", body: "Full refund up to 24 hours before, then 50%.", bodyStrong: "Surulere Stars", button: "Book", label: "Players",
  caption: "Surulere · 0.8 km · ₦12,500/hr", scoreXL: "7–5", scoreL: "7 PM", scoreM: "₦12,875",
};
const STACK: Array<[string, number, string]> = [
  ["pair", layout.stackPair, "a title and its meta line"],
  ["item", layout.stackItem, "items in one group"],
  ["group", layout.stackGroup, "groups in a section"],
  ["block", layout.stackBlock, "blocks on a screen"],
  ["section", layout.stackSection, "sections on a screen"],
];
const RADII = (["xs", "sm", "md", "lg", "xl", "pill"] as const).map((k) => [k, radius[k]] as const);
const SPACE = (Object.entries(space) as Array<[string, number]>).filter(([, v]) => typeof v === "number" && v > 0).sort((a, b) => a[1] - b[1]);

function Swatch({ name, value, line }: { name: string; value: string; line?: string }) {
  return (
    <div className={s.swatch}>
      <span className={s.chip} style={{ background: value }} />
      <span className={s.pair}>
        <span className="t-body-strong">{name}</span>
        <span className={`t-caption ${s.muted}`}>{line ? `${line} · ` : ""}<code>{value}</code></span>
      </span>
    </div>
  );
}

export default function Foundations() {
  return (
    <AppPage
      title="Foundations"
      items={[
        {
          id: "colour",
          label: "Colour",
          content: (
      <div className={s.block}>
        <div className={s.group}>
          <h3 className={`t-label ${s.muted}`}>Brand</h3>
          <div className={s.swatches}>{BRAND.map(([n, v, l]) => <Swatch key={n} name={n} value={v} line={l} />)}</div>
        </div>
        {GROUPS.map(([g, items]) => (
          <div key={g} className={s.group}>
            <h3 className={`t-label ${s.muted}`}>{g}</h3>
            <div className={s.swatches}>{items.map(([n, v]) => <Swatch key={n} name={n} value={v} />)}</div>
          </div>
        ))}
        <div className={s.group}>
          <h3 className={`t-label ${s.muted}`}>Status · always a symbol and words</h3>
          <div className={s.wrap}>{STATUSES.map((st) => <StatusBadge key={st} status={st} size="full">{WORDS[st]}</StatusBadge>)}</div>
        </div>
      </div>
          ),
        },
        {
          id: "type",
          label: "Type",
          content: (
      <div className={s.block}>
        <p className={`t-body ${s.muted} ${s.measure}`}>Sora. Display is ExtraBold 800 in capitals, only as big as its job: 24 for screen headlines, tickets and totals; 40 and 56 for posters. Text is 400 for reading and 600 for names, labels and buttons.</p>
        <Rows pad={20}>
          {Object.entries(font.scale).filter(([k]) => k !== "note").map(([k, v]) => {
            const x = v as { size: number; line: number; weight: number };
            return (
              <div key={k} className={s.typeRow}>
                <span className={`t-${kebab(k)} ${s.specimen}`}>{SPECIMEN[k] ?? k}</span>
                <span className={`t-caption ${s.muted}`}>{k} · {x.size}/{x.line} · {x.weight}</span>
              </div>
            );
          })}
        </Rows>
      </div>
          ),
        },
        {
          id: "spacing",
          label: "Spacing",
          content: (
      <div className={s.block}>
        <p className={`t-body ${s.muted} ${s.measure}`}>A 4-point scale. Screens use five roles; there is always more space between groups than inside them. The screen gutter is {layout.screenGutter}.</p>
        <Rows pad={12}>
          {STACK.map(([k, v, line]) => (
            <div key={k} className={s.spaceRow}>
              <span className={s.spaceBar} style={{ width: v * 4 }} />
              <span className="t-body-strong">{k} · {v}</span>
              <span className={`t-caption ${s.muted}`}>{line}</span>
            </div>
          ))}
        </Rows>
        <div className={s.group}>
          <h3 className={`t-label ${s.muted}`}>The scale</h3>
          <div className={s.scale}>{SPACE.map(([k, v]) => <span key={k} className={s.scaleItem}><span className={s.scaleBox} style={{ height: v }} /><span className={`t-caption ${s.muted}`}>{v}</span></span>)}</div>
        </div>
      </div>
          ),
        },
        {
          id: "radius",
          label: "Radius and dividers",
          content: (
      <div className={s.block}>
        <div className={s.wrap}>{RADII.map(([k, v]) => <span key={k} className={s.radiusItem}><span className={s.radiusBox} style={{ borderRadius: v }} /><span className={`t-caption ${s.muted}`}>{k === "pill" ? "pill" : `${k} · ${v}`}</span></span>)}</div>
        <div className={s.group}>
          <h3 className={`t-label ${s.muted}`}>Dividers group rows of one list; space separates everything else</h3>
          <div className={s.sample}>
            <Rows pad={14}>
              <span className="t-body">Slot · ₦12,500</span>
              <span className="t-body">Service fee · ₦375</span>
              <span className="t-body-strong">Total · ₦12,875</span>
            </Rows>
          </div>
        </div>
      </div>
          ),
        },
        {
          id: "motion",
          label: "Motion",
          content: (
      <div className={s.block}>
        <p className={`t-body ${s.muted} ${s.measure}`}>One easing, a quick start and a long soft stop: cubic-bezier(0.22, 1, 0.36, 1). No bounce. Only opacity and position move. Anything you drag follows the finger and settles with its own speed.</p>
        <MotionDemo />
      </div>
          ),
        },
        {
          id: "logo",
          label: "Logo",
          content: (
      <div className={s.block}>
        <p className={`t-body ${s.muted} ${s.measure}`}>The Live Pin and the wordmark in Sora ExtraBold, drawn as outlines. Beside the wordmark the mark is 1.75 × the cap height, centred on the capitals; 0.56 × from the dot to the A. The dot is always lit; a status badge can take its place.</p>
        <div className={s.logoRow}>
          <Logo size={24} /><Logo size={36} /><Logo size={56} />
        </div>
        <div className={s.logoRow}>
          <Logo variant="stacked" size={72} />
          <Logo variant="mark" size={56} />
          {(["live", "booked", "full", "closed"] as const).map((st) => <PinMark key={st} size={56} status={st} title={`ARENA, ${st}`} />)}
        </div>
      </div>
          ),
        },
        {
          id: "more",
          label: "Icons and glass",
          content: (
      <div className={s.block}>
        <p className={`t-body ${s.muted} ${s.measure}`}>
          The icon set (24 grid, stroke 1.75, sports as courts from above) and the glass material live with the components: <Link href="/design-system/web/#icons" className={s.inline}>icons</Link> · <Link href="/design-system/web/#chrome" className={s.inline}>glass and chrome</Link>.
        </p>
      </div>
          ),
        },
      ]}
    />
  );
}
