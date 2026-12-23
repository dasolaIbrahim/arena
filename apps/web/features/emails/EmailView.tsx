"use client";
// One email on the /emails/ page: the quiet header the server drew (children), a Copy HTML button, and the email itself
// in a sandboxed frame that grows to its content. The frame shows the HTML as a mail app would: no scripts, and links
// open in a new tab. Copy HTML gives the same file with full addresses, ready for any sender (catalog.ts, ORIGIN).
import { useEffect, useRef, useState, type ReactNode } from "react";
import { emails } from "@arena/copy";
import { Button } from "@arena/ui-web";
import s from "./emails.module.css";

const P = emails.page;

/** The page's preview only: links open in a new tab. The copied file has no <base>. */
const framed = (html: string) => html.replace("<head>", '<head><base target="_blank">');
/** Relative addresses made absolute, for a file that leaves this site. */
const absolute = (html: string, origin: string) => html.replace(/(src|href)="\//g, `$1="${origin}/`).replace(/url\('\//g, `url('${origin}/`);

export function EmailView({ id, name, html, origin, children }: { id: string; name: string; html: string; origin: string; children: ReactNode }) {
  const frame = useRef<HTMLIFrameElement>(null);
  const [height, setHeight] = useState<number>();
  const [copied, setCopied] = useState<"idle" | "done" | "failed">("idle");

  // The frame takes its content's height: when it loads, when Sora arrives, and when its width changes.
  useEffect(() => {
    const f = frame.current;
    if (!f) return;
    const fit = () => {
      const body = f.contentDocument?.body;
      if (!body) return;
      const h = Math.ceil(body.getBoundingClientRect().height);
      if (h > 0) setHeight((was) => (was === h ? was : h));
    };
    const ro = new ResizeObserver(fit);
    let win: Window | null = null;
    const onLoad = () => {
      fit();
      win?.removeEventListener("resize", fit);
      win = f.contentWindow;
      win?.addEventListener("resize", fit);
      void f.contentDocument?.fonts?.ready.then(fit);
    };
    ro.observe(f);
    f.addEventListener("load", onLoad);
    if (f.contentDocument?.readyState === "complete" && f.contentDocument.body?.childElementCount) onLoad();
    return () => {
      f.removeEventListener("load", onLoad);
      win?.removeEventListener("resize", fit);
      ro.disconnect();
    };
  }, []);

  useEffect(() => {
    if (copied === "idle") return;
    const t = window.setTimeout(() => setCopied("idle"), 2000);
    return () => window.clearTimeout(t);
  }, [copied]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(absolute(html, origin));
      setCopied("done");
    } catch {
      setCopied("failed");
    }
  };

  const said = copied === "done" ? P.copied : copied === "failed" ? P.copyFailed : "";
  return (
    <article id={id} className={s.mail} aria-labelledby={`${id}-name`}>
      <div className={s.mailHead}>
        {children}
        <Button variant="secondary" size="s" icon={copied === "done" ? "check" : undefined} className={s.copy} onClick={copy} aria-label={P.copyA11y(name)}>
          {said || P.copy}
        </Button>
        <span className={s.vh} role="status">{said}</span>
      </div>
      <iframe
        ref={frame}
        className={s.frame}
        title={P.frame(name)}
        srcDoc={framed(html)}
        sandbox="allow-same-origin allow-popups allow-popups-to-escape-sandbox"
        referrerPolicy="no-referrer"
        style={height ? { height } : undefined}
      />
    </article>
  );
}
