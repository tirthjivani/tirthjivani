import type { Metadata } from "next";
import { ClickSound } from "@/components/shell/ClickSound";
import { Section } from "@/components/shell/panel";
import { ToolInfo } from "@/components/shell/ToolInfo";
import { ToolShell } from "@/components/shell/ToolShell";
import type { ToolContent } from "@/lib/toolContent";
import wall from "@/lib/wall-data.json";
import { TOOL } from "@/tool.config";
import pageContent from "@/content/profile-wall.json";
import styles from "./page.module.css";

// The wall as it is on the profile, and under the title: how to leave a note,
// what's on the board, how it gets there, and how to make one of your own.
// Its words are in content/profile-wall.json; the board and its notes come
// from the repo before each build (scripts/prepare.mjs). Nothing here changes
// the wall, so there's no controls panel, and nothing runs in the browser:
// the board's own CSS types the dots in and scrolls the long notes.
//
// These are the site's docs now, at /docs; the home is the landing page
// (app/page.tsx). The click sound was in the root layout; here it's this
// page's alone, so the home stays silent.

const TITLE = `${TOOL.name} - Tirth Jivani`;

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: TOOL.description,
  alternates: { canonical: "/docs" },
  openGraph: {
    type: "website",
    siteName: "Tirth Jivani",
    title: TITLE,
    description: TOOL.description,
    url: "/docs",
    images: [TOOL.image],
  },
  twitter: { card: "summary_large_image", title: TITLE, description: TOOL.description, images: [TOOL.image] },
};

type Note = { text: string; author: string; issue: number | null; at: string };

const content = pageContent as ToolContent;

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
// As the board writes them: 16 Sep 2026, in UTC.
const date = (iso: string) => {
  const d = new Date(iso);
  return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
};
const plural = (count: number, one: string, many: string) => `${count} ${count === 1 ? one : many}`;

const notes = (wall.messages as Note[]).slice().reverse();
const people = new Set(notes.map((n) => n.author)).size;
const alt = notes
  .slice(0, 6)
  .map((n) => `“${n.text}” — @${n.author}`)
  .join(" · ");

const text = "m-0 text-[15px] leading-[1.45] text-white/60";
const mono = "font-mono text-[13px] uppercase leading-[1.4]";

/** What's on the board now: drawn from the notes, so it sits between the
 *  content file's first section and the rest. */
function OnTheBoard() {
  return (
    <Section title="On the board">
      <p className={text}>
        {plural(notes.length, "note", "notes")} from {plural(people, "person", "people")}. The newest six get a row;
        everyone before them is listed under it on the profile.
      </p>
      <ul className="m-0 flex list-none flex-col gap-[12px] p-0">
        {notes.slice(0, 6).map((n) => (
          <li key={`${n.at}-${n.author}`}>
            <p className={`m-0 ${mono} text-white/80`}>{n.text}</p>
            <p className={`m-0 mt-[4px] ${mono} text-white/40`}>
              <a
                href={`https://github.com/${n.author}`}
                target="_blank"
                rel="noopener noreferrer"
                className="transition-colors duration-150 hover:text-white/60"
              >
                @{n.author}
              </a>{" "}
              · {date(n.at)}
            </p>
          </li>
        ))}
      </ul>
    </Section>
  );
}

export default function Page() {
  // The issue link that fills in a note, the same one the README uses.
  const write =
    content.sections.flatMap((s) => s.links ?? []).find((l) => l.label === "Write on the wall")?.href ??
    `${TOOL.repo?.url}/issues/new`;
  const [first, ...rest] = content.sections;

  return (
    <>
      <ClickSound />
      <ToolShell
        tool={TOOL}
        more={{ label: "Home", href: "/" }}
        stage={
          <div className="flex h-full items-center justify-center px-[16px] py-[24px] md:p-[56px]">
            <a
              href={write}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Write on the wall"
              className="block w-full max-w-[1280px]"
            >
              {/* <img>, not next/image: the board's own CSS runs the dots
                  typing in and the long notes scrolling. */}
              {(["dark", "light"] as const).map((theme) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  key={theme}
                  src={`/wall-${theme}.svg`}
                  alt={alt}
                  width={1280}
                  height={680}
                  className={`${styles[theme]} block h-auto max-h-[calc(72svh-48px)] w-full object-contain md:max-h-[calc(100svh-112px)]`}
                />
              ))}
            </a>
          </div>
        }
        info={
          <>
            {first && <ToolInfo tool={{ ...TOOL, repo: undefined }} content={{ sections: [first] }} />}
            <OnTheBoard />
            <ToolInfo tool={TOOL} content={{ ...content, sections: rest }} />
    </>
      }
    />
    </>
  );
}
