import React from "react";
import Link from "next/link";

interface LegalMarkdownRendererProps {
  content: string;
}

export default function LegalMarkdownRenderer({ content }: LegalMarkdownRendererProps) {
  const blocks = splitIntoBlocks(content);

  return (
    <div className="legal-prose font-body text-sm sm:text-base leading-relaxed text-[#1F1B3A]/85 dark:text-zinc-300 space-y-6">
      {blocks.map((block, index) => renderBlock(block, index))}
    </div>
  );
}

type BlockType =
  | { type: "h2"; text: string; id: string }
  | { type: "h3"; text: string; id: string }
  | { type: "h4"; text: string; id: string }
  | { type: "hr" }
  | { type: "table"; headers: string[]; rows: string[][] }
  | { type: "list"; items: string[]; ordered: boolean }
  | { type: "paragraph"; text: string };

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function splitIntoBlocks(markdown: string): BlockType[] {
  const lines = markdown.split(/\r?\n/);
  const blocks: BlockType[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    if (!line.trim()) {
      i++;
      continue;
    }

    // HR
    if (line.trim() === "---" || line.trim() === "***") {
      blocks.push({ type: "hr" });
      i++;
      continue;
    }

    // H2
    const h2Match = line.match(/^##\s+(.+)$/);
    if (h2Match) {
      blocks.push({ type: "h2", text: h2Match[1].trim(), id: slugify(h2Match[1]) });
      i++;
      continue;
    }

    // H3
    const h3Match = line.match(/^###\s+(.+)$/);
    if (h3Match) {
      blocks.push({ type: "h3", text: h3Match[1].trim(), id: slugify(h3Match[1]) });
      i++;
      continue;
    }

    // H4
    const h4Match = line.match(/^####\s+(.+)$/);
    if (h4Match) {
      blocks.push({ type: "h4", text: h4Match[1].trim(), id: slugify(h4Match[1]) });
      i++;
      continue;
    }

    // Table
    if (line.trim().startsWith("|") && line.trim().endsWith("|")) {
      const tableLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith("|") && lines[i].trim().endsWith("|")) {
        tableLines.push(lines[i].trim());
        i++;
      }

      if (tableLines.length >= 2) {
        const headers = tableLines[0]
          .slice(1, -1)
          .split("|")
          .map((c) => c.trim());

        // Skip line 1 (the separator |:---|:---|)
        const rows = tableLines.slice(2).map((rowLine) =>
          rowLine
            .slice(1, -1)
            .split("|")
            .map((c) => c.trim())
        );

        blocks.push({ type: "table", headers, rows });
        continue;
      }
    }

    // List
    const bulletMatch = line.match(/^[-*]\s+(.+)$/);
    const numMatch = line.match(/^\d+\.\s+(.+)$/);
    if (bulletMatch || numMatch) {
      const items: string[] = [];
      const ordered = Boolean(numMatch);

      while (i < lines.length) {
        const curr = lines[i];
        const m = ordered ? curr.match(/^\d+\.\s+(.+)$/) : curr.match(/^[-*]\s+(.+)$/);
        if (m) {
          items.push(m[1].trim());
          i++;
        } else if (curr.startsWith("   ") || curr.startsWith("\t")) {
          // continuation line
          if (items.length > 0) {
            items[items.length - 1] += " " + curr.trim();
          }
          i++;
        } else {
          break;
        }
      }

      blocks.push({ type: "list", items, ordered });
      continue;
    }

    // Regular paragraph
    let pText = line.trim();
    i++;
    while (
      i < lines.length &&
      lines[i].trim() &&
      !lines[i].startsWith("#") &&
      !lines[i].startsWith("|") &&
      !lines[i].startsWith("- ") &&
      !lines[i].startsWith("* ") &&
      !lines[i].match(/^\d+\.\s+/) &&
      lines[i].trim() !== "---"
    ) {
      pText += " " + lines[i].trim();
      i++;
    }

    blocks.push({ type: "paragraph", text: pText });
  }

  return blocks;
}

function renderFormattedText(text: string) {
  // Replace links [text](url)
  // Replace bold **text**
  // Replace code `text`
  // Highlight [CONFIRM...]
  const parts: React.ReactNode[] = [];
  let remaining = text;
  let keyIndex = 0;

  while (remaining) {
    // 1. Link [text](url)
    const linkMatch = remaining.match(/\[(.*?)\]\((.*?)\)/);
    // 2. Bold **text**
    const boldMatch = remaining.match(/\*\*(.*?)\*\*/);
    // 3. Code `text`
    const codeMatch = remaining.match(/`([^`]+)`/);
    // 4. Confirm [CONFIRM: ...]
    const confirmMatch = remaining.match(/\[CONFIRM[^\]]*\]/);

    const matches = [
      linkMatch ? { type: "link", index: linkMatch.index!, match: linkMatch } : null,
      boldMatch ? { type: "bold", index: boldMatch.index!, match: boldMatch } : null,
      codeMatch ? { type: "code", index: codeMatch.index!, match: codeMatch } : null,
      confirmMatch ? { type: "confirm", index: confirmMatch.index!, match: confirmMatch } : null,
    ]
      .filter(Boolean)
      .sort((a, b) => a!.index - b!.index);

    if (matches.length === 0) {
      parts.push(remaining);
      break;
    }

    const first = matches[0]!;
    if (first.index > 0) {
      parts.push(remaining.substring(0, first.index));
    }

    if (first.type === "link") {
      const linkText = first.match[1];
      const linkUrl = first.match[2];
      const isExternal = linkUrl.startsWith("http");

      if (isExternal) {
        parts.push(
          <a
            key={keyIndex++}
            href={linkUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#6C4DFF] dark:text-[#a78bff] hover:underline font-semibold"
          >
            {linkText}
          </a>
        );
      } else {
        parts.push(
          <Link
            key={keyIndex++}
            href={linkUrl}
            className="text-[#6C4DFF] dark:text-[#a78bff] hover:underline font-semibold"
          >
            {linkText}
          </Link>
        );
      }
      remaining = remaining.substring(first.index + first.match[0].length);
    } else if (first.type === "bold") {
      parts.push(
        <strong key={keyIndex++} className="font-bold text-[#1F1B3A] dark:text-white">
          {first.match[1]}
        </strong>
      );
      remaining = remaining.substring(first.index + first.match[0].length);
    } else if (first.type === "code") {
      parts.push(
        <code
          key={keyIndex++}
          className="px-1.5 py-0.5 rounded bg-zinc-200/80 dark:bg-zinc-800 text-xs font-mono text-zinc-900 dark:text-zinc-200"
        >
          {first.match[1]}
        </code>
      );
      remaining = remaining.substring(first.index + first.match[0].length);
    } else if (first.type === "confirm") {
      parts.push(
        <span
          key={keyIndex++}
          className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-mono font-bold bg-amber-500/20 text-amber-900 dark:text-amber-300 border border-amber-500/30"
          title="Item pending legal counsel confirmation"
        >
          {first.match[0]}
        </span>
      );
      remaining = remaining.substring(first.index + first.match[0].length);
    }
  }

  return parts;
}

function renderBlock(block: BlockType, index: number) {
  switch (block.type) {
    case "h2":
      return (
        <div key={index} id={block.id} className="pt-8 -mt-8 scroll-mt-24 group">
          <h2 className="text-xl sm:text-2xl font-black font-heading text-[#1F1B3A] dark:text-white flex items-center gap-2 pb-2 border-b border-zinc-200 dark:border-white/10">
            <span>{renderFormattedText(block.text)}</span>
            <a
              href={`#${block.id}`}
              className="opacity-0 group-hover:opacity-100 transition-opacity text-zinc-400 hover:text-[#6C4DFF] text-base font-normal"
              aria-label={`Link to ${block.text}`}
            >
              #
            </a>
          </h2>
        </div>
      );
    case "h3":
      return (
        <div key={index} id={block.id} className="pt-6 -mt-6 scroll-mt-24 group">
          <h3 className="text-base sm:text-lg font-bold font-heading text-[#1F1B3A] dark:text-zinc-100 flex items-center gap-2">
            <span>{renderFormattedText(block.text)}</span>
            <a
              href={`#${block.id}`}
              className="opacity-0 group-hover:opacity-100 transition-opacity text-zinc-400 hover:text-[#6C4DFF] text-sm font-normal"
              aria-label={`Link to ${block.text}`}
            >
              #
            </a>
          </h3>
        </div>
      );
    case "h4":
      return (
        <div key={index} id={block.id} className="pt-4 -mt-4 scroll-mt-24">
          <h4 className="text-sm sm:text-base font-semibold font-heading text-[#1F1B3A] dark:text-zinc-200">
            {renderFormattedText(block.text)}
          </h4>
        </div>
      );
    case "hr":
      return <hr key={index} className="my-8 border-zinc-200 dark:border-white/10" />;
    case "table":
      return (
        <div key={index} className="overflow-x-auto my-6 rounded-2xl border border-zinc-200 dark:border-white/10 bg-white/50 dark:bg-zinc-900/40">
          <table className="w-full text-left text-xs sm:text-sm border-collapse">
            <thead>
              <tr className="bg-zinc-100/80 dark:bg-white/[0.04] border-b border-zinc-200 dark:border-white/10">
                {block.headers.map((h, hIdx) => (
                  <th key={hIdx} className="py-3 px-4 font-heading font-bold text-[#1F1B3A] dark:text-white">
                    {renderFormattedText(h)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-200 dark:divide-white/5">
              {block.rows.map((row, rIdx) => (
                <tr key={rIdx} className="hover:bg-zinc-50 dark:hover:bg-white/[0.02] transition-colors">
                  {row.map((cell, cIdx) => (
                    <td key={cIdx} className="py-3 px-4 align-top">
                      {renderFormattedText(cell)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    case "list":
      if (block.ordered) {
        return (
          <ol key={index} className="list-decimal list-inside space-y-2 my-4 pl-2">
            {block.items.map((item, itemIdx) => (
              <li key={itemIdx} className="leading-relaxed">
                {renderFormattedText(item)}
              </li>
            ))}
          </ol>
        );
      }
      return (
        <ul key={index} className="list-disc list-inside space-y-2 my-4 pl-2">
          {block.items.map((item, itemIdx) => (
            <li key={itemIdx} className="leading-relaxed">
              {renderFormattedText(item)}
            </li>
          ))}
        </ul>
      );
    case "paragraph":
      return (
        <p key={index} className="leading-relaxed">
          {renderFormattedText(block.text)}
        </p>
      );
  }
}
