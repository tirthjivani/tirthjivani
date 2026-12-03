import type { ToolContent, ToolRow } from "@/lib/toolContent";
import { Code, Ideas, LinkChip, Section } from "./panel";

// Everything under a tool's name, from its content/<slug>.json: its
// sections in order, then its code (if the repo is public), whose work it's
// after, and where it could go next.

const prose = "m-0 text-[15px] leading-[1.45] text-white/60";
const tag =
  "inline-flex items-center rounded-[3px] bg-[color:var(--chip)] px-[7px] py-[5px] font-mono text-[13px] uppercase leading-none text-white/60";

function Paragraphs({ text }: { text?: string[] }) {
  return text?.map((t) => (
    <p key={t} className={prose}>
      {t}
    </p>
  ));
}

export function ToolInfo({ tool, content }: { tool: ToolRow; content: ToolContent }) {
  return (
    <>
      {content.sections.map((s) => (
        <Section key={s.title} title={s.title}>
          <Paragraphs text={s.text} />
          {s.list && (
            <ul className="m-0 flex list-none flex-col gap-[10px] p-0">
              {s.list.map((item, i) => (
                <li
                  key={typeof item === "string" ? item : item.name}
                  className={`grid grid-cols-[20px_minmax(0,1fr)] ${prose}`}
                >
                  <span aria-hidden className="font-mono text-[13px] leading-[1.7] text-white/40">
                    {s.ordered ? String(i + 1).padStart(2, "0") : "·"}
                  </span>
                  {typeof item === "string" ? (
                    <span>{item}</span>
                  ) : (
                    <span>
                      <span className="text-[color:var(--fg)]">{item.name}.</span> {item.text}
                    </span>
                  )}
                </li>
              ))}
            </ul>
          )}
          {s.tags && (
            <div className="flex flex-wrap gap-[6px]">
              {s.tags.map((t) => (
                <span key={t} className={tag}>
                  {t}
                </span>
              ))}
            </div>
          )}
          {s.code?.map((c) => <Code key={c.label} label={c.label} code={c.code} />)}
          {s.links && (
            <div className="flex flex-wrap gap-[6px]">
              {s.links.map((l) => (
                <LinkChip key={l.href} href={l.href} download={l.download}>
                  {l.label}
                </LinkChip>
              ))}
            </div>
          )}
          <Paragraphs text={s.after} />
        </Section>
      ))}

      {tool.repo?.public && (
        <Section title="Code">
          <div className="flex flex-wrap gap-[6px]">
            <LinkChip href={tool.repo.url}>GitHub</LinkChip>
          </div>
        </Section>
      )}

      {content.inspiration && content.inspiration.length > 0 && (
        <Section title="Inspiration">
          <div className="flex flex-wrap gap-[6px]">
            {content.inspiration.map((l) => (
              <LinkChip key={l.href} href={l.href}>
                {l.label}
              </LinkChip>
            ))}
          </div>
        </Section>
      )}

      {content.ideas && content.ideas.length > 0 && <Ideas ideas={content.ideas} />}
    </>
  );
}
