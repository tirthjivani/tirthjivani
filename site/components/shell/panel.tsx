"use client";

import { useEffect, useState, type ReactNode } from "react";

// The pieces of a tool's right-hand panel, in the portfolio's language: mono
// capitals, dimmed labels, chips for anything to press.

const chip =
  "inline-flex items-center gap-[6px] rounded-[3px] bg-[color:var(--chip)] font-mono text-[13px] uppercase leading-none transition-colors duration-150 ease-in-out";
const dim = "text-white/40 hover:text-white/60 active:text-white/20";

export function PanelHeader({ number, name, description }: { number: string; name: string; description: string }) {
  return (
    <div>
      <p className="m-0 font-mono text-[13px] uppercase leading-none text-white/40">{number}</p>
      <h1 className="m-0 mt-[12px] text-[28px] font-normal leading-[1.05] tracking-[-0.035em]">{name}</h1>
      <p className="m-0 mt-[12px] text-[15px] leading-[1.45] text-white/60">{description}</p>
    </div>
  );
}

export function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt-[40px]">
      <h2 className="m-0 font-mono text-[13px] font-normal uppercase leading-none text-white/40">{title}</h2>
      <div className="mt-[16px] flex flex-col gap-[14px]">{children}</div>
    </section>
  );
}

/** A setting: its name on the left, its control on the right. */
export function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="grid grid-cols-[96px_minmax(0,1fr)] items-center gap-x-[12px]">
      <span className="font-mono text-[13px] uppercase leading-none text-white/40">{label}</span>
      <div className="flex min-w-0 flex-wrap items-center gap-[6px]">{children}</div>
    </div>
  );
}

/** One of a few: chips, the chosen one lit like the portfolio's current tab. */
export function Choice<T extends string | number | boolean>({
  options,
  value,
  onChange,
}: {
  options: { label: string; value: T }[];
  value: T;
  onChange: (v: T) => void;
}) {
  return options.map((o) => (
    <button
      key={String(o.value)}
      type="button"
      aria-pressed={o.value === value}
      onClick={() => onChange(o.value)}
      className={`${chip} cursor-pointer px-[7px] py-[5px] ${o.value === value ? "text-white" : dim}`}
    >
      {o.label}
    </button>
  ));
}

/** Colour swatches, the chosen one ringed. */
export function Swatches({ colors, value, onChange }: { colors: string[]; value: string; onChange: (c: string) => void }) {
  return colors.map((c) => (
    <button
      key={c}
      type="button"
      aria-label={c}
      aria-pressed={c === value}
      onClick={() => onChange(c)}
      className={`size-[23px] cursor-pointer rounded-[3px] p-[5px] transition-colors duration-150 ${
        c === value ? "bg-white/25" : "bg-[color:var(--chip)] hover:bg-white/10"
      }`}
    >
      <span className="block size-full rounded-[2px]" style={{ background: c }} />
    </button>
  ));
}

export function Slider({
  value,
  min,
  max,
  step,
  onChange,
  format = (v) => String(v),
  label,
}: {
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (v: number) => void;
  format?: (v: number) => string;
  label: string;
}) {
  return (
    <>
      <input
        type="range"
        aria-label={label}
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="min-w-0 flex-1"
      />
      <span className="w-[4ch] text-right font-mono text-[13px] leading-none tabular-nums text-white/60">
        {format(value)}
      </span>
    </>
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
