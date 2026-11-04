// The background music: one <audio> for the whole visit, kept here rather
// than in a component so it plays on across page changes. It's on unless the
// visitor turned it off (localStorage "music"), but a browser only lets it
// start once they've touched the page, so components/Music.tsx waits for
// that. MusicToggle shows and flips it.

// Streamed from the portfolio, so every tool shares the one file.
const SRC = "https://tirthjivani.in/audio/the-earth-prelude.m4a";
const VOLUME = 0.4;
const FADE = 1200; // ms to fade in, or out before pausing

let audio: HTMLAudioElement | null = null;
let playing = false;
let fading = 0;
// The fade under way: where it's heading, and what to do on arriving.
let fade: { volume: number; then?: () => void } | null = null;
const listeners = new Set<() => void>();

function element() {
  if (!audio) {
    const a = new Audio(SRC);
    a.loop = true;
    // Nothing downloads until it's first asked to play.
    a.preload = "none";
    a.volume = 0;
    // The browser's own media controls and the keyboard's media keys can
    // play and pause it too, a tab away: the chip follows them, and played
    // from there after a fade out, it fades back in.
    a.addEventListener("play", () => {
      set(true);
      if (a.volume < VOLUME) fadeTo(VOLUME);
    });
    a.addEventListener("pause", () => set(false));
    // A hidden tab runs no frames, so a fade under way ends at once there.
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) finish();
    });
    audio = a;
  }
  return audio;
}

function set(next: boolean) {
  if (playing === next) return;
  playing = next;
  listeners.forEach((listener) => listener());
}

export function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export const isPlaying = () => playing;

/** Whether the visitor wants it: yes, unless they've turned it off. */
export function wanted() {
  try {
    return localStorage.getItem("music") !== "off";
  } catch {
    return true;
  }
}

function remember(on: boolean) {
  try {
    localStorage.setItem("music", on ? "on" : "off");
  } catch {
    // Storage blocked (private mode): it just won't be remembered.
  }
}

// iOS ignores volume, so there it simply starts and stops.
function fadeTo(volume: number, then?: () => void) {
  const a = element();
  cancelAnimationFrame(fading);
  fade = { volume, then };
  if (document.hidden) return finish();
  const from = a.volume;
  const start = performance.now();
  const step = (now: number) => {
    // A frame's time can be earlier than `start` when the frame was already
    // under way as it was asked for, and a volume outside 0-1 throws, which
    // left the music playing silently. Hence the clamps.
    const t = Math.min(1, Math.max(0, (now - start) / FADE));
    a.volume = Math.min(1, Math.max(0, from + (volume - from) * t));
    if (t < 1) fading = requestAnimationFrame(step);
    else finish();
  };
  fading = requestAnimationFrame(step);
}

// Lands the fade under way, if there is one.
function finish() {
  if (!fade) return;
  cancelAnimationFrame(fading);
  const { volume, then } = fade;
  fade = null;
  element().volume = volume;
  then?.();
}

/** Starts it, fading in. False when the browser won't allow it yet. */
export async function play() {
  try {
    // Called before any await, so it counts as part of the click or key
    // press that asked for it.
    await element().play();
  } catch {
    return false;
  }
  set(true);
  fadeTo(VOLUME);
  return true;
}

/** Fades it out and pauses. */
export function pause() {
  set(false);
  fadeTo(0, () => element().pause());
}

/** The button: off if it's playing, on if not, and remembered either way. */
export function toggle() {
  remember(!playing);
  if (playing) pause();
  else void play();
}
