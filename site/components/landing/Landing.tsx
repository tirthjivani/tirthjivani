"use client";

import { useEffect, useState, type CSSProperties, type ReactNode } from "react";
import { ThemeToggle } from "../ThemeToggle";
import s from "./landing.module.css";

// The house style of holdall.tirthjivani.in and pokey.tirthjivani.in, as a kit:
// one quiet column beside a sticky side index, Circular in two weights, small
// labelled section rules, hairlines and white chips. Each site brings only its
// own ground and accent (theme), its words and its demo.

export type LandingTheme = {
  /** The page's ground in the light, overscroll included. */
  bg: string;
  /** Buttons, focus rings, small highlights. */
  accent: string;
  /** The accent a shade darker: hovers, keywords. */
  accentInk: string;
  /** Panels inside the column (the callout box, a demo's backdrop). */
  soft?: string;
  /** Secondary text. */
  muted?: string;
};

export type LandingLink = {
  label: string;
  href: string;
  /** Opens in a new tab. */
  external?: boolean;
  /** Downloads instead of navigating. */
  download?: boolean;
};

type Props = {
  name: string;
  /** In public/, square. */
  icon: string;
  /** The side index, in page order; each id is a <Section id>. */
  sections: { id: string; label: string }[];
  /** The quiet line under the side index: "Free · macOS 14.2+". */
  navFoot: string;
  /** The line in the top bar, beside the button: plain words or a node. */
  status: ReactNode;
  cta: LandingLink;
  theme: LandingTheme;
  /** The footer's first words, then its links. */
  tagline: string;
  footerLinks: LandingLink[];
  children: ReactNode;
};

/** The TJ mark, in the page's ink, over the tool's own name: whose tool it is,
 *  and the way back to tirthjivani.in. */
function Maker({ className }: { className?: string }) {
  return (
    <a href="https://tirthjivani.in" className={className} aria-label="Tirth Jivani">
      <svg viewBox="0 0 367 140" width="37" height="14" fill="currentColor" aria-hidden>
        <path d="M117.56 70V140H58.7798V70H0V0H176.339V70H117.56Z" />
        <path d="M308.22 70H190.661V0H367V140H190.661V119H308.22V70Z" />
      </svg>
    </a>
  );
}

export function Anchor({ link, className }: { link: LandingLink; className?: string }) {
  return (
    <a
      href={link.href}
      className={className}
      {...(link.external ? { target: "_blank", rel: "noreferrer" } : {})}
      {...(link.download ? { download: true } : {})}
    >
      {link.label}
    </a>
  );
}

// The section being read: the last one whose top has passed a line 30% down
// the window. Near the bottom of the page, where the last sections can't
// scroll up that far, the line slides down just enough to meet them. A section picked in the index stays marked until the
// visitor scrolls on their own.
function useActiveSection(ids: string[]) {
  const [active, setActive] = useState(ids[0]);
  useEffect(() => {
    let pinned = false;
    let settled = true;
    let timer = 0;
    const settle = () => {
      clearTimeout(timer);
      timer = window.setTimeout(() => (settled = true), 200);
    };
    const pick = () => {
      const h = window.innerHeight;
      const y = window.scrollY;
      const max = document.documentElement.scrollHeight - h;
      const base = h * 0.3;
      // How far short of the line the last section stays at the very bottom.
      // Over that last stretch of scrolling the line slides down to meet it,
      // so the sections in between still pass it in order.
      const last = document.getElementById(ids[ids.length - 1]);
      const short = last ? last.getBoundingClientRect().top + y - max - base : 0;
      const line = base + Math.max(0, short - (max - y));
      let id = ids[0];
      for (const x of ids) {
        const el = document.getElementById(x);
        if (el && el.getBoundingClientRect().top <= line + 1) id = x;
      }
      setActive(id);
    };
    const onScroll = () => {
      if (pinned && !settled) return settle();
      pinned = false;
      pick();
    };
    const onClick = (e: MouseEvent) => {
      const href = (e.target as Element | null)?.closest?.("a")?.getAttribute("href");
      const id = href?.startsWith("#") ? href.slice(1) : "";
      if (!ids.includes(id)) return;
      pinned = true;
      settled = false;
      setActive(id);
      settle();
    };
    pick();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", pick);
    document.addEventListener("click", onClick);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", pick);
      document.removeEventListener("click", onClick);
    };
  }, [ids]);
  return active;
}

export function Landing({ name, icon, sections, navFoot, status, cta, theme, tagline, footerLinks, children }: Props) {
  const [ids] = useState(() => sections.map((x) => x.id));
  const active = useActiveSection(ids);
  const vars = {
    "--site-bg": theme.bg,
    "--site-accent": theme.accent,
    "--site-accent-ink": theme.accentInk,
    ...(theme.soft ? { "--site-soft": theme.soft } : {}),
    ...(theme.muted ? { "--site-muted": theme.muted } : {}),
  } as CSSProperties;

  return (
    <div className={s.page} style={vars}>
      {/* The ground past the page's ends, overscrolled: the site's own in the light, the house's in the dark. */}
      <style>{`html{color-scheme:dark}html.light{color-scheme:light}html.light,html.light body{background:${theme.bg}}`}</style>
      <ThemeToggle className="absolute right-[16px] top-[16px] z-40 min-[1000px]:fixed" />
      <div className={s.shell}>
        <nav className={s.nav} aria-label="On this page">
          <Maker className={s.maker} />
          <a href={`#${sections[0].id}`} className={s.brand}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={icon} alt="" width={24} height={24} />
            <span>{name}</span>
          </a>
          <ul>
            {sections.map((x) => (
              <li key={x.id}>
                <a href={`#${x.id}`} className={active === x.id ? s.navActive : undefined} aria-current={active === x.id ? "location" : undefined}>
                  {x.label}
                </a>
              </li>
            ))}
          </ul>
          <p className={s.navFoot}>{navFoot}</p>
        </nav>

        <main className={s.main}>
          <header className={s.topbar}>
            <Maker className={s.mobileMaker} />
            <a href={`#${sections[0].id}`} className={s.mobileBrand}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={icon} alt="" width={24} height={24} />
              {name}
            </a>
            <p className={s.status}>{status}</p>
            <Anchor link={cta} className={s.cta} />
          </header>

          {children}

          <footer className={s.footer}>
            <span>{tagline}</span>
            {footerLinks.map((l) => (
              <Anchor key={l.href} link={l} />
            ))}
          </footer>
        </main>
      </div>
    </div>
  );
}

export function Section({ id, title, children }: { id: string; title?: string; children: ReactNode }) {
  return (
    <section id={id} className={s.section}>
      {title && (
        <h2 className={s.heading}>
          <span>{title}</span>
        </h2>
      )}
      {children}
    </section>
  );
}

/** The first paragraph, a touch larger. Pass `as="h1"` for the page's one heading. */
export function Lede({ children, as: Tag = "p" }: { children: ReactNode; as?: "p" | "h1" }) {
  return <Tag className={s.lede}>{children}</Tag>;
}

/** The demo under the lede: a video, a screenshot, or the thing itself, framed. */
export function Demo({ children, ratio, label, bare }: { children: ReactNode; ratio?: string; label?: string; bare?: boolean }) {
  return (
    <figure className={bare ? `${s.demo} ${s.demoBare}` : s.demo} style={ratio ? { aspectRatio: ratio } : undefined} aria-label={label}>
      {children}
    </figure>
  );
}

/** A numbered list; wrap the key words in <strong>. */
export function Steps({ items }: { items: ReactNode[] }) {
  return (
    <ol className={s.steps}>
      {items.map((x, i) => (
        <li key={i}>
          <span>{x}</span>
        </li>
      ))}
    </ol>
  );
}

export function Bullets({ items }: { items: ReactNode[] }) {
  return (
    <ul className={s.bullets}>
      {items.map((x, i) => (
        <li key={i}>
          <span>{x}</span>
        </li>
      ))}
    </ul>
  );
}

/** A quiet note set off by a rule on its left. */
export function Aside({ children }: { children: ReactNode }) {
  return <aside className={s.aside}>{children}</aside>;
}

export function Muted({ children }: { children: ReactNode }) {
  return <p className={s.muted}>{children}</p>;
}

/** White pills in a row: the browsers it works with, the apps it knows. */
export function Chips({ items }: { items: { label: ReactNode; icon?: string }[] }) {
  return (
    <div className={s.chips}>
      {items.map((x, i) => (
        <span key={i}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {x.icon && <img src={x.icon} alt="" width={22} height={22} />}
          {x.label}
        </span>
      ))}
    </div>
  );
}

/** A command to paste, with a copy button. */
export function Command({ children }: { children: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className={s.command}>
      <code>{children}</code>
      <button
        type="button"
        onClick={() => {
          void navigator.clipboard?.writeText(children).then(() => {
            setCopied(true);
            setTimeout(() => setCopied(false), 1400);
          });
        }}
      >
        {copied ? "Copied" : "Copy"}
      </button>
    </div>
  );
}

/** The soft box with the one thing to do: a line and an accent button. */
export function Callout({ children, link }: { children: ReactNode; link: LandingLink }) {
  return (
    <div className={s.callout}>
      <p>{children}</p>
      <Anchor link={link} className={s.button} />
    </div>
  );
}

export function Faq({ items, support }: { items: { q: string; a: ReactNode }[]; support?: string }) {
  return (
    <>
      <div className={s.faq}>
        {items.map((f) => (
          <details key={f.q}>
            <summary>{f.q}</summary>
            <p>{f.a}</p>
          </details>
        ))}
      </div>
      {support && (
        <p className={s.support}>
          Something else? Write to <a href={`mailto:${support}`}>{support}</a>
        </p>
      )}
    </>
  );
}

export const landingStyles = s;
