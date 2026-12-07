import type { ReactNode } from "react";

interface ReleaseNotesProps {
  body: string;
  compact?: boolean;
}

const INLINE_TOKEN_REGEX =
  /(\*\*[^*]+\*\*|`[^`]+`|\[[^\]]+\]\(https?:\/\/[^\s)]+\)|https?:\/\/[^\s<>()]+)/g;

function renderInlineMarkdown(text: string): ReactNode[] {
  const parts: ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  INLINE_TOKEN_REGEX.lastIndex = 0;
  while ((match = INLINE_TOKEN_REGEX.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push(text.slice(lastIndex, match.index));
    }

    const token = match[0];
    const key = `${match.index}-${token.slice(0, 12)}`;

    if (token.startsWith("**") && token.endsWith("**")) {
      parts.push(
        <strong key={key} className="font-semibold text-[#1b0a22]">
          {token.slice(2, -2)}
        </strong>
      );
    } else if (token.startsWith("`") && token.endsWith("`")) {
      parts.push(
        <code
          key={key}
          className="rounded bg-[#f3edf6] px-1.5 py-0.5 font-mono text-xs text-[#22002b]"
        >
          {token.slice(1, -1)}
        </code>
      );
    } else if (token.startsWith("[")) {
      const linkMatch = /^\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)$/.exec(token);
      if (linkMatch) {
        parts.push(
          <a
            key={key}
            href={linkMatch[2]}
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-[#22002b] underline decoration-[#ffcc00] decoration-2 underline-offset-2 hover:text-[#430a52]"
          >
            {linkMatch[1]}
          </a>
        );
      } else {
        parts.push(token);
      }
    } else if (token.startsWith("http://") || token.startsWith("https://")) {
      parts.push(
        <a
          key={key}
          href={token}
          target="_blank"
          rel="noopener noreferrer"
          className="break-all font-medium text-[#22002b] underline decoration-[#ffcc00] decoration-2 underline-offset-2 hover:text-[#430a52]"
        >
          {token}
        </a>
      );
    } else {
      parts.push(token);
    }

    lastIndex = INLINE_TOKEN_REGEX.lastIndex;
  }

  if (lastIndex < text.length) {
    parts.push(text.slice(lastIndex));
  }

  return parts;
}

type Block =
  | { type: "heading"; text: string }
  | { type: "list"; items: string[] }
  | { type: "paragraph"; text: string };

function parseReleaseBlocks(body: string): Block[] {
  const lines = body.replace(/\r\n/g, "\n").split("\n");
  const blocks: Block[] = [];
  let listItems: string[] = [];
  let paragraphLines: string[] = [];

  const flushList = () => {
    if (listItems.length > 0) {
      blocks.push({ type: "list", items: listItems });
      listItems = [];
    }
  };

  const flushParagraph = () => {
    if (paragraphLines.length > 0) {
      blocks.push({ type: "paragraph", text: paragraphLines.join(" ") });
      paragraphLines = [];
    }
  };

  for (const rawLine of lines) {
    const line = rawLine.trim();

    if (!line) {
      flushList();
      flushParagraph();
      continue;
    }

    const headingMatch = /^#{1,6}\s+(.+)$/.exec(line);
    if (headingMatch) {
      flushList();
      flushParagraph();
      blocks.push({ type: "heading", text: headingMatch[1].trim() });
      continue;
    }

    const listMatch = /^[-*•]\s+(.+)$/.exec(line);
    if (listMatch) {
      flushParagraph();
      listItems.push(listMatch[1].trim());
      continue;
    }

    flushList();
    paragraphLines.push(line);
  }

  flushList();
  flushParagraph();

  return blocks;
}

export function ReleaseNotes({ body, compact = false }: ReleaseNotesProps) {
  const trimmed = body.trim();

  if (!trimmed) {
    return (
      <p className="text-sm italic text-[#5a4663]">
        No release notes provided for this release.
      </p>
    );
  }

  const blocks = parseReleaseBlocks(trimmed);

  return (
    <div className={compact ? "space-y-2.5 text-sm text-[#5a4663]" : "space-y-3 text-sm text-[#5a4663]"}>
      {blocks.map((block, index) => {
        if (block.type === "heading") {
          return (
            <h4
              key={index}
              className="pt-1 text-xs font-bold uppercase tracking-wider text-[#22002b]"
            >
              {renderInlineMarkdown(block.text)}
            </h4>
          );
        }

        if (block.type === "list") {
          return (
            <ul key={index} className="space-y-2">
              {block.items.map((item, itemIdx) => (
                <li key={itemIdx} className="flex items-start gap-2.5">
                  <span
                    aria-hidden="true"
                    className={
                      compact
                        ? "mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#430a52]/50"
                        : "mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#22002b]"
                    }
                  />
                  <span className="leading-relaxed">
                    {renderInlineMarkdown(item)}
                  </span>
                </li>
              ))}
            </ul>
          );
        }

        return (
          <p key={index} className="leading-relaxed">
            {renderInlineMarkdown(block.text)}
          </p>
        );
      })}
    </div>
  );
}
