"use client";

import { useSyncExternalStore } from "react";
import { Volume2, VolumeX } from "pixelarticons/react";

// Mutes/unmutes the global UI click sound. State lives in localStorage under
// "sound" ("on" | "off"); ClickSound reads it live on each click. Icon is a
// speaker: with sound waves when on, crossed out when muted.
// Muted is localStorage "sound" being "off"; the toggle hears of its own
// changes.
const listeners = new Set<() => void>();
const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};
const getMuted = () => {
  try {
    return localStorage.getItem("sound") === "off";
  } catch {
    return false;
  }
};

export function SoundToggle() {
  const muted = useSyncExternalStore(subscribe, getMuted, () => false);

  const toggle = () => {
    try {
      localStorage.setItem("sound", muted ? "on" : "off");
    } catch {}
    listeners.forEach((listener) => listener());
  };

  return (
    <button
      type="button"
      aria-label={muted ? "Unmute UI sound" : "Mute UI sound"}
      aria-pressed={muted}
      onClick={toggle}
      className="relative inline-flex h-[24px] w-[24px] shrink-0 items-center justify-center text-white md:h-[16px] md:w-[16px]"
      style={{ mixBlendMode: "difference" }}
    >
      <Volume2 aria-hidden className={fade(!muted)} />
      <VolumeX aria-hidden className={fade(muted)} />
    </button>
  );
}

// The two icons share one spot (24px on a phone, 16px on desktop) and
// crossfade.
const fade = (shown: boolean) =>
  `absolute inset-0 h-full w-full transition-opacity duration-[280ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
    shown ? "" : "opacity-0"
  }`;
