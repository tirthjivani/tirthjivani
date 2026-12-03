"use client";

import {
  useEffect,
  useId,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { Pause, Play, Volume1, Volume2, VolumeX } from "pixelarticons/react";
import { ArrowUpRight } from "./ArrowUpRight";
import {
  canSetVolume,
  choose,
  getIndex,
  getLevel,
  isPlaying,
  next,
  previous,
  progress,
  setLevel,
  subscribe,
  toggle,
  tracks,
} from "@/lib/music";

// The background music (lib/music.ts): a chip like the navbar's tabs, in
// the bottom-left corner, that opens a small player above it. Its icon is a
// record on a turntable: it spins up when the music starts, and when it stops it winds
// down to rest square on the pixel grid while a slash draws across it.

const TURN = 2400; // ms a turn takes at full speed
const SPIN_UP = 700; // ms to reach full speed
const WIND_DOWN = 500; // ms to coast to a stop from it, before the landing
const STEP = 30; // ms between the slash's blocks drawing in, or out

// The slash: pixelarticons' staircase from corner to corner, as on EyeOff,
// a block at each of these, down the diagonal.
const SLASH = Array.from({ length: 10 }, (_, k) => 2 + 2 * k);

/** The chip, fixed in the bottom-left corner on the navbar's 16px margin
 *  and blended like it, and the player it opens just above it. */
export function MusicDock({ hidden }: { hidden?: boolean }) {
  const dock = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  // The phone menu covering it closes it, rather than leaving it to come
  // back when the menu goes.
  const [wasHidden, setWasHidden] = useState(hidden);
  if (hidden !== wasHidden) {
    setWasHidden(hidden);
    if (hidden) setOpen(false);
  }

  // Open, it closes on Escape or a press anywhere outside it and the chip.
  // Focus inside it goes back to the chip, rather than into the closed pane.
  useEffect(() => {
    if (!open) return;
    const close = () => {
      if (panel.current?.contains(document.activeElement)) {
        dock.current?.querySelector("button")?.focus();
      }
      setOpen(false);
    };
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    const away = (e: PointerEvent) => {
      const t = e.target as Node;
      if (!panel.current?.contains(t) && !dock.current?.contains(t)) close();
    };
    window.addEventListener("keydown", key);
    window.addEventListener("pointerdown", away);
    return () => {
      window.removeEventListener("keydown", key);
      window.removeEventListener("pointerdown", away);
    };
  }, [open]);

  return (
    <>
      <MusicPanel ref={panel} open={open} />
      <div
        ref={dock}
        data-music-dock
        className={`fixed bottom-[16px] left-[16px] z-50 transition-opacity duration-300 ${
          hidden ? "pointer-events-none opacity-0" : ""
        }`}
        style={{ mixBlendMode: "difference" }}
      >
        <MusicToggle open={open} onOpen={() => setOpen((o) => !o)} />
      </div>
    </>
  );
}

// Skip forward, drawn on pixelarticons' grid to sit with its Play: the same
// arrow, two cells left, against a bar. Mirrored, it skips back.
function SkipIcon({ back }: { back?: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden
      className="h-[16px] w-[16px]"
      style={back ? { transform: "scaleX(-1)" } : undefined}
    >
      <path d="M13 11h-2V9h2zm0 4h-2v-2h2zm-2 2H9v-2h2zm0-8H9V7h2zM9 7H7V5h2zM7 21H5V3h2zm6-8h2v-2h-2zm-6 4h2v2H7zm10-13h2v16h-2z" />
    </svg>
  );
}

// Three bars rising and falling beside the track that's on; still while it's
// paused (globals.css, .music-eq).
function Bars({ moving }: { moving: boolean }) {
  return (
    <span aria-hidden className="music-eq" data-moving={moving || undefined}>
      <span />
      <span />
      <span />
    </span>
  );
}

const noop = () => () => {};

const DIM = "text-[color:color-mix(in_srgb,var(--fg)_45%,transparent)]";
const control = `flex h-[28px] w-[28px] items-center justify-center ${DIM} transition-[color,scale] duration-150 ease-in-out hover:text-[color:var(--fg)] active:scale-90`;
const pad = (n: number) => String(n).padStart(2, "0");

/** The player: the tracks to pick from, then the one on, how far into it,
 *  and its controls, nearest the chip. Not blended, unlike the chip: a
 *  frosted pane of the case studies' tile, a lift off the page as theirs
 *  are, so it reads in either theme over anything. */
function MusicPanel({
  ref,
  open,
}: {
  ref: React.Ref<HTMLDivElement>;
  open: boolean;
}) {
  const playing = useSyncExternalStore(subscribe, isPlaying, () => false);
  const index = useSyncExternalStore(subscribe, getIndex, () => 0);
  const volume = useSyncExternalStore(subscribe, getLevel, () => 1);
  // iOS has no volume a page can set, so there the slider would do nothing.
  const adjustable = useSyncExternalStore(noop, canSetVolume, () => true);
  const track = tracks[index];

  // How far into the track, drawn straight onto the bar each frame while
  // it's open and playing.
  const bar = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = bar.current;
    if (!el) return;
    let raf = 0;
    const draw = () => {
      el.style.transform = `scaleX(${progress()})`;
      if (open && playing) raf = requestAnimationFrame(draw);
    };
    draw();
    return () => cancelAnimationFrame(raf);
  }, [open, playing, index]);

  // The speaker mutes, and brings back the volume it had.
  const before = useRef(volume || 1);
  const mute = () => {
    if (volume > 0) {
      before.current = volume;
      setLevel(0);
    } else setLevel(before.current || 1);
  };
  const VolumeIcon = volume === 0 ? VolumeX : volume < 0.5 ? Volume1 : Volume2;

  return (
    <div
      ref={ref}
      id="music-player"
      role="dialog"
      aria-label="Music player"
      inert={!open}
      className={`fixed bottom-[47px] left-[16px] z-50 w-[300px] max-w-[calc(100vw-32px)] origin-bottom-left font-mono text-[13px] uppercase leading-[16px] text-[color:var(--fg)] transition-[opacity,translate,scale] duration-200 ease-out motion-reduce:transition-none ${
        open
          ? "translate-y-0 scale-100 opacity-100"
          : "pointer-events-none translate-y-[6px] scale-[0.98] opacity-0"
      }`}
      style={{
        background: "color-mix(in srgb, var(--cs-tile) 84%, transparent)",
        WebkitBackdropFilter: "blur(24px) saturate(1.4)",
        backdropFilter: "blur(24px) saturate(1.4)",
      }}
    >
      {/* The tracks: any of them, a press away. */}
      <ol
        aria-label="Tracks"
        className="m-0 max-h-[min(288px,45svh)] list-none overflow-y-auto p-[8px]"
      >
        {tracks.map((t, i) => {
          const on = i === index;
          return (
            <li key={t.src}>
              <button
                type="button"
                aria-current={on || undefined}
                onClick={() => choose(i)}
                className={`grid w-full grid-cols-[3ch_minmax(0,1fr)_12px] items-center gap-x-[10px] px-[8px] py-[4px] text-left uppercase transition-colors duration-150 hover:bg-[color:color-mix(in_srgb,var(--fg)_6%,transparent)] ${
                  on ? "text-[color:var(--fg)]" : DIM
                }`}
              >
                <span className="tabular-nums opacity-70">{pad(i + 1)}</span>
                <span className="truncate">{t.title}</span>
                {on ? <Bars moving={playing} /> : <span />}
              </button>
            </li>
          );
        })}
      </ol>

      <div className="border-t border-[color:color-mix(in_srgb,var(--fg)_12%,transparent)] px-[16px] pb-[12px] pt-[14px]">
        {/* The one on: its name, who it's by, and a link to it on Apple
            Music where it's one of theirs. */}
        <div aria-live="polite" className="flex items-start justify-between gap-[12px]">
          <p className="m-0 min-w-0">
            <span className="block truncate">{track.title}</span>
            <span className={`mt-[2px] block truncate ${DIM}`}>
              {track.artist ?? " "}
            </span>
          </p>
          {track.link ? (
            <a
              href={track.link}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${track.title} on Apple Music`}
              title="Listen on Apple Music"
              className={`-mr-[6px] -mt-[6px] ${control}`}
            >
              <ArrowUpRight aria-hidden width={16} height={16} className="block" />
            </a>
          ) : null}
        </div>

        <span
          aria-hidden
          className="mt-[12px] block h-px overflow-hidden bg-[color:color-mix(in_srgb,var(--fg)_15%,transparent)]"
        >
          <span
            ref={bar}
            className="block h-full origin-left bg-[color:var(--fg)]"
            style={{ transform: "scaleX(0)" }}
          />
        </span>

        <div className="mt-[8px] flex items-center gap-[4px]">
          <div className="-ml-[6px] flex items-center">
            <button type="button" aria-label="Previous track" onClick={previous} className={control}>
              <SkipIcon back />
            </button>
            <button
              type="button"
              // Music.tsx leaves presses on this to it.
              data-music
              aria-label={playing ? "Turn the music off" : "Turn the music on"}
              aria-pressed={playing}
              onClick={toggle}
              className={`${control} text-[color:var(--fg)]`}
            >
              {playing ? (
                <Pause aria-hidden width={16} height={16} />
              ) : (
                <Play aria-hidden width={16} height={16} />
              )}
            </button>
            <button type="button" aria-label="Next track" onClick={next} className={control}>
              <SkipIcon />
            </button>
          </div>
          {adjustable ? (
            <div className="ml-auto flex w-[128px] items-center gap-[6px]">
              <button
                type="button"
                aria-label={volume === 0 ? "Unmute" : "Mute"}
                onClick={mute}
                className={control}
              >
                <VolumeIcon aria-hidden width={16} height={16} />
              </button>
              <input
                type="range"
                min={0}
                max={1}
                step={0.01}
                value={volume}
                onChange={(e) => setLevel(Number(e.target.value))}
                aria-label="Volume"
                className="tool-range min-w-0 flex-1"
              />
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}

function MusicToggle({
  open,
  onOpen,
}: {
  open: boolean;
  onOpen: () => void;
}) {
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
      // Opens the player. The first press here, like one anywhere, also
      // starts the music if the browser was holding it back (Music.tsx).
      aria-expanded={open}
      aria-controls="music-player"
      onClick={onOpen}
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
