"use client";

import { useEffect, useState, type ReactNode } from "react";

// The pieces of a tool's page (ToolShell), in the portfolio's language: mono
// capitals, dimmed labels, chips for anything to press. The same as
// tirthjivani.in's components/tools/panel.tsx, less the controls this page
// has no use for.

const chip =
  "inline-flex items-center gap-[6px] rounded-[3px] bg-[color:var(--chip)] font-mono text-[13px] uppercase leading-none transition-colors duration-150 ease-in-out";
const dim = "text-white/40 hover:text-white/60 active:text-white/20";

export function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt-[40px]">
      <h2 className="m-0 font-mono text-[13px] font-normal uppercase leading-none text-white/40">{title}</h2>
      <div className="mt-[16px] flex flex-col gap-[14px]">{children}</div>
    </section>
  );
}

/** Code to take, with a button that copies it. */
export function Code({ code, label }: { code: string; label: string }) {
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return;
    const t = window.setTimeout(() => setCopied(false), 1600);
    return () => window.clearTimeout(t);
  }, [copied]);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
    } catch {
      // No clipboard here: the code can still be selected by hand.
    }
  };
  return (
    <div className="rounded-[3px] bg-[color:var(--chip)]">
      <div className="flex items-center justify-between px-[10px] pt-[8px]">
        <span className="font-mono text-[13px] uppercase leading-none text-white/40">{label}</span>
        <button type="button" onClick={copy} className={`cursor-pointer font-mono text-[13px] uppercase leading-none ${dim}`}>
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
      <pre className="m-0 overflow-x-auto px-[10px] pb-[10px] pt-[10px] font-mono text-[12px] leading-[1.5] text-white/80">
        <code>{code}</code>
      </pre>
    </div>
  );
}

/** A chip off to another site, or a file to save. */
export function LinkChip({ href, children, download }: { href: string; children: ReactNode; download?: boolean }) {
  return (
    <a
      href={href}
      {...(download ? { download: true } : { target: "_blank", rel: "noopener noreferrer" })}
      className={`${chip} ${dim} py-[3px] pl-[7px] pr-[3px]`}
    >
      {children}
      {download ? <ArrowDown /> : <ArrowUpRight />}
    </a>
  );
}

/** The same chip, to a page on this site: no new tab, and an arrow ahead. */
export function PageChip({ href, children }: { href: string; children: ReactNode }) {
  // A full page load, not next/link: the home is a world of its own, with
  // none of this page's sound or music.
  return (
    <a href={href} className={`${chip} ${dim} py-[3px] pl-[7px] pr-[3px]`}>
      {children}
      <ArrowRight />
    </a>
  );
}

// Where this tool could go next, and who to tell: @tirth.design on Instagram.
const INSTAGRAM = "https://instagram.com/tirth.design";

export function Ideas({ ideas }: { ideas: string[] }) {
  return (
    <Section title="Ideas">
      <ul className="m-0 flex list-none flex-col gap-[8px] p-0">
        {ideas.map((idea) => (
          <li key={idea} className="flex gap-[8px] text-[15px] leading-[1.45] text-white/60">
            <span aria-hidden className="text-white/40">
              →
            </span>
            {idea}
          </li>
        ))}
      </ul>
      <p className="m-0 text-[15px] leading-[1.45] text-white/60">
        Want one of these, or something wilder? Let&apos;s make it.
      </p>
      <div className="flex flex-wrap gap-[6px]">
        <LinkChip href={INSTAGRAM}>@tirth.design</LinkChip>
      </div>
    </Section>
  );
}

// The portfolio's arrows, on pixelarticons' 24-cell grid.
function ArrowUpRight() {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden className="block shrink-0">
      <path d="M9 5h10v2H9zm2 2h8v2h-8zm2 2h6v2h-6zm2 2h4v2h-4zm2 2h2v2h-2zM11 11h2v2h-2zm-2 2h2v2H9zm-2 2h2v2H7zm-2 2h2v2H5z" />
    </svg>
  );
}

function ArrowDown() {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden className="block shrink-0">
      <path d="M11 4h2v12h-2zM5 12h2v2H5zm2 2h2v2H7zm2 2h2v2H9zm8-4h2v2h-2zm-2 2h2v2h-2zm-2 2h2v2h-2zm-2 2h2v2h-2z" />
    </svg>
  );
}

// ArrowDown turned a quarter: a shaft and a stepped head, pointing on.
function ArrowRight() {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden className="block shrink-0">
      <path d="M4 11h12v2H4zM12 5h2v2h-2zm2 2h2v2h-2zm2 2h2v2h-2zm-4 8h2v2h-2zm2-2h2v2h-2zm2-2h2v2h-2zm2-2h2v2h-2z" />
    </svg>
  );
}
