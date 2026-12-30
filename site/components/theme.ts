// The theme, light or dark: the class `light` on <html>, which the page's
// colours follow (app/globals.css). Light is how a page is served, since
// 2026-12-27. What's picked is kept in localStorage under "appearance", as on
// tirthjivani.in, and a script in app/layout.tsx puts it back before the first
// paint.
//
// Not under "theme": the tools' first pages wrote that on every visit, picked
// or not, so a "dark" there says nothing.

const KEY = "appearance";

export const isDark = () => !document.documentElement.classList.contains("light");

/** For useSyncExternalStore: told whenever the theme changes. */
export function subscribeTheme(change: () => void) {
  const seen = new MutationObserver(change);
  seen.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
  return () => seen.disconnect();
}

function put(dark: boolean) {
  document.documentElement.classList.toggle("light", !dark);
  // The phone's own bar, on a page that colours it.
  const bar = document.querySelector('meta[name="theme-color"]');
  bar?.setAttribute("content", getComputedStyle(document.documentElement).backgroundColor);
}

function turnOver() {
  const dark = !isDark();
  put(dark);
  try {
    if (dark) localStorage.setItem(KEY, "dark");
    else localStorage.removeItem(KEY);
  } catch {
    // Storage may be blocked: it's kept for as long as the page is open.
  }
}

// Back to a page the browser kept: its script in the head doesn't run again,
// and the theme may have been turned over on the page after it.
if (typeof window !== "undefined") {
  window.addEventListener("pageshow", (e) => {
    if (!e.persisted) return;
    try {
      put(localStorage.getItem(KEY) === "dark");
    } catch {
      // It stays as it was.
    }
  });
}

// The reveal: a circle from what was pressed out past the farthest corner,
// over a second, easing out. Its soft edge is in globals.css (theme-flip).
const REVEAL = { duration: 1000, easing: "cubic-bezier(0.22, 1, 0.36, 1)" };
const EDGE = 28; // px: the soft edge, so it clears the corners too
let revealing = false;

/** Turns the page over, light to dark or back, spreading out from `from`. */
export function flipTheme(from: Element) {
  if (revealing) return;
  // No View Transitions, or reduced motion: at once.
  if (!("startViewTransition" in document) || matchMedia("(prefers-reduced-motion: reduce)").matches) {
    turnOver();
    return;
  }
  const box = from.getBoundingClientRect();
  const x = box.left + box.width / 2;
  const y = box.top + box.height / 2;
  const r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)) + EDGE;

  // The browser shows the page as it's become over the page as it was, through
  // a circle growing from what was pressed: the mask's box widens while its
  // corner moves back by half as much, so its middle stays put.
  revealing = true;
  const root = document.documentElement;
  root.classList.add("theme-flip");
  const transition = document.startViewTransition(turnOver);
  transition.ready
    .then(() => {
      root.animate(
        { maskSize: ["0px 0px", `${2 * r}px ${2 * r}px`], maskPosition: [`${x}px ${y}px`, `${x - r}px ${y - r}px`] },
        { ...REVEAL, fill: "forwards", pseudoElement: "::view-transition-new(root)" },
      );
    })
    .catch(() => {});
  void transition.finished.finally(() => {
    revealing = false;
    root.classList.remove("theme-flip");
  });
}
