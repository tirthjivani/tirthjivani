import type { ReactNode } from "react";
import { ToolShell } from "@/components/shell/ToolShell";
import { Code, Ideas, LinkChip, Section } from "@/components/shell/panel";
import wall from "@/lib/wall-data.json";
import { TOOL } from "@/tool.config";

// The wall as it is on the profile, and under the title: how to leave a note,
// what's on the board, how it gets there, and how to make one of your own.
// Nothing here changes the wall, so there's no controls panel.

type Note = { text: string; author: string; issue: number | null; at: string };

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
// As the board writes them: 16 Sep 2026, in UTC.
const date = (iso: string) => {
  const d = new Date(iso);
  return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
};
const plural = (count: number, one: string, many: string) => `${count} ${count === 1 ? one : many}`;

const notes = (wall.messages as Note[]).slice().reverse();
const people = new Set(notes.map((n) => n.author)).size;

const text = "m-0 text-[15px] leading-[1.45] text-white/60";
const mono = "font-mono text-[13px] uppercase leading-[1.4]";

/** A short list, each line led by a dimmed mono mark. */
function List({ items, numbered }: { items: ReactNode[]; numbered?: boolean }) {
  return (
    <ul className="m-0 flex list-none flex-col gap-[8px] p-0">
      {items.map((item, i) => (
        <li key={i} className={`grid grid-cols-[24px_minmax(0,1fr)] ${text}`}>
          <span className={`${mono} pt-[2px] text-white/40`}>{numbered ? String(i + 1).padStart(2, "0") : "—"}</span>
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

const SCRIPTS = "{wall,theme,dotfont}.mjs";
const FILES = "{blocklist.txt,geist-pixel.woff2,geist-pixel-metrics.json}";

export default function Page() {
  return (
    <ToolShell
      number={TOOL.number}
      title={TOOL.name}
      description={TOOL.description}
      stage={
        <div className="flex h-full items-center justify-center px-[16px] py-[24px] md:p-[56px]">
          <a
            href={TOOL.write}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Write on the wall"
            className="block w-full max-w-[1280px]"
          >
            {/* An <img>, not next/image: the board's own CSS runs the dots
                typing in and the long notes scrolling. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/wall.svg"
              alt={notes.slice(0, 6).map((n) => `“${n.text}” — @${n.author}`).join(" · ")}
              width={1280}
              height={680}
              className="block h-auto max-h-[calc(72svh-48px)] w-full object-contain md:max-h-[calc(100svh-112px)]"
            />
          </a>
        </div>
      }
      info={
        <>
          <Section title="Leave a note">
            <p className={text}>
              Open an issue with your note in its title, after <code className="font-mono text-white/80">wall:</code>.
              The link fills it in for you.
            </p>
            <div className="flex flex-wrap gap-[6px]">
              <LinkChip href={TOOL.write}>Write on the wall</LinkChip>
            </div>
            <List
              items={[
                "Up to 40 characters.",
                "Letters, numbers and basic punctuation. It's all set in capitals.",
                <>
                  <code className="font-mono text-white/80">&lt;3</code> becomes ♥.
                </>,
                "No links. It's public and on my profile, so keep it kind.",
                "One note every 10 minutes.",
              ]}
            />
          </Section>

          <Section title="On the board">
            <p className={text}>
              {plural(notes.length, "note", "notes")} from {plural(people, "person", "people")}. The newest six get a
              row; everyone before them is listed under it on the profile.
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

          <Section title="How it works">
            <List
              numbered
              items={[
                <>
                  You open an issue titled <code className="font-mono text-white/80">wall: your note</code>.
                </>,
                "A GitHub Action checks it and paints it onto the board, in dots.",
                "It commits the new board to the README, replies, and closes the issue. About a minute, start to end.",
              ]}
            />
          </Section>

          <Section title="Make your own">
            <p className={text}>
              It&apos;s three scripts and one workflow, no packages. Copy them into your own profile repo, then in{" "}
              <code className="font-mono text-white/80">scripts/wall.mjs</code> put your name in place of mine in{" "}
              <code className="font-mono text-white/80">OWNER</code>,{" "}
              <code className="font-mono text-white/80">REPO</code> and{" "}
              <code className="font-mono text-white/80">WRITE_URL</code>. The images load from the{" "}
              <code className="font-mono text-white/80">master</code> branch, so if yours is{" "}
              <code className="font-mono text-white/80">main</code>, change{" "}
              <code className="font-mono text-white/80">RAW</code> too.
            </p>
            <Code
              label="Copy"
              code={`git clone ${TOOL.repo.url}
cd <you>   # your profile repo
mkdir -p scripts wall assets .github/workflows
cp ../tirthjivani/scripts/${SCRIPTS} scripts/
cp ../tirthjivani/scripts/${FILES} scripts/
cp ../tirthjivani/.github/workflows/wall.yml .github/workflows/
echo '{ "messages": [] }' > wall/wall.json`}
            />
            <Code
              label="README.md"
              code={`<!-- wall:start -->
<!-- wall:end -->

<!-- wall-history:start -->
<!-- wall-history:end -->`}
            />
            <Code label="Draw it" code="node scripts/wall.mjs render" />
            <p className={text}>
              Then commit and push. The Action runs on Node 22 and paints any issue whose title starts with{" "}
              <code className="font-mono text-white/80">wall:</code>.
            </p>
          </Section>

          {TOOL.inspiration.length > 0 && (

            <Section title="Inspiration">

              <div className="flex flex-wrap gap-[6px]">

                {TOOL.inspiration.map((l) => (

                  <LinkChip key={l.href} href={l.href}>

                    {l.label}

                  </LinkChip>

                ))}

              </div>

            </Section>

          )}

          <Ideas ideas={TOOL.ideas} />
        </>
      }
    />
  );
}
