import type { ReactNode } from "react";
import { MusicDock } from "./MusicToggle";

// Every tool's frame, from the portfolio: the logo in the top-left corner
// back to tirthjivani.in, the music in the bottom-left, and the tool itself
// filling the screen, with a panel down the right for changing it, taking it
// and where it leads. On a phone the panel follows the tool.
export function ToolShell({ stage, panel }: { stage: ReactNode; panel: ReactNode }) {
  return (
    <>
      <header className="fixed left-[16px] top-[16px] z-50" style={{ mixBlendMode: "difference" }}>
        <a
          href="https://tirthjivani.in"
          aria-label="Tirth Jivani"
          className="inline-block text-[18px] font-medium leading-none tracking-[-0.54px] text-white"
          style={{ fontFamily: "var(--font-riteblock)" }}
        >
          TJ
        </a>
      </header>
      <div className="md:grid md:min-h-svh md:grid-cols-[minmax(0,1fr)_380px]">
        <main className="relative h-[82svh] md:sticky md:top-0 md:h-svh">{stage}</main>
        <aside className="border-t border-[color:var(--line)] px-[16px] pb-[72px] pt-[24px] md:h-svh md:overflow-y-auto md:border-l md:border-t-0 md:pt-[16px]">
          {panel}
        </aside>
      </div>
      <MusicDock />
    </>
  );
}
