"use client";

import { useEffect } from "react";
import { isPlaying, play, subscribe, wanted } from "@/lib/music";

// Starts the background music (lib/music.ts) when the site opens, unless the
// visitor turned it off last time. Browsers block sound until the page has
// been clicked or typed on, so when that's why it can't start, it starts on
// the first such press instead. It plays on in a background tab, whose title
// then says so.

// The presses a browser counts as the visitor's say-so.
const PRESSES = ["pointerdown", "pointerup", "touchend", "keydown"] as const;
// The tab's title while it's playing out of sight.
const AWAY = "▶ I am playing it!";

export function Music() {
  useEffect(() => {
    let live = true;
    const start = (e: Event) => {
      // A press on the music button decides for itself.
      if (e.target instanceof Element && e.target.closest("[data-music]")) {
        return;
      }
      void play().then((started) => {
        if (started) unlisten();
      });
    };
    const unlisten = () =>
      PRESSES.forEach((type) => window.removeEventListener(type, start, true));
    if (wanted()) {
      void play().then((started) => {
        if (started || !live || !wanted()) return;
        PRESSES.forEach((type) => window.addEventListener(type, start, true));
      });
    }

    // The page's own title, kept while AWAY stands in for it.
    let title: string | null = null;
    const retitle = () => {
      const away = document.hidden && isPlaying();
      if (away && title === null) {
        title = document.title;
        document.title = AWAY;
      } else if (!away && title !== null) {
        // Unless the page has set one of its own since.
        if (document.title === AWAY) document.title = title;
        title = null;
      }
    };
    document.addEventListener("visibilitychange", retitle);
    // Paused or played from the browser's media controls while away, too.
    const unsubscribe = subscribe(retitle);
    return () => {
      live = false;
      unlisten();
      document.removeEventListener("visibilitychange", retitle);
      unsubscribe();
      if (title !== null && document.title === AWAY) document.title = title;
    };
  }, []);

  return null;
}
