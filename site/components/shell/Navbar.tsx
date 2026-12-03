"use client";

import { useEffect, useState } from "react";
import { MusicDock } from "./MusicToggle";
import { NavLive } from "./NavLive";
import { SoundToggle } from "./SoundToggle";
import { ThemeToggle } from "./ThemeToggle";
import { EMAIL, INSTAGRAM, LINKEDIN, PHOTOS_INSTAGRAM } from "@/lib/contact";

// tirthjivani.in's navbar, as it sits on a tool's page there: the logo back
// to the portfolio, the clock, the tabs with Tools lit, the sound and theme
// toggles, and on a phone a Menu. Every link goes back to the portfolio.

const SITE = "https://tirthjivani.in";

// The home page's card is this wide; the tabs' column matches it.
const CARD_WIDTH = "clamp(200px, min(26vw, 44vh), 440px)";

const BIO =
  "Tirth Jivani is a Sr. Product Designer with 5+ years of experience designing AI SaaS products & scalable systems. Specialised in simplifying complex workflows into intuitive user experiences. Built & launched multiple 0→1 products across AI, automation, and analytics, contributing to ARR growth from $4M to $30M. Love experimenting with Claude Code.";

const TABS = [
  { label: "Work", href: `${SITE}/` },
  { label: "Tools", href: `${SITE}/tools`, active: true },
  { label: "Archives", href: `${SITE}/archives` },
  { label: "Photographs", href: `${SITE}/photographs` },
  { label: "About", href: `${SITE}/about` },
];

// The desktop tabs (and the phone's Menu) are chips: mono capitals on the
// chip fill, mixed for the header's `difference` blend (--nav-chip). The
// current page's is inverted: the page's ink as its fill, its ground as the
// text.
const tabCls = (active?: boolean) =>
  `overflow-hidden whitespace-nowrap rounded-[3px] px-[7px] py-[5px] font-mono uppercase transition-colors duration-150 ease-in-out ${
    active
      ? "bg-[color:var(--fg)] text-[color:var(--bg)]"
      : "bg-[color:var(--nav-chip)] text-white/40 hover:text-white/60 active:text-white/20"
  }`;

const navLinkCls = (active?: boolean) =>
  `transition-colors duration-150 ease-in-out ${
    active ? "text-white" : "text-white/30 hover:text-white/50 active:text-white/20"
  }`;

export function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  // Lock the body only while the menu is open.
  useEffect(() => {
    if (!menuOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [menuOpen]);

  return (
    <>
      <header data-navbar className="fixed top-0 left-0 right-0 z-50" style={{ mixBlendMode: "difference" }}>
        <div className="grid grid-cols-12 items-start gap-x-[10px] px-[16px] pt-[16px] text-white">
          {/* On a phone the clock follows the logo on its baseline; from md
              up this row steps aside (display: contents), so it takes its
              own cell on the tabs' line, from column 4. */}
          <div className="col-start-1 col-span-8 row-start-1 flex items-baseline gap-[10px] md:contents">
            <a
              href={SITE}
              aria-label="Tirth Jivani"
              className="inline-block whitespace-nowrap text-[18px] font-medium leading-none tracking-[-0.54px] md:col-span-3 md:col-start-1 md:row-start-1 md:justify-self-start md:text-[14px] md:tracking-[-0.42px]"
              style={{ fontFamily: "var(--font-riteblock)" }}
            >
              TJ
            </a>
            <div className="flex items-baseline gap-[6px] md:col-span-5 md:col-start-4 md:row-start-1">
              <NavLive />
            </div>
          </div>

          <div
            className="col-start-9 col-span-4 row-start-1 hidden flex-col gap-[32px] text-[13px] leading-none md:flex"
            style={{ width: `min(${CARD_WIDTH}, calc(100% - 64px))` }}
          >
            <div className="flex flex-wrap gap-[6px] min-[1360px]:w-max min-[1360px]:flex-nowrap">
              {TABS.map((t) => (
                <a key={t.label} href={t.href} className={tabCls(t.active)}>
                  {t.label}
                </a>
              ))}
            </div>
          </div>

          <div className="col-start-12 col-span-1 row-start-1 flex h-[18px] items-center justify-end gap-[20px] md:h-[23px] md:gap-[12px]">
            <SoundToggle />
            <ThemeToggle />
            <button
              type="button"
              onClick={() => setMenuOpen((o) => !o)}
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
              className="relative z-[60] shrink-0 rounded-[3px] bg-[color:var(--nav-chip)] px-[7px] py-[5px] font-mono text-[13px] uppercase leading-none text-white transition-opacity duration-150 md:hidden"
            >
              {menuOpen ? "Close" : "Menu"}
            </button>
          </div>
        </div>
      </header>

      {/* The music chip, bottom left; out of the way of the phone menu. */}
      <MusicDock hidden={menuOpen} />

      <div
        id="mobile-menu"
        aria-hidden={!menuOpen}
        inert={!menuOpen}
        style={{ backgroundColor: "var(--bg)", color: "var(--fg)" }}
        className={`fixed inset-0 z-40 flex flex-col gap-[40px] px-[20px] pb-[40px] transition-opacity duration-300 ease-out md:hidden ${
          menuOpen ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0"
        }`}
      >
        <nav className="flex flex-col gap-[20px] text-[28px] leading-none tracking-[-0.03em]" style={{ marginTop: "25vh" }}>
          {TABS.map((t) => (
            <a key={t.label} href={t.href} onClick={() => setMenuOpen(false)} className={navLinkCls(t.active)}>
              {t.label}
            </a>
          ))}
        </nav>

        <div className="mt-auto flex flex-col gap-[20px]">
          <p className="text-[16px] leading-[1.35] text-white/80">{BIO}</p>

          <div className="flex flex-col gap-[12px] text-[15px] leading-none">
            <div className="flex gap-[6px]">
              <span className="text-white/30">Email:</span>
              <a href={`mailto:${EMAIL}`} target="_blank" rel="noopener noreferrer">
                {EMAIL}
              </a>
            </div>
            <div className="flex flex-wrap gap-[6px]">
              <span className="text-white/30">Insta:</span>
              <a href={INSTAGRAM} target="_blank" rel="noopener noreferrer">
                @tirth.design
              </a>
              <a href={PHOTOS_INSTAGRAM} target="_blank" rel="noopener noreferrer">
                @tirth.photos
              </a>
            </div>
            <div className="flex gap-[6px]">
              <span className="text-white/30">Linkedin:</span>
              <a href={LINKEDIN} target="_blank" rel="noopener noreferrer">
                /tirthjivani
              </a>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
