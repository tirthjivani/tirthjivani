// Gets the page what it shows, before every dev and build. None of it is
// committed: the wall changes with every note, and the fonts aren't ours to
// put in a public repo.
//   public/wall-dark.svg   the board as it is now, dark theme
//   public/wall-light.svg  and light theme (html.light)
//   lib/wall-data.json     the notes behind it, for the panel
//   app/fonts/*            the portfolio's Circular and Riteblock
// The wall comes from the repo this site sits in (../assets, ../wall), or
// from GitHub when the build can't see past site/.
import { copyFile, mkdir, readdir, readFile, writeFile, access } from "node:fs/promises";

const here = (p) => new URL(`../${p}`, import.meta.url);
const repo = (p) => new URL(`../../${p}`, import.meta.url);
const RAW = "https://raw.githubusercontent.com/tirthjivani/tirthjivani/master";
const PORTFOLIO = "https://tirthjivani.in";

const exists = (url) => access(url).then(() => true, () => false);

async function get(url, as = "text") {
  const res = await fetch(url, { signal: AbortSignal.timeout(20_000) });
  if (!res.ok) throw new Error(`${url}: ${res.status}`);
  return as === "bytes" ? Buffer.from(await res.arrayBuffer()) : res.text();
}

// ── The wall ───────────────────────────────────────────────────────────────
await mkdir(here("public/"), { recursive: true });
const THEMES = ["dark", "light"];
let data;
if (await exists(repo("wall/wall.json"))) {
  data = JSON.parse(await readFile(repo("wall/wall.json"), "utf8"));
  // wall.mjs keeps one board a theme, named for its note count; take the
  // highest anyway.
  const files = await readdir(repo("assets/"));
  for (const theme of THEMES) {
    const boards = files.filter((f) => new RegExp(`^wall-\\d+-${theme}\\.svg$`).test(f)).sort();
    if (!boards.length) throw new Error(`no wall-*-${theme}.svg in assets/`);
    await copyFile(repo(`assets/${boards.at(-1)}`), here(`public/wall-${theme}.svg`));
    console.log(`wall: ${boards.at(-1)} from the repo`);
  }
} else {
  data = JSON.parse(await get(`${RAW}/wall/wall.json`));
  const count = String(data.messages.length).padStart(4, "0");
  for (const theme of THEMES) {
    const file = `wall-${count}-${theme}.svg`;
    await writeFile(here(`public/wall-${theme}.svg`), await get(`${RAW}/assets/${file}`, "bytes"));
    console.log(`wall: ${file} from GitHub`);
  }
}
await writeFile(here("lib/wall-data.json"), JSON.stringify(data, null, 2) + "\n");

// ── Fonts ──────────────────────────────────────────────────────────────────
// Taken from the portfolio's own stylesheet, so they match it exactly.
const FONTS = [
  { file: "CircularStd-Book.otf", family: "circularStd", weight: "400" },
  { file: "CircularStd-Medium.otf", family: "circularStd", weight: "500" },
  { file: "Riteblock-Regular.woff2", family: "riteblock", weight: "400" },
];
await mkdir(here("app/fonts/"), { recursive: true });
const missing = [];
for (const f of FONTS) if (!(await exists(here(`app/fonts/${f.file}`)))) missing.push(f);
if (missing.length) {
  const home = await get(PORTFOLIO);
  const sheets = [...new Set(home.match(/\/_next\/static\/[^"']+\.css/g) ?? [])];
  const faces = [];
  for (const s of sheets) {
    const css = await get(PORTFOLIO + s);
    for (const [, body] of css.matchAll(/@font-face\{([^}]*)\}/g)) faces.push({ body, sheet: new URL(s, PORTFOLIO) });
  }
  for (const f of missing) {
    const face = faces.find(
      ({ body }) => body.includes(`font-family:${f.family};`) && new RegExp(`font-weight:${f.weight}(;|$)`).test(body),
    );
    const src = face?.body.match(/url\(([^)]+)\)/)?.[1];
    if (!src) throw new Error(`couldn't find ${f.family} ${f.weight} on ${PORTFOLIO}`);
    await writeFile(here(`app/fonts/${f.file}`), await get(new URL(src, face.sheet), "bytes"));
    console.log(`font: ${f.file} from ${PORTFOLIO}`);
  }
}
