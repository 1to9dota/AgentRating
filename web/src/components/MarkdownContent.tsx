"use client";

/**
 * 简易 Markdown 渲染组件，支持代码块、行内代码、标题、列表、加粗
 * 不引入第三方库，用正则做轻量转换
 */
export function MarkdownContent({ content }: { content: string }) {
  if (!content) return null;

  const lines = content.split("\n");
  const elements: React.ReactNode[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    // 代码块：```...```
    if (line.trim().startsWith("```")) {
      const codeLines: string[] = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith("```")) {
        codeLines.push(lines[i]);
        i++;
      }
      i++; // 跳过结束的 ```
      elements.push(
        <pre
          key={elements.length}
          className="my-3 overflow-x-auto rounded-lg bg-zinc-900 p-4 text-sm text-zinc-100"
        >
          <code>{codeLines.join("\n")}</code>
        </pre>
      );
      continue;
    }

    // 空行
    if (line.trim() === "") {
      i++;
      continue;
    }

    // 标题
    if (line.startsWith("### ")) {
      elements.push(
        <h4 key={elements.length} className="mt-4 mb-2 font-semibold text-sm">
          {formatInline(line.slice(4))}
        </h4>
      );
      i++;
      continue;
    }
    if (line.startsWith("## ")) {
      elements.push(
        <h3 key={elements.length} className="mt-4 mb-2 font-semibold">
          {formatInline(line.slice(3))}
        </h3>
      );
      i++;
      continue;
    }

    // 列表项
    if (line.trim().startsWith("- ") || line.trim().startsWith("* ")) {
      const listItems: React.ReactNode[] = [];
      while (
        i < lines.length &&
        (lines[i].trim().startsWith("- ") || lines[i].trim().startsWith("* "))
      ) {
        const itemText = lines[i].trim().slice(2);
        listItems.push(
          <li key={listItems.length} className="ml-4">
            {formatInline(itemText)}
          </li>
        );
        i++;
      }
      elements.push(
        <ul
          key={elements.length}
          className="my-2 list-disc space-y-1 text-sm text-muted-foreground"
        >
          {listItems}
        </ul>
      );
      continue;
    }

    // 有序列表
    if (/^\d+\.\s/.test(line.trim())) {
      const listItems: React.ReactNode[] = [];
      while (i < lines.length && /^\d+\.\s/.test(lines[i].trim())) {
        const itemText = lines[i].trim().replace(/^\d+\.\s/, "");
        listItems.push(
          <li key={listItems.length} className="ml-4">
            {formatInline(itemText)}
          </li>
        );
        i++;
      }
      elements.push(
        <ol
          key={elements.length}
          className="my-2 list-decimal space-y-1 text-sm text-muted-foreground"
        >
          {listItems}
        </ol>
      );
      continue;
    }

    // 普通段落
    elements.push(
      <p
        key={elements.length}
        className="my-2 text-sm leading-relaxed text-muted-foreground"
      >
        {formatInline(line)}
      </p>
    );
    i++;
  }

  return <div>{elements}</div>;
}

/** 处理行内格式：`code`、**bold**、[link](url) */
function formatInline(text: string): React.ReactNode {
  // 先用正则拆分行内代码、加粗、链接
  const parts: React.ReactNode[] = [];
  let remaining = text;
  let key = 0;

  while (remaining.length > 0) {
    // 行内代码
    const codeMatch = remaining.match(/^(.*?)`([^`]+)`/);
    // 加粗
    const boldMatch = remaining.match(/^(.*?)\*\*([^*]+)\*\*/);
    // 链接
    const linkMatch = remaining.match(/^(.*?)\[([^\]]+)\]\(([^)]+)\)/);

    // 找最早出现的匹配
    const matches = [
      codeMatch ? { type: "code", match: codeMatch, pos: codeMatch[1].length } : null,
      boldMatch ? { type: "bold", match: boldMatch, pos: boldMatch[1].length } : null,
      linkMatch ? { type: "link", match: linkMatch, pos: linkMatch[1].length } : null,
    ].filter(Boolean) as { type: string; match: RegExpMatchArray; pos: number }[];

    if (matches.length === 0) {
      parts.push(remaining);
      break;
    }

    matches.sort((a, b) => a.pos - b.pos);
    const first = matches[0];

    // 前缀文本
    if (first.match[1]) {
      parts.push(first.match[1]);
    }

    if (first.type === "code") {
      parts.push(
        <code
          key={key++}
          className="rounded bg-muted px-1.5 py-0.5 text-xs font-mono"
        >
          {first.match[2]}
        </code>
      );
      remaining = remaining.slice(first.match[0].length);
    } else if (first.type === "bold") {
      parts.push(
        <strong key={key++} className="font-semibold text-foreground">
          {first.match[2]}
        </strong>
      );
      remaining = remaining.slice(first.match[0].length);
    } else if (first.type === "link") {
      parts.push(
        <a
          key={key++}
          href={first.match[3]}
          target="_blank"
          rel="noopener noreferrer"
          className="text-blue-500 hover:underline"
        >
          {first.match[2]}
        </a>
      );
      remaining = remaining.slice(first.match[0].length);
    }
  }

  return parts.length === 1 && typeof parts[0] === "string" ? parts[0] : <>{parts}</>;
}
