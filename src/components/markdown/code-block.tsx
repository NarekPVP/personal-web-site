import { bundledLanguages, codeToHtml } from "shiki";
import CopyButton from "@/components/copy-button";

type TCodeBlockProps = {
  source: string;
  language: string;
  /** Text after the language: title="lua/core/mappings.lua" {2,5-7} */
  meta: string;
};

const highlightedLines = (meta: string) =>
  new Set(
    (meta.match(/\{([\d,\s-]+)\}/)?.[1] ?? "").split(",").flatMap((part) => {
      const [from, to = from] = part.split("-").map(Number);
      return from ? Array.from({ length: to - from + 1 }, (_, i) => from + i) : [];
    })
  );

const CodeBlock = async ({ source, language, meta }: TCodeBlockProps) => {
  const title = meta.match(/title="([^"]+)"/)?.[1];
  const marked = highlightedLines(meta);
  const html = await codeToHtml(source, {
    lang: language in bundledLanguages ? language : "text",
    // Light and dark versions of the theme my Neovim uses.
    themes: { light: "light-plus", dark: "dark-plus" },
    defaultColor: false,
    transformers: [
      {
        line(node, line) {
          if (marked.has(line)) this.addClassToHast(node, "marked");
        },
      },
    ],
  });

  return (
    <div className="my-7 overflow-hidden rounded-lg border bg-card">
      <div className="flex h-11 items-center justify-between gap-4 border-b bg-muted/60 pl-4 pr-1 font-mono text-sm text-muted-foreground">
        <span className="truncate">{title ?? (language === "text" ? "" : language)}</span>
        <CopyButton
          value={source}
          className="flex h-9 shrink-0 items-center gap-2 rounded-md px-3 font-sans transition-colors hover:bg-secondary hover:text-foreground"
        />
      </div>
      <div className="code-scroll" dangerouslySetInnerHTML={{ __html: html }} />
    </div>
  );
};

export default CodeBlock;
