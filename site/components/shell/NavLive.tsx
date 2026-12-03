"use client";

import { useSyncExternalStore } from "react";

// The time in Bangalore, as a chip like the tabs, with nothing to press.
// tirthjivani.in also counts who's online beside it, from its own
// /api/presence; that count is the portfolio's, so it stays there. Desktop
// only, as there.

const chip =
  "inline-flex items-baseline gap-[6px] whitespace-nowrap rounded-[3px] bg-[color:var(--nav-chip)] px-[7px] py-[5px] font-mono text-[13px] uppercase leading-none text-white/40";

const TIME = new Intl.DateTimeFormat("en-US", {
  timeZone: "Asia/Kolkata",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hour12: true,
});

// Ticks on the second, so the clock never runs behind the wall.
function subscribeClock(tick: () => void) {
  let timer = 0;
  const next = () => {
    timer = window.setTimeout(() => {
      tick();
      next();
    }, 1000 - (Date.now() % 1000));
  };
  next();
  return () => window.clearTimeout(timer);
}
const getSecond = () => Math.floor(Date.now() / 1000);
const getServerSecond = () => null;

export function NavLive() {
  const second = useSyncExternalStore(subscribeClock, getSecond, getServerSecond);

  return (
    <span className={`${chip} max-md:hidden`} title="Tirth's time in Bangalore">
      <span className={second === null ? "invisible" : undefined}>
        {TIME.format(second === null ? 0 : second * 1000)} IST
      </span>
    </span>
  );
}
