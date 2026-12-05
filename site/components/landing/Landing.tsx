"use client";

import { useEffect, useState, type CSSProperties, type ReactNode } from "react";
import s from "./landing.module.css";

// The house style of holdall.tirthjivani.in and pokey.tirthjivani.in, as a kit:
// one quiet column beside a sticky side index, Circular in two weights, small
// labelled section rules, hairlines and white chips. Each site brings only its
// own ground and accent (theme), its words and its demo.

export type LandingTheme = {
  /** The page's ground, overscroll included. */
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

function useActiveSection(ids: string[]) {
  const [active, setActive] = useState(ids[0]);
  useEffect(() => {
    const els = ids.map((id) => document.getElementById(id)).filter((e): e is HTMLElement => !!e);
    const io = new IntersectionObserver(
      (entries) => {
        const seen = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (seen[0]) setActive(seen[0].target.id);
      },
      { rootMargin: "-20% 0px -65% 0px" },
    );
    els.forEach((e) => io.observe(e));
    return () => io.disconnect();
  }, [ids]);
  return active;
}

export function Landing({ name, icon, sections, navFoot, status, cta, theme, tagline, footerLinks, children }: Props) {
  const [ids] = useState(() => sections.map((x) => x.id));
  const active = useActiveSection(ids);
  const vars = {
    "--bg": theme.bg,
    "--accent": theme.accent,
    "--accent-ink": theme.accentInk,
    ...(theme.soft ? { "--soft": theme.soft } : {}),
    ...(theme.muted ? { "--muted": theme.muted } : {}),
  } as CSSProperties;

  return (
    <div className={s.page} style={vars}>
      {/* The rest of the site may wear a dark theme: this page sets its own ground. */}
      <style>{`html,body{background:${theme.bg};color-scheme:light}`}</style>
      <div className={s.shell}>
        <nav className={s.nav} aria-label="On this page">
          <a href={`#${sections[0].id}`} className={s.brand}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={icon} alt="" width={26} height={26} />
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
            <a href={`#${sections[0].id}`} className={s.mobileBrand}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={icon} alt="" width={22} height={22} />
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
