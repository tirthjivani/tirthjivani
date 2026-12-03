"use client";

import { useRef, useState, useSyncExternalStore } from "react";
import { flushSync } from "react-dom";
import { Moon, Sun } from "pixelarticons/react";

// The reveal: a circle from the toggle out past the farthest corner, over a
// second, easing out. Its soft edge is in globals.css. The theme is kept in
// localStorage "theme" and put on <html> before paint (app/layout.tsx).
const REVEAL = { duration: 1000, easing: "cubic-bezier(0.22, 1, 0.36, 1)" };
const EDGE = 28; // px: the soft edge, so it clears the corners too

// The theme is the html element's class (set before paint by the script in
// layout.tsx); the toggle reads it from there, and hears of each change.
const listeners = new Set<() => void>();
const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};
const getDark = () => !document.documentElement.classList.contains("light");
// Dark on the server and in the first render, so hydration matches; the
// real theme follows straight after.
const getServerDark = () => true;

function applyTheme(dark: boolean) {
  document.documentElement.classList.toggle("light", !dark);
  try {
    localStorage.setItem("theme", dark ? "dark" : "light");
  } catch {
    // Storage may be blocked (private mode, quota); fall through silently.
  }
  listeners.forEach((listener) => listener());
}

export function ThemeToggle() {
  const isDark = useSyncExternalStore(subscribe, getDark, getServerDark);
  const [hover, setHover] = useState(false);
  const btnRef = useRef<HTMLButtonElement>(null);
  const animatingRef = useRef(false);

  // Shows the current theme, and the other one while hovered:
  // light + !hover = sun, light + hover = moon,
  // dark + !hover = moon, dark + hover = sun → moon = (isDark !== hover).
  const moonShown = isDark !== hover;

  const onClick = () => {
    if (animatingRef.current) return;
    const btn = btnRef.current;
    const nextDark = !isDark;
    const flip = () => {
      // Straight to the page, so the new theme is there when the browser
      // snapshots it, and the icon with it.
      flushSync(() => applyTheme(nextDark));
    };
    // Without View Transitions, or with reduced motion: switch at once.
    if (
      !btn ||
      !("startViewTransition" in document) ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      flip();
      return;
    }

    const rect = btn.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const r =
      Math.hypot(
        Math.max(cx, window.innerWidth - cx),
        Math.max(cy, window.innerHeight - cy)
      ) + EDGE;

    animatingRef.current = true;
    // The browser snapshots the page, switches the theme, snapshots it again,
    // and shows the new snapshot over the old one through a circle growing
    // from the toggle. So the new theme spreads across the page, text and
    // pictures included, rather than a disc of colour painting over them.
    // Marks this view transition as the theme's (globals.css).
    const root = document.documentElement;
    root.classList.add("theme-flip");
    const transition = document.startViewTransition(flip);
    transition.ready
      .then(() => {
        document.documentElement.animate(
          {
            // Grown from the toggle: the mask's box widens while its corner
            // moves back by half as much, so its centre stays put.
            maskSize: ["0px 0px", `${2 * r}px ${2 * r}px`],
            maskPosition: [`${cx}px ${cy}px`, `${cx - r}px ${cy - r}px`],
          },
          {
            ...REVEAL,
            fill: "forwards",
            pseudoElement: "::view-transition-new(root)",
          }
        );
      })
      .catch(() => {});
    transition.finished.finally(() => {
      animatingRef.current = false;
      root.classList.remove("theme-flip");
    });
  };

  return (
    <button
      ref={btnRef}
      type="button"
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      onClick={onClick}
      className="relative inline-flex h-[24px] w-[24px] shrink-0 items-center justify-center text-white md:h-[16px] md:w-[16px]"
      style={{ mixBlendMode: "difference" }}
    >
      <Moon aria-hidden className={swap(moonShown)} />
      <Sun aria-hidden className={swap(!moonShown)} />
    </button>
  );
}

// The two icons share one spot (24px on a phone, 16px on desktop): the hidden
// one fades out a quarter turn away.
const swap = (shown: boolean) =>
  `absolute inset-0 h-full w-full transition duration-[350ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
    shown ? "" : "-rotate-90 opacity-0"
  }`;
