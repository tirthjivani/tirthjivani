// The background music: one <audio> for the whole visit, kept here rather
// than in a component so it plays on across page changes. It's on unless the
// visitor turned it off (localStorage "music"), but a browser only lets it
// start once they've touched the page, so components/Music.tsx waits for
// that. The chip and its player (components/shell/MusicToggle) show and change it: on and
// off, the track, the volume.
//
// The tracks (lib/tracks.ts) play one after another, round and round. Which
// one and how loud are remembered too, so a visit picks up where it left off.
// Each track's own gain is folded into the volume, so they all play as loud
// as each other at any one setting of the slider.
//
// Loading a track takes a moment, and the visitor can change their mind in
// it: pause, skip again, play. So every change of mind bumps `token`, and a
// step that resumes after a wait (a fade landing, a track loading) checks it
// first and gives up if it has moved on. Whatever asked last wins.

import { TRACKS } from "@/lib/tracks";

// Full: the music as loud as the computer's own volume, until the visitor
// turns it down.
const VOLUME = 1;
const FADE = 1200; // ms to fade in, or out before pausing
const SWITCH = 350; // ms to fade out of a track, skipping to another

let audio: HTMLAudioElement | null = null;
/** What the visitor wants, as the chip shows it. */
let playing = false;
/** The track shown. */
let index = 0;
/** The track the element holds: behind `index` while a skip fades out. */
let cued = -1;
let level = VOLUME;
let token = 0;
/** Tracks in a row that wouldn't load: past all of them, it stops. */
let failures = 0;
/** Set while a new track's src is going in, which can pause the element. */
let swapping = false;
/** Whether the track in the element is actually making sound yet. */
let sounding = false;
const listeners = new Set<() => void>();

const clamp = (v: number) => Math.min(1, Math.max(0, v));

// The volume the element plays at: the visitor's level, with the gain of
// the track it holds.
const target = () =>
  level * 10 ** ((TRACKS[cued < 0 ? index : cued].gain ?? 0) / 20);

const notify = () => listeners.forEach((listener) => listener());

function read(key: string) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}
function write(key: string, value: string) {
  try {
    localStorage.setItem(key, value);
  } catch {
    // Storage blocked (private mode): it just won't be remembered.
  }
}

// The track and volume remembered from last time, read once.
let loaded = false;
function load() {
  if (loaded) return;
  loaded = true;
  const saved = Number(read("music-track"));
  index = Number.isInteger(saved) && TRACKS[saved] ? saved : 0;
  const vol = Number(read("music-level") ?? VOLUME);
  level = vol >= 0 && vol <= 1 ? vol : VOLUME;
}

function element() {
  if (audio) return audio;
  load();
  const a = new Audio();
  // Nothing downloads until it's first asked to play.
  a.preload = "none";
  a.volume = 0;
  audio = a;
  cue();

  // Played from anywhere, the chip lights; once sound actually starts, it
  // fades in, so a slow load doesn't start a track at full volume.
  a.addEventListener("play", () => set(true));
  a.addEventListener("playing", () => {
    failures = 0;
    sounding = true;
    if (playing) void fadeTo(target, FADE);
  });
  a.addEventListener("loadstart", () => {
    swapping = false;
  });
  // Paused by something other than this file (a phone call, the system):
  // the chip follows. Its own pauses come with `playing` already false.
  a.addEventListener("pause", () => {
    if (!playing || a.ended || swapping || a.readyState < 2) return;
    token++;
    stopFade();
    set(false);
  });
  // On to the next, or, if a skip was still fading out, to the one chosen.
  a.addEventListener("ended", () => {
    if (playing) go(cued === index ? index + 1 : index, true);
  });
  a.addEventListener("error", () => {
    if (playing) skipBroken();
  });
  // A hidden tab runs no frames, so a fade under way lands at once there.
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) land();
  });

  // The keyboard's media keys, the lock screen and the notification shade.
  if ("mediaSession" in navigator) {
    const handlers: [MediaSessionAction, () => void][] = [
      ["play", () => (playing ? undefined : toggle())],
      ["pause", () => (playing ? toggle() : undefined)],
      ["nexttrack", next],
      ["previoustrack", previous],
    ];
    for (const [action, handler] of handlers) {
      try {
        navigator.mediaSession.setActionHandler(action, handler);
      } catch {
        // Not every browser knows every action.
      }
    }
    session();
  }
  return a;
}

/** Loads the shown track into the element, silent until it fades in. */
function cue() {
  const a = audio!;
  // A fade still under way belongs to the track going out.
  stopFade();
  sounding = false;
  cued = index;
  swapping = !a.paused;
  a.src = TRACKS[index].src;
  a.volume = 0;
}

function set(next: boolean) {
  if (playing === next) return;
  playing = next;
  notify();
}

// The fade under way: what volume it's heading for (read each frame, so the
// slider moved mid-fade is followed), and who's waiting on it.
let fade: { goal: () => number; done: (landed: boolean) => void; raf: number } | null =
  null;

/** Fades to the goal. True once it lands; false if another fade took over. */
function fadeTo(goal: () => number, ms: number) {
  const a = element();
  stopFade();
  return new Promise<boolean>((done) => {
    const from = a.volume;
    const start = performance.now();
    const f = { goal, done, raf: 0 };
    fade = f;
    if (document.hidden) return land();
    // A frame's time can be earlier than `start` when the frame was already
    // under way as it was asked for, and a volume outside 0-1 throws, which
    // left the music playing silently. Hence the clamps.
    const step = (now: number) => {
      const t = clamp((now - start) / ms);
      a.volume = clamp(from + (goal() - from) * t);
      if (t < 1) f.raf = requestAnimationFrame(step);
      else land();
    };
    f.raf = requestAnimationFrame(step);
  });
}

// Lands the fade under way, if there is one.
function land() {
  if (!fade) return;
  const f = fade;
  fade = null;
  cancelAnimationFrame(f.raf);
  element().volume = clamp(f.goal());
  f.done(true);
}

// Drops the fade under way where it is.
function stopFade() {
  if (!fade) return;
  const f = fade;
  fade = null;
  cancelAnimationFrame(f.raf);
  f.done(false);
}

export function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export const isPlaying = () => playing;
export const getIndex = () => (load(), index);
export const getLevel = () => (load(), level);
export const tracks = TRACKS;

/** How far into the track it is, 0 to 1. */
export function progress() {
  const a = audio;
  if (!a || cued !== index || !a.duration) return 0;
  return clamp(a.currentTime / a.duration);
}

/** Whether the visitor wants it: yes, unless they've turned it off. */
export function wanted() {
  return read("music") !== "off";
}

/** Starts it, fading in. False when the browser won't allow it yet. */
export async function play() {
  const a = element();
  const my = ++token;
  // The track shown, if a skip moved on while it was off, or a fresh try at
  // one that failed to load.
  if (cued !== index || a.error) cue();
  try {
    // Called before any await, so it counts as part of the click or key
    // press that asked for it.
    await a.play();
  } catch (e) {
    // Held back until the visitor touches the page.
    if ((e as DOMException)?.name === "NotAllowedError") {
      if (my === token) set(false);
      return false;
    }
    // Overtaken by another change of mind, or a track that won't load,
    // which the "error" listener moves past.
    return true;
  }
  if (my === token) {
    // Already sounding (it was fading out to pause), so no "playing" event
    // will come to fade it back in.
    set(true);
    void fadeTo(target, FADE);
  }
  return true;
}

/** Fades it out and pauses. */
export function pause() {
  const my = ++token;
  set(false);
  void fadeTo(() => 0, FADE).then((landed) => {
    if (landed && my === token) element().pause();
  });
}

/** On and off: off if it's playing, on if not, and remembered either way. */
export function toggle() {
  write("music", playing ? "off" : "on");
  if (playing) pause();
  else void play();
}

// Moves to a track, round the list either way. Playing, it fades out of the
// one on and into the next; stopped, it just cues it. The shown track moves
// at once, so skips pressed in quick succession add up.
function go(to: number, now = false) {
  const a = element();
  index = (to + TRACKS.length) % TRACKS.length;
  write("music-track", String(index));
  session();
  notify();
  if (!playing) {
    // Mid fade-out to a pause, it's left to finish; play() cues the track.
    if (a.paused) cue();
    return;
  }
  const my = ++token;
  const swap = () => {
    if (my !== token) return;
    cue();
    // It fades in on "playing"; a failure is the "error" listener's.
    a.play().catch(() => {});
  };
  if (now || a.paused) swap();
  else
    void fadeTo(() => 0, SWITCH).then((landed) => {
      if (landed) swap();
    });
}

// A track that won't load is skipped, unless none will. If a skip has
// already moved on from it, the track chosen is the one to go to.
function skipBroken() {
  if (++failures < TRACKS.length) {
    return go(cued === index ? index + 1 : index, true);
  }
  failures = 0;
  token++;
  stopFade();
  set(false);
}

export const next = () => go(index + 1);
export const previous = () => go(index - 1);

/** Plays a track from the list, turning the music on if it's off. */
export function choose(i: number) {
  write("music", "on");
  if (i !== index) go(i);
  if (!playing) void play();
}

/** The visitor's volume, 0 to 1, remembered. */
export function setLevel(value: number) {
  level = clamp(value);
  write("music-level", String(level));
  // A fade under way picks it up on its next frame; a track still loading
  // stays silent, to fade in once it sounds.
  if (!fade && playing && sounding) element().volume = target();
  notify();
}

/** Whether this browser lets a page set the volume (iOS doesn't). */
let settable: boolean | undefined;
export function canSetVolume() {
  if (settable === undefined) {
    const probe = new Audio();
    probe.volume = 0.5;
    settable = probe.volume === 0.5;
  }
  return settable;
}

// The track's name on the lock screen, the notification shade and the
// keyboard's media keys.
function session() {
  if (!("mediaSession" in navigator)) return;
  const t = TRACKS[index];
  navigator.mediaSession.metadata = new MediaMetadata({
    title: t.title,
    artist: t.artist ?? "",
  });
}
