// What this tool is, for the panel and the page's title.

export const TOOL = {
  /** Its number on tirthjivani.in/tools. */
  number: "T-004",
  name: "Profile Wall",
  description: "A wall on my GitHub profile. Leave a note as an issue and an Action paints it on.",
  /** The profile README repo. It's public, so the panel links to it. */
  repo: { url: "https://github.com/tirthjivani/tirthjivani", public: true },
  /** Opens a new issue with the "wall: " title and instructions filled in.
   *  The same link the README uses (WRITE_URL in ../scripts/wall.mjs). */
  write:
    "https://github.com/tirthjivani/tirthjivani/issues/new?title=wall%3A%20&body=%F0%9F%91%8B%20Thanks%20for%20stopping%20by%21%0A%0A%2A%2APut%20your%20message%20in%20the%20title%20above%2A%2A%2C%20after%20%60wall%3A%60%20%E2%80%94%20for%20example%20%60wall%3A%20hello%20from%20Berlin%60.%0A%0A-%20Letters%2C%20numbers%20and%20basic%20punctuation%2C%20up%20to%2040%20characters%20%28%60%3C3%60%20becomes%20a%20%E2%99%A5%29%0A-%20Hit%20%2A%2ACreate%2A%2A.%20A%20GitHub%20Action%20paints%20it%20onto%20the%20board%20in%20about%20a%20minute%20and%20closes%20this%20issue.%0A-%20It%27s%20public%20and%20shows%20up%20on%20my%20profile%2C%20so%20keep%20it%20kind.%0A",
  /** Whose work it is after: the panel's Inspiration section, shown when there is one. */
  inspiration: [] as { label: string; href: string }[],
  /** A few things it could become, in the panel's Ideas section. */
  ideas: [
    "Old notes fading like paint left in the sun.",
    "Enough notes and the wall turns into a pixel drawing.",
    "The same wall as a guestbook for your own site.",
  ],
};
