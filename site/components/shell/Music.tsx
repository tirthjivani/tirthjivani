"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { isPlaying, pause, play, subscribe, wanted } from "@/lib/music";

// Starts the background music (lib/music.ts) when the site opens, unless the
// visitor turned it off last time. Browsers block sound until the page has
// been clicked or typed on, so when that's why it can't start, it starts on
// the first such press instead. It plays on in a background tab, whose title
// then says so. The portfolio's, with one addition: the pages in QUIET.

// The presses a browser counts as the visitor's say-so.
const PRESSES = ["pointerdown", "pointerup", "touchend", "keydown"] as const;
// The tab's title while it's playing out of sight.
const AWAY = "▶ I am playing it!";

// Pages that stay silent: the home (the landing page) has no music chip to
// turn it off with. Arriving there with the music on pauses it, without
// remembering that as the visitor turning it off, so it comes back on the way
// out.
const QUIET = ["/"];

export function Music() {
  const pathname = usePathname();
  useEffect(() => {
    if (pathname && QUIET.includes(pathname)) {
      if (isPlaying()) pause();
      return;
    }
    let live = true;
    const start = (e: Event) => {
      // A press in the player decides for itself: its play button, or a
      // track picked from its list, starts it; a skip just moves on.
      if (
        e.target instanceof Element &&
        e.target.closest("#music-player, [data-music]")
      ) {
        return;
      }
      // Turned off in the meantime.
      if (!wanted()) return unlisten();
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
    // And once it's playing, however it was started (the player's own
    // button, say), the first press has nothing left to do.
    const unsubscribe = subscribe(() => {
      retitle();
      if (isPlaying()) unlisten();
    });
    return () => {
      live = false;
      unlisten();
      document.removeEventListener("visibilitychange", retitle);
      unsubscribe();
      if (title !== null && document.title === AWAY) document.title = title;
    };
  }, [pathname]);

  return null;
}
