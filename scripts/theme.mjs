// Shared palette + helpers. Colours follow the portfolio's tokens
// (--bg / --fg / --tile-bg / --cs-tile in app/globals.css).
import { readFileSync } from "node:fs";

export const THEMES = {
  // The portfolio's dark theme: --bg, --fg, --chip, --cs-tile, and --fg at
  // 40% (text-white/40) for the quiet labels.
  dark: {
    card: "#101114",
    chip: "#27282b",
    stroke: "#27282b",
    lit: "#ffffff",
    unlit: "#1d1e21",
    ghost: "#ffffff",
    ghostOpacity: 0.07,
    muted: "#707173",
    text: "#ffffff",
  },
  // And its light one.
  light: {
    card: "#f7f7f7",
    chip: "#d6d6d5",
    stroke: "#e0ded8",
    lit: "#000000",
    unlit: "#ececea",
    ghost: "#000000",
    ghostOpacity: 0.06,
    muted: "#949494",
    text: "#000000",
  },
};

const fontData = readFileSync(new URL("./atkinson-mono.woff2", import.meta.url)).toString("base64");

// SVGs rendered through <img> can't reach external fonts, so the portfolio's
// label face, Atkinson Hyperlegible Mono (subset), is inlined into every file
// that sets type.
export const FONT_FACE = `@font-face{font-family:"Atkinson Mono";src:url(data:font/woff2;base64,${fontData}) format("woff2")}`;
export const FONT_STACK = `"Atkinson Mono",ui-monospace,SFMono-Regular,Menlo,monospace`;

const metrics = JSON.parse(readFileSync(new URL("./atkinson-mono-metrics.json", import.meta.url), "utf8"));

/** Width of `text` set in Atkinson Hyperlegible Mono at `size` px. */
export const measure = (text, size, tracking = 0) =>
  [...text].reduce((w, ch) => w + ((metrics.advance[ch] ?? 632) / metrics.unitsPerEm) * size + tracking, 0);

export const esc = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

export const n = (v) => +v.toFixed(2);

/** A ring of circles as one path — cheap for large static dot fields. */
export const dotsPath = (points, r) =>
  points.map(([x, y]) => `M${n(x - r)} ${n(y)}a${r} ${r} 0 1 0 ${n(2 * r)} 0a${r} ${r} 0 1 0 ${n(-2 * r)} 0`).join("");
