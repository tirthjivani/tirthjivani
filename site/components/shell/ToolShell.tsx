import type { ReactNode } from "react";
import { MusicDock } from "./MusicToggle";

// Every tool's frame, from the portfolio. The logo in the top-left corner
// leads back to tirthjivani.in, with the tool's name big beneath it and a
// line about it; under those, how to take it and where it came from. The
// tool fills the middle, and the right-hand panel holds only its controls.
// The music sits in the bottom-left. On a phone it all stacks: the name, the
// tool, its controls, then the rest.
export function ToolShell({
  number,
  title,
  description,
  stage,
  controls,
  info,
}: {
  number: string;
  title: string;
  description: string;
  stage: ReactNode;
  /** Only the tool's settings. Without any, there's no right-hand panel. */
  controls?: ReactNode;
  /** Everything else: install, inspiration, ideas. */
  info?: ReactNode;
}) {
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
      <div
        className={`grid grid-cols-1 md:h-svh md:grid-rows-[auto_minmax(0,1fr)] ${
          controls ? "md:grid-cols-[320px_minmax(0,1fr)_300px]" : "md:grid-cols-[320px_minmax(0,1fr)]"
        }`}
      >
        <div className="relative z-10 px-[16px] pt-[56px] md:col-start-1 md:row-start-1">
          <p className="m-0 font-mono text-[13px] uppercase leading-none text-white/40">{number}</p>
          <h1 className="m-0 mt-[12px] text-[56px] font-normal leading-[0.95] tracking-[-0.045em] md:text-[64px]">
            {title}
          </h1>
          <p className="m-0 mt-[16px] max-w-[300px] text-[15px] leading-[1.45] text-white/60">{description}</p>
        </div>
        <main className="relative h-[72svh] md:col-start-2 md:row-span-2 md:row-start-1 md:h-auto">{stage}</main>
        {controls && (
          <aside className="relative z-10 px-[16px] pb-[24px] pt-[24px] md:col-start-3 md:row-span-2 md:row-start-1 md:overflow-y-auto md:pt-[56px] [&>section:first-child]:mt-0">
            {controls}
          </aside>
        )}
        {info && (
          <div className="relative z-10 px-[16px] pb-[72px] md:col-start-1 md:row-start-2 md:min-h-0 md:overflow-y-auto">
            {info}
          </div>
        )}
      </div>
      <MusicDock />
    </>
  );
}
