"use client";

import { useEffect, useId, useRef, useSyncExternalStore } from "react";
import { isPlaying, subscribe, toggle } from "@/lib/music";

// Plays and pauses the background music (lib/music.ts): a chip like the
// navbar's tabs, in the bottom-left corner. Its icon is a record on a
// turntable: it spins up when the music starts, and when it stops it winds
// down to rest square on the pixel grid while a slash draws across it.

const TURN = 2400; // ms a turn takes at full speed
const SPIN_UP = 700; // ms to reach full speed
const WIND_DOWN = 500; // ms to coast to a stop from it, before the landing
const STEP = 30; // ms between the slash's blocks drawing in, or out

// The slash: pixelarticons' staircase from corner to corner, as on EyeOff,
// a block at each of these, down the diagonal.
const SLASH = Array.from({ length: 10 }, (_, k) => 2 + 2 * k);

/** The chip, fixed in the bottom-left corner on the 16px margin, blended
 *  like the portfolio's. */
export function MusicDock() {
  return (
    <div className="fixed bottom-[16px] left-[16px] z-50" style={{ mixBlendMode: "difference" }}>
      <MusicToggle />
    </div>
  );
}

function MusicToggle() {
  const playing = useSyncExternalStore(subscribe, isPlaying, () => false);
  const mask = `music-${useId().replace(/[^\w-]/g, "")}`;
  const disc = useRef<SVGGElement>(null);
  const spin = useRef({ angle: 0, speed: 0, brake: 0, rest: 0, raf: 0 });

  useEffect(() => {
    const el = disc.current;
    const s = spin.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }
    const full = 360 / TURN; // degrees per ms
    if (!playing) {
      if (s.speed === 0) return;
      // Brake to rest on the next half turn past where it would coast to:
      // the pixels land square, and the glints clear of the slash.
      const coast = (s.speed * s.speed) / (2 * (full / WIND_DOWN));
      s.rest = Math.ceil((s.angle + coast) / 180) * 180;
      s.brake = (s.speed * s.speed) / (2 * Math.max(s.rest - s.angle, 1));
    }
    let last = performance.now();
    const frame = (now: number) => {
      const dt = Math.min(64, now - last);
      last = now;
      s.speed = playing
        ? Math.min(full, s.speed + (full / SPIN_UP) * dt)
        : Math.max(0, s.speed - s.brake * dt);
      s.angle += s.speed * dt;
      if (!playing && s.speed === 0) s.angle = s.rest % 360;
      el.style.transform = `rotate(${s.angle % 360}deg)`;
      s.raf = playing || s.speed > 0 ? requestAnimationFrame(frame) : 0;
    };
    cancelAnimationFrame(s.raf);
    s.raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(s.raf);
  }, [playing]);

  // The slash draws in from the top left, and back out the way it came.
  const block = (k: number) => ({
    opacity: playing ? 0 : 1,
    transitionDelay: `${(playing ? SLASH.length - 1 - k : k) * STEP}ms`,
  });
  const fade = "transition-opacity duration-[120ms] motion-reduce:transition-none";

  return (
    // Lit like the current page's tab while it plays, dimmed like the others
    // while it doesn't.
    <button
      type="button"
      // Music.tsx leaves presses on this to it.
      data-music
      aria-pressed={playing}
      onClick={toggle}
      className={`inline-flex h-[23px] items-center gap-[6px] rounded-[3px] bg-[color:var(--nav-chip)] pl-[4px] pr-[7px] font-mono text-[13px] uppercase leading-none transition-[color,scale] duration-150 ease-in-out active:scale-95 ${
        playing
          ? "text-white"
          : "text-white/40 hover:text-white/60 active:text-white/20"
      }`}
    >
      <svg
        viewBox="0 0 24 24"
        fill="currentColor"
        aria-hidden
        className="h-[16px] w-[16px] shrink-0 overflow-visible"
      >
        {/* Clears a block either side of the slash, so it reads apart
            from the record under it. */}
        <mask id={mask} maskUnits="userSpaceOnUse" x="0" y="0" width="24" height="24">
          <rect width="24" height="24" fill="white" />
          {SLASH.map((p, k) => (
            <path
              key={p}
              d={`M${p - 2} ${p}h6v2h-6z`}
              fill="black"
              className={fade}
              style={block(k)}
            />
          ))}
        </mask>
        <g mask={`url(#${mask})`}>
          {/* The record, on pixelarticons' 24-cell grid: its circle, the
              label round the spindle hole as on its radio, and two glints,
              so the spin shows. Dimmed while it's stopped. */}
          <g
            ref={disc}
            className="transition-opacity duration-300 [transform-box:fill-box] [transform-origin:center]"
            style={{ opacity: playing ? 1 : 0.6 }}
          >
            <path d="M6 2h12v2H6zm0 18h12v2H6zM2 6h2v12H2zm18 0h2v12h-2zm-2-2h2v2h-2zm0 14h2v2h-2zM4 4h2v2H4zm0 14h2v2H4z" />
            <path d="M11 9h2v2h-2zm0 4h2v2h-2zm-2-2h2v2H9zm4 0h2v2h-2z" />
            <path d="M13 5h2v2h-2zm2 2h2v2h-2zM7 15h2v2H7zm2 2h2v2H9z" />
          </g>
        </g>
        {SLASH.map((p, k) => (
          <rect
            key={p}
            x={p}
            y={p}
            width="2"
            height="2"
            className={fade}
            style={block(k)}
          />
        ))}
      </svg>
      Music
    </button>
  );
}
