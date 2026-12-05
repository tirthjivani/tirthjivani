import type { ReactNode } from "react";
import type { ToolRow } from "@/lib/toolContent";
import { Navbar } from "./Navbar";
import { PageChip } from "./panel";

// Every tool's page, as on tirthjivani.in/tools: its number, name and line
// about it big in the top-left corner; under them, what it does, how to take
// it and where it came from (ToolInfo). The tool fills the middle, and a
// right-hand panel holds its settings, if it has any. On a phone it all
// stacks: the name, the tool, its settings, then the rest.
//
// From md up the page is the screen's height, and the left column and the
// panel scroll on their own.
export function ToolShell({
  tool,
  stage,
  controls,
  info,
  more,
}: {
  tool: ToolRow;
  stage: ReactNode;
  /** Only the tool's settings. Without any, there's no right-hand panel. */
  controls?: ReactNode;
  /** Everything else: what it does, install, inspiration, ideas. */
  info?: ReactNode;
  /** A page of this site's own to point to, under the line about it. */
  more?: { label: string; href: string };
}) {
  return (
    <>
      <Navbar />
      <div
        className={`grid grid-cols-1 md:h-svh md:grid-rows-[auto_minmax(0,1fr)] ${
          controls ? "md:grid-cols-[320px_minmax(0,1fr)_300px]" : "md:grid-cols-[320px_minmax(0,1fr)]"
        }`}
      >
        <div className="relative z-10 px-[16px] pt-[64px] md:col-start-1 md:row-start-1 md:pt-[56px]">
          <p className="m-0 inline-block font-mono text-[13px] uppercase leading-none tabular-nums text-white/40">
            {tool.number}
          </p>
          <div className="mt-[12px]">
            <h1 className="m-0 inline-block text-[56px] font-normal leading-[0.95] tracking-[-0.045em] text-[color:var(--fg)] md:text-[64px]">
              {tool.name}
            </h1>
          </div>
          <div className="mt-[16px] max-w-[300px]">
            <p className="m-0 text-[15px] leading-[1.45] text-white/60">{tool.description}</p>
          </div>
          {more && (
            <div className="mt-[16px] flex">
              <PageChip href={more.href}>{more.label}</PageChip>
            </div>
          )}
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
    </>
  );
}
