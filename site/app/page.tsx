import type { Metadata } from "next";
import { Bullets, Callout, Command, Demo, Faq, Landing, Lede, Muted, Section, Steps } from "@/components/landing/Landing";
import type { ToolContent } from "@/lib/toolContent";
import wall from "@/lib/wall-data.json";
import { TOOL } from "@/tool.config";
import pageContent from "@/content/profile-wall.json";

// Profile Wall's home, in the house style of holdall.tirthjivani.in and
// pokey.tirthjivani.in (components/landing), and the site's only page: /docs
// redirects here (next.config.ts). The board and its notes come from the repo
// before each build (scripts/prepare.mjs). The one thing to do is write on the
// wall.

const TITLE = "Profile Wall · Leave a note on my GitHub";
const DESCRIPTION =
  "A wall on my GitHub profile. Open an issue with your note in its title, and a GitHub Action paints it onto the board in about a minute.";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    siteName: "Tirth Jivani",
    url: "/",
    title: TITLE,
    description: TOOL.description,
    images: [TOOL.image],
  },
  twitter: { card: "summary_large_image", title: TITLE, description: TOOL.description, images: [TOOL.image] },
};

type Note = { text: string; author: string; issue: number | null; at: string };

const content = pageContent as ToolContent;
const notes = (wall.messages as Note[]).slice().reverse();
const people = new Set(notes.map((n) => n.author)).size;
const plural = (count: number, one: string, many: string) => `${count} ${count === 1 ? one : many}`;

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
// As the board writes them: 16 Sep 2026, in UTC.
const date = (iso: string) => {
  const d = new Date(iso);
  return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
};

// The issue link that fills in a note, the same one the README uses.
const WRITE_URL =
  content.sections.flatMap((s) => s.links ?? []).find((l) => l.label === "Write on the wall")?.href ??
  `${TOOL.repo?.url}/issues/new`;
const WRITE = { label: "Write on the wall", href: WRITE_URL, external: true };
const REPO = TOOL.repo?.public ? TOOL.repo.url : undefined;
// A link inside the words: the kit leaves those plain, so it gets a hairline.
const LINK = { color: "var(--ink)", borderBottom: "1px solid var(--line)" };

const SECTIONS = [
  { id: "overview", label: "Overview" },
  { id: "leave", label: "Leave a note" },
  { id: "how", label: "How it works" },
  { id: "board", label: "On the board" },
  { id: "make", label: "Make your own" },
  { id: "faq", label: "FAQ" },
];

// The wall's own paper and the red of the TJ mark.
const THEME = {
  bg: "#f4f3ef",
  accent: "#d40000",
  accentInk: "#a30000",
  soft: "#e9e7e1",
};

const FAQ = [
  {
    q: "How long until my note shows up?",
    a: "About a minute. The Action paints it, commits the new board, replies on your issue and closes it. GitHub caches profile images, so the profile can take a minute more.",
  },
  {
    q: "What if it doesn’t go up?",
    a: "The Action replies on your issue with the reason, like a note that’s too long or has a link, and closes it. Open a new issue to try again.",
  },
  {
    q: "Does my note ever come off?",
    a: "No. The newest six get a row on the board, and everyone before them is listed under it on the profile.",
  },
  {
    q: "Do I need anything besides a GitHub account?",
    a: "No. The note is the issue's title, so all you need is to be signed in to GitHub.",
  },
];

export default function Page() {
  return (
    <Landing
      name={TOOL.name}
      icon="/tool-icon.svg"
      sections={SECTIONS}
      navFoot="Free · on GitHub"
      status={
        <>
          <b>{notes.length}</b> {notes.length === 1 ? "note" : "notes"} on the wall so far
        </>
      }
      cta={WRITE}
      theme={THEME}
      tagline="Profile Wall. Say hi on my GitHub."
      footerLinks={[
        ...(REPO ? [{ label: "GitHub", href: REPO, external: true }] : []),
        { label: "Tirth Jivani", href: "https://tirthjivani.in", external: true },
      ]}
    >
      <Section id="overview">
        <Lede as="h1">
          Profile Wall is a wall on my GitHub profile. Open an issue with your note in its title, and a GitHub Action paints it onto the board
          in dots, in about a minute.
        </Lede>
        <Demo ratio="1280 / 680" label="The wall as it is on the profile now">
          {/* <img>, not next/image: the board's own CSS runs the dots typing
              in and the long notes scrolling. */}
          {(["light", "dark"] as const).map((theme) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              key={theme}
              src={`/wall-${theme}.svg`}
              // The one that's hidden is never fetched.
              loading="lazy"
              className={theme === "dark" ? "[html.light_&]:hidden!" : "[html:not(.light)_&]:hidden!"}
              alt={notes
                .slice(0, 6)
                .map((n) => `“${n.text}” — @${n.author}`)
                .join(" · ")}
              width={1280}
              height={680}
            />
          ))}
        </Demo>
      </Section>

      <Section id="leave" title="Leave a note">
        <p>
          Open an issue with your note in its title, after <code>wall:</code>. The link below fills it in for you.
        </p>
        <Bullets
          items={[
            <>
              Up to <strong>40 characters</strong>
            </>,
            <>Letters, numbers and basic punctuation, all set in capitals</>,
            <>
              <code>&lt;3</code> becomes ♥
            </>,
            <>No links. It&rsquo;s public and on my profile, so keep it kind</>,
            <>One note every 10 minutes</>,
          ]}
        />
        <Callout link={WRITE}>Say hi. The link opens the issue with everything filled in but your note.</Callout>
      </Section>

      <Section id="how" title="How it works">
        <Steps
          items={[
            <>
              You open an issue titled <strong>&ldquo;wall: your note&rdquo;</strong>
            </>,
            <>
              A <strong>GitHub Action</strong> checks it and paints it onto the board, in dots
            </>,
            <>
              It <strong>commits</strong> the new board to the README, replies, and closes the issue
            </>,
          ]}
        />
        <Muted>About a minute, start to end.</Muted>
      </Section>

      <Section id="board" title="On the board">
        <p>
          {plural(notes.length, "note", "notes")} from {plural(people, "person", "people")} so far. The newest six get a row; everyone before
          them is listed under it on the profile.
        </p>
        <Bullets
          items={notes.slice(0, 6).map((n) => (
            <>
              <strong>{n.text}</strong>{" "}
              <a href={`https://github.com/${n.author}`} target="_blank" rel="noreferrer" style={LINK}>
                @{n.author}
              </a>{" "}
              · {date(n.at)}
            </>
          ))}
        />
      </Section>

      <Section id="make" title="Make your own">
        <p>
          It&rsquo;s <strong>three scripts and one workflow</strong>, no packages. Copy them into your own profile repo, put your name in
          place of mine in <code>scripts/wall.mjs</code>, and draw the first board.
        </p>
        <Command>git clone https://github.com/tirthjivani/tirthjivani</Command>
        <Muted>
          The Action runs on Node 22 and paints any issue whose title starts with &ldquo;wall:&rdquo;.
        </Muted>
      </Section>

      <Section id="faq" title="FAQ">
        <Faq items={FAQ} />
      </Section>
    </Landing>
  );
}
