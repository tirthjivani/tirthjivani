import type { ToolRow } from "@/lib/toolContent";

// What this tool is: its row on tirthjivani.in/tools (data/tools.json there),
// for the page's corner and its title. The rest of the page's words are in
// content/profile-wall.json.

export const TOOL: ToolRow & { url: string; image: string } = {
  number: "T-004",
  name: "Profile Wall",
  description: "A wall on my GitHub profile. Leave a note as an issue and an Action paints it on.",
  /** The profile README repo. It's public, so the page links to it. */
  repo: { url: "https://github.com/tirthjivani/tirthjivani", public: true },
  /** Where this site lives, for its canonical URL and share card. */
  url: "https://profile-wall.tirthjivani.in",
  /** Its share card, 4:3, in public/. */
  image: "/profile-wall.webp",
};
