import { Suspense } from "react";
import { AppIcon, Logo, MapPin, PinMark, STATUS_LABEL, type Sport, type Status } from "@arena/brand";
import { ThemeFrame } from "../_shared/ThemeFrame";
import { StatusPill } from "../_shared/StatusPill";
import s from "./brand.module.css";

const STATUSES: Status[] = ["live", "available", "booked", "full", "ask", "closed"];
const SPORTS: { sport: Sport; label: string }[] = [
  { sport: "football5", label: "Football (5-a-side)" },
  { sport: "football11", label: "Football (11-a-side)" },
  { sport: "basketball", label: "Basketball" },
  { sport: "tennis", label: "Tennis" },
  { sport: "padel", label: "Padel" },
  { sport: "volleyball", label: "Volleyball" },
  { sport: "track", label: "Track and field" },
  { sport: "swimming", label: "Swimming" },
];
const PILLS: { status: Status; text: string }[] = [
  { status: "live", text: "Live, 8 playing" },
  { status: "available", text: "Available at 6 pm" },
  { status: "booked", text: "Booked, Thu 7 pm" },
  { status: "full", text: "Full tonight" },
  { status: "ask", text: "Ask the venue" },
  { status: "closed", text: "Closed till Friday" },
];

export default function BrandSpecimen() {
  return (
    <Suspense>
      <ThemeFrame>
        <main className={s.page}>
          <header className={s.head}>
            <Logo size={40} pulse />
            <p className="t-caption" style={{ color: "var(--color-text-secondary)" }}>
              Brand specimen · docs/15_brand_final.md · the studio's redraw of the final brand book, 18 Dec 2026
            </p>
          </header>

          <section className={s.section}>
            <h2 className="t-label" style={{ color: "var(--color-text-secondary)" }}>Lockups</h2>
            <div className={s.row} style={{ alignItems: "flex-end", gap: "var(--space-16)" }}>
              <Logo size={56} />
              <Logo variant="stacked" size={88} />
              <Logo variant="mark" size={56} />
              <Logo variant="wordmark" size={56} />
            </div>
            <div className={s.row} style={{ alignItems: "flex-end", gap: "var(--space-16)" }}>
              <Logo size={28} dot="mono" />
              <Logo variant="mark" size={24} dot="mono" />
              <Logo variant="mark" size={16} />
              <span className="t-caption" style={{ color: "var(--color-text-secondary)" }}>one colour · 24 px · 16 px minimum</span>
            </div>
          </section>

          <section className={s.section}>
            <h2 className="t-label" style={{ color: "var(--color-text-secondary)" }}>Status on the mark</h2>
            <div className={s.row} style={{ gap: "var(--space-10)" }}>
              {STATUSES.map((st) => (
                <div key={st} className={s.cell}>
                  <PinMark status={st} size={72} pulse={st === "live"} title={STATUS_LABEL[st]} />
                  <span className="t-caption" style={{ color: "var(--color-text-secondary)" }}>{STATUS_LABEL[st]}</span>
                </div>
              ))}
            </div>
            <div className={s.row}>
              {PILLS.map((p) => (
                <StatusPill key={p.status} status={p.status} pulse={p.status === "live"}>
                  {p.text}
                </StatusPill>
              ))}
            </div>
            <div className={s.row}>
              {PILLS.map((p) => (
                <StatusPill key={p.status} status={p.status} tone="surface" size="s">
                  {p.text}
                </StatusPill>
              ))}
            </div>
          </section>

          <section className={s.section}>
            <h2 className="t-label" style={{ color: "var(--color-text-secondary)" }}>Pins by sport, on a Night map</h2>
            <div className={s.night}>
              {SPORTS.map((x, i) => (
                <div key={x.sport} className={s.cell}>
                  <MapPin sport={x.sport} status={i === 0 ? "live" : i === 2 ? "full" : undefined} size={48} pulse={i === 0} />
                  <span className="t-caption" style={{ color: "var(--color-text-on-panel-muted)" }}>{x.label}</span>
                </div>
              ))}
            </div>
          </section>

          <section className={s.section}>
            <h2 className="t-label" style={{ color: "var(--color-text-secondary)" }}>App icon</h2>
            <div className={s.row} style={{ alignItems: "flex-end", gap: "var(--space-8)" }}>
              <AppIcon size={128} radius={28} />
              <AppIcon size={64} radius={14} outline />
              <AppIcon size={32} radius={7} outline />
              <AppIcon size={16} radius={3.5} />
              <div className={s.footerLockup}>
                <AppIcon size={56} radius={12} outline />
                <div>
                  <div className="t-body-strong">ARENA</div>
                  <div className="t-caption" style={{ color: "var(--color-text-secondary)" }}>Find, book and play near you</div>
                </div>
              </div>
            </div>
          </section>

          <section className={s.section}>
            <h2 className="t-label" style={{ color: "var(--color-text-secondary)" }}>Type: Sora 800 caps for display, Sora 400 and 600 for text</h2>
            <div className={s.pairing}>
              <h3 className="t-display-xl">Tap the green dot</h3>
              <p className="t-lede" style={{ color: "var(--color-text-secondary)" }}>Someone&rsquo;s playing there right now. Go and join them</p>
            </div>
            <div className={s.ladder}>
              <div className="t-display-xl">Find a game</div>
              <div className="t-display-l">Book your slot</div>
              <div className="t-title-l">Yaba Court, 7 pm tonight</div>
              <div className="t-lede">Two slots left at 7 pm, ₦3,000 each</div>
              <div className="t-body">8 people are playing right now, 1.2 km away. <span className="t-body-strong">Book one and bring your team</span></div>
              <div className="t-button">Book a court</div>
              <div className="t-label">Kick-off</div>
              <div className="t-caption" style={{ color: "var(--color-text-secondary)" }}>Basketball, floodlit, open till 11 pm</div>
              <div className="t-score-xl">7–5 ₦3,000</div>
              <div className="t-score-l">1.2 KM 7 PM</div>
              <div className="t-score-m">₦12,875 · 9:41</div>
            </div>
          </section>

          <section className={s.section}>
            <h2 className="t-label" style={{ color: "var(--color-text-secondary)" }}>Colour, as applied</h2>
            <div className={s.colours}>
              <div className={s.swatch} style={{ background: "var(--palette-black)", color: "var(--palette-chalk)" }}>
                <span className="t-body-strong">Black</span>
                <span className="t-caption" style={{ color: "var(--palette-stone)" }}>The base. Stone for secondary text</span>
              </div>
              <div className={s.swatch} style={{ background: "var(--palette-night)", color: "var(--palette-chalk)" }}>
                <span className="t-body-strong">Night</span>
                <span className="t-caption" style={{ color: "var(--palette-chalk)", opacity: 0.72 }}>Cards, panels, maps, the icon</span>
              </div>
              <div className={s.swatch} style={{ background: "var(--palette-chalk)", color: "var(--palette-black)" }}>
                <span className="t-body-strong">Chalk</span>
                <span className="t-caption" style={{ color: "var(--palette-ink-600)" }}>Type on dark, the light ground</span>
              </div>
              <div className={s.swatch} style={{ background: "var(--palette-pitch)", color: "var(--palette-black)" }}>
                <span className="t-body-strong">Pitch</span>
                <span className="t-caption">Courts, available, booked</span>
              </div>
              <div className={s.swatch} style={{ background: "var(--palette-mint)", color: "var(--palette-black)" }}>
                <span className="t-body-strong">Mint</span>
                <span className="t-caption" style={{ color: "var(--palette-ink-600)" }}>Quiet light panels</span>
              </div>
              <div className={s.swatch} style={{ background: "var(--palette-signal)", color: "var(--palette-black)" }}>
                <span className="t-body-strong">Signal</span>
                <span className="t-caption">The dot, live, the one main button</span>
              </div>
            </div>
            <div className={s.row}>
              <button type="button" className={`t-button ${s.primary}`}>Book 7 pm, ₦12,500</button>
              <button type="button" className={`t-button ${s.secondary}`}>See who&rsquo;s playing</button>
              <span className="t-body" style={{ color: "var(--color-text-secondary)" }}>Surulere, 2.1 km away, 8 playing</span>
            </div>
            <div className={s.share} aria-label="Share of a typical frame">
              <span style={{ flex: 55, background: "var(--palette-black)" }} />
              <span style={{ flex: 20, background: "var(--palette-night)" }} />
              <span style={{ flex: 12, background: "var(--palette-chalk)" }} />
              <span style={{ flex: 6, background: "var(--palette-pitch)" }} />
              <span style={{ flex: 4, background: "var(--palette-mint)" }} />
              <span style={{ flex: 3, background: "var(--palette-signal)" }} />
            </div>
          </section>
        </main>
      </ThemeFrame>
    </Suspense>
  );
}
