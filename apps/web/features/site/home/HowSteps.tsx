"use client";
// "From phone to pitch": the four steps scroll past a pinned phone that shows the real screen of the step in the middle of
// the window (the pinned product frame of the app templates: sabi-yoga, sarofinance and bewildered-pentagon keep a
// block sticky while their copy scrolls). The screen changes with a short vertical slide, the step's number lights and
// its hairline fills. Phones and small windows: each step carries its own screen, no pinning.
import { useEffect, useRef, useState, type ReactNode } from "react";
import h from "./home.module.css";

type Shot = { src: string; srcSet: string; alt: string };

export function HowSteps({ title, line, steps, screens }: { title: ReactNode; line: string; steps: readonly { title: string; line: string }[]; screens: readonly Shot[] }) {
  const [active, setActive] = useState(0);
  const items = useRef<(HTMLLIElement | null)[]>([]);

  useEffect(() => {
    // The step crossing the middle band of the window is the one on screen.
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        const i = items.current.indexOf(e.target as HTMLLIElement);
        if (i >= 0) setActive(i);
      }
    }, { rootMargin: "-45% 0px -45% 0px" });
    items.current.forEach((el) => el && io.observe(el));
    return () => io.disconnect();
  }, []);

  return (
    <div className={h.howGrid}>
      <div className={h.howText}>
        <div className={h.head}>
          {title}
          <p className={h.lede}>{line}</p>
        </div>
        <ol className={h.steps}>
          {steps.map((s, i) => (
            <li key={s.title} ref={(el) => { items.current[i] = el; }} className={h.step} data-on={i === active || undefined}>
              <span className={h.stepNo} aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
              <h3 className={h.stepTitle}>{s.title}</h3>
              <p className={h.stepLine}>{s.line}</p>
              <span className={h.stepBar} aria-hidden="true" />
              {screens[i] && (
                // eslint-disable-next-line @next/next/no-img-element -- a static export with unoptimized images
                <img className={h.stepShot} src={screens[i].src} srcSet={screens[i].srcSet} sizes="(min-width: 48rem) 300px, 72vw"
                  width={390} height={844} alt={screens[i].alt} loading="lazy" decoding="async" />
              )}
            </li>
          ))}
        </ol>
      </div>
      <div className={h.stage}>
        <div className={h.phone}>
          <div className={h.screen}>
            {screens.map((s, i) => (
              // eslint-disable-next-line @next/next/no-img-element -- a static export with unoptimized images
              <img key={s.src} src={s.src} srcSet={s.srcSet} sizes="304px" width={390} height={844} alt={i === active ? s.alt : ""}
                aria-hidden={i === active ? undefined : true} data-at={i < active ? "past" : i === active ? "on" : "next"} loading="lazy" decoding="async" />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
