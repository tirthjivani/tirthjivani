// Renders the parts of the profile that only change when edited by hand: the
// signature header, the impact strip and the link chips, in the portfolio's
// branding (tirthjivani.in): Riteblock for the signature, Atkinson
// Hyperlegible Mono capitals for everything else, its dark and light grounds.
// Usage: node scripts/build-static.mjs
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { THEMES, FONT_FACE, FONT_STACK, esc, n, measure } from "./theme.mjs";

const out = (name, svg) => {
  mkdirSync(new URL("../assets/", import.meta.url), { recursive: true });
  writeFileSync(new URL(`../assets/${name}`, import.meta.url), svg);
};

const RB = JSON.parse(readFileSync(new URL("./riteblock.json", import.meta.url), "utf8"));
const W = 1280;
const PAD = 56;

// The portfolio's diagonal arrow: Pikaicons' arrow-right (MIT), turned up to
// the right. 24-unit grid, a 2-unit stroke.
const ARROW = "M15.17 6a30.2 30.2 0 0 1 5.62 5.406c.14.174.21.384.21.594m-5.83 6a30.2 30.2 0 0 0 5.62-5.406A.95.95 0 0 0 21 12m0 0H3";

// ── Header ─────────────────────────────────────────────────────────────────
// "TIRTH J." as on the About page's footer: Riteblock, ink running edge to
// edge, each letter rising up out of the baseline one after another.
function header(t) {
  const SIG = "TIRTH J.";
  const g = RB.glyphs;
  const inkStart = g.T.ink[0];
  let pen = 0;
  const placed = [...SIG].map((ch) => {
    const at = pen;
    pen += g[ch].adv;
    return { ch, at };
  });
  const inkEnd = placed[placed.length - 1].at + g["."].ink[2];
  const s = (W - PAD * 2) / (inkEnd - inkStart);
  const cap = RB.cap * s;
  const LINE = 22;
  const top = PAD + LINE + 96;
  const base = top + cap;
  const H = Math.ceil(base + PAD);

  let k = 0;
  const letters = placed
    .filter(({ ch }) => ch !== " ")
    .map(({ ch, at }) => {
      const x = PAD + (at - inkStart) * s;
      return `<g class="r" style="animation-delay:${n(0.15 + k++ * 0.12)}s"><path transform="translate(${n(x)} ${n(base)}) scale(${n(s)} ${n(-s)})" d="${g[ch].d}"/></g>`;
    })
    .join("");

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-labelledby="t">
<title id="t">Tirth J. — Sr. Product Designer, Engineer &amp; Photographer, Bangalore</title>
<style>${FONT_FACE}
text{font-family:${FONT_STACK};font-size:${LINE}px;letter-spacing:.4px}
.r{animation:rise .9s cubic-bezier(.16,1,.3,1) both}
@keyframes rise{from{transform:translateY(${n(cap + 8)}px)}}
@media (prefers-reduced-motion:reduce){.r{animation:none}}
</style>
<clipPath id="c"><rect x="0" y="${n(top - 4)}" width="${W}" height="${n(cap + 8)}"/></clipPath>
<rect width="${W}" height="${H}" fill="${t.card}"/>
<text x="${PAD}" y="${PAD + LINE * 0.8}" fill="${t.muted}">SR. PRODUCT DESIGNER, ENGINEER &amp; PHOTOGRAPHER</text>
<text x="${W - PAD}" y="${PAD + LINE * 0.8}" fill="${t.muted}" text-anchor="end">BANGALORE, INDIA</text>
<g clip-path="url(#c)" fill="${t.text}">${letters}</g>
</svg>`;
}

// ── Chips ──────────────────────────────────────────────────────────────────
// The portfolio's chip: mono capitals on its fill, 3px corners. Drawn at 2×
// (52px tall, 26px type) and shown at half that.
const CHIP = { H: 52, size: 26, padX: 14, radius: 6, arrow: 32, gap: 8 };

function chipWidth(label, arrow) {
  return Math.ceil(CHIP.padX * 2 + measure(label, CHIP.size, 0.44) + (arrow ? CHIP.gap + CHIP.arrow - 6 : 0));
}

function chip(label, t, x, y, { arrow = false, lit = false } = {}) {
  const w = chipWidth(label, arrow);
  const fill = lit ? t.text : t.chip;
  const ink = lit ? t.card : t.text;
  const ty = y + CHIP.H / 2 + CHIP.size * 0.36;
  let body = `<rect x="${x}" y="${y}" width="${w}" height="${CHIP.H}" rx="${CHIP.radius}" fill="${fill}"/>`;
  body += `<text x="${x + CHIP.padX}" y="${n(ty)}" fill="${ink}">${esc(label)}</text>`;
  if (arrow) {
    const ax = x + w - CHIP.padX + 6 - CHIP.arrow;
    const ay = y + (CHIP.H - CHIP.arrow) / 2;
    body += `<path transform="translate(${n(ax)} ${n(ay)}) scale(${CHIP.arrow / 24}) rotate(-45 12 12)" d="${ARROW}" fill="none" stroke="${ink}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`;
  }
  return { body, w };
}

// ── Impact strip ───────────────────────────────────────────────────────────
const STATS = ["$4M TO $60M ARR", "70% LESS UX COMPLEXITY", "10+ PRODUCTS LAUNCHED", "GOOGLE I/O"];

function stats(t) {
  const H = CHIP.H;
  const widths = STATS.map((s) => chipWidth(s, false));
  const gap = Math.floor((W - widths.reduce((a, b) => a + b, 0)) / (STATS.length - 1));
  let x = 0;
  const body = STATS.map((s, i) => {
    const c = chip(s, t, x, 0);
    x += widths[i] + gap;
    return c.body;
  }).join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-labelledby="t">
<title id="t">$4M → $60M ARR at Outbox Labs · 70% less UX complexity at ReachInbox · 10+ products launched · Presented at Google I/O</title>
<style>${FONT_FACE}text{font-family:${FONT_STACK};font-size:${CHIP.size}px;letter-spacing:.44px}</style>
${body}
</svg>`;
}

// ── Buttons ────────────────────────────────────────────────────────────────
export const BUTTONS = {
  wall: "WRITE ON THE WALL",
  site: "TIRTHJIVANI.IN",
  linkedin: "LINKEDIN",
  instagram: "INSTAGRAM",
  email: "EMAIL",
};

function button(label, t, { lit = false, arrow = true } = {}) {
  const { body, w } = chip(label, t, 0, 0, { arrow, lit });
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${CHIP.H}" width="${w}" height="${CHIP.H}" role="img" aria-label="${esc(label)}">
<style>${FONT_FACE}text{font-family:${FONT_STACK};font-size:${CHIP.size}px;letter-spacing:.44px}</style>
${body}
</svg>`;
}

for (const [name, t] of Object.entries(THEMES)) {
  out(`header-${name}.svg`, header(t));
  out(`stats-${name}.svg`, stats(t));
  for (const [id, label] of Object.entries(BUTTONS)) {
    out(`btn-${id}-${name}.svg`, button(label, t, { lit: id === "wall", arrow: id !== "email" }));
  }
}
console.log("built header, stats and buttons");
