// The page's words, as data: content/profile-wall.json, the same file as
// tirthjivani.in's content/tools/profile-wall.json. What the tool is (its
// number, name and line) lives in tool.config.ts.

export type ToolLink = { label: string; href: string; download?: boolean };

/** A block under the tool's name. Any of these, in this order. */
export type ToolSection = {
  title: string;
  /** Paragraphs. */
  text?: string[];
  /** A list: plain lines, or a name in white and its line after it. */
  list?: (string | { name: string; text: string })[];
  /** Numbered instead of dotted. */
  ordered?: boolean;
  /** Small labels in chips. */
  tags?: string[];
  /** Code to copy, a block each. */
  code?: ToolCode[];
  /** Chips off to another site, or files to save. */
  links?: ToolLink[];
  /** Paragraphs after everything else. */
  after?: string[];
};

export type ToolCode = { label: string; code: string };

export type ToolContent = {
  /** On the portfolio: has its own route rather than the shared one. */
  custom?: boolean;
  sections: ToolSection[];
  /** Whose work it's after. */
  inspiration?: ToolLink[];
  /** A few things it could become. */
  ideas?: string[];
};

/** What the tool is, as the Tools page on tirthjivani.in lists it. */
export type ToolRow = {
  /** T-004: its number on tirthjivani.in/tools. */
  number: string;
  name: string;
  /** A line about what it does. */
  description: string;
  /** Its code. Linked under "Code" only if it's public. */
  repo?: { url: string; public: boolean };
};
