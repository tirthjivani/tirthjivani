"use client";

import { useSyncExternalStore } from "react";
import { flipTheme, isDark, subscribeTheme } from "./theme";

// Light or dark: a round chip in the page's corner, which turns the page over
// at a tap (theme.ts).

// Pikaicons' moon and sun (pikaicons.com, MIT).
const MOON = "M21 11.966A6.5 6.5 0 1 1 12.035 3H12a9 9 0 1 0 9 9z";
const SUN =
  "M12 23v-1m-7.778-2.222.707-.707M1 12h1m2.222-7.778.707.707M12 2V1m7.071 3.929.707-.707M22 12h1m-3.929 7.071.707.707M18 12a6 6 0 1 1-12 0 6 6 0 0 1 12 0Z";

function Icon({ d, className }: { d: string; className: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={18}
      height={18}
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      className={`absolute inset-0 m-auto transition duration-[350ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${className}`}
    >
      <path d={d} />
    </svg>
  );
}

export function ThemeToggle({ className = "" }: { /** Where it is. */ className?: string }) {
  const dark = useSyncExternalStore(subscribeTheme, isDark, () => false);
  return (
    <div className={className}>
      <button
        type="button"
        aria-label="Dark mode"
        aria-pressed={dark}
        onClick={(e) => flipTheme(e.currentTarget)}
        className="relative flex h-[31px] w-[31px] cursor-pointer items-center justify-center rounded-full bg-[color:var(--chip)] text-[color:color-mix(in_srgb,var(--fg)_80%,transparent)] transition duration-150 ease-in-out hover:text-[color:var(--fg)] active:scale-[0.94]"
      >
        {/* The theme that's on. From the class on <html>, so it's right from
            the first paint. The other is a quarter turn away. */}
        <Icon d={MOON} className="[html.light_&]:-rotate-90 [html.light_&]:opacity-0" />
        <Icon d={SUN} className="-rotate-90 opacity-0 [html.light_&]:rotate-0 [html.light_&]:opacity-100" />
      </button>
    </div>
  );
}
