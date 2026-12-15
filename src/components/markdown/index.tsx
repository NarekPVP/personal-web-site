import type { Element, ElementContent } from "hast";
import { Info, Lightbulb, TriangleAlert } from "lucide-react";
import type { Blockquote, Nodes, Root } from "mdast";
import { useTranslations } from "next-intl";
import React from "react";
import ReactMarkdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";
import { joinSuffixes, slugify } from "@/lib/posts";
import CodeBlock from "./code-block";
import RepoCard from "./repo-card";
import VimPlayground from "./vim-playground";

const CALLOUTS = { note: Info, tip: Lightbulb, warning: TriangleAlert };
type CalloutKind = keyof typeof CALLOUTS;

/** Turns "> [!TIP]" blockquotes into callouts, the same syntax GitHub uses. */
const remarkCallouts = () => (tree: Root) => {
  for (const block of tree.children) {
    if (block.type !== "blockquote") continue;
    const first = (block as Blockquote).children[0];
    const text = first?.type === "paragraph" ? first.children[0] : undefined;
    if (text?.type !== "text") continue;
    const match = text.value.match(/^\[!(NOTE|TIP|WARNING)\]\s*/);
    if (!match) continue;
    text.value = text.value.slice(match[0].length);
    block.data = { hProperties: { dataCallout: match[1].toLowerCase() } };
  }
};

const remarkJoinSuffixes = () => (tree: Root) => {
  const visit = (node: Nodes) => {
    if (node.type === "text") node.value = joinSuffixes(node.value);
    else if ("children" in node) node.children.forEach(visit);
  };
  visit(tree);
};

const textOf = (node: ElementContent | Element): string =>
  node.type === "text" ? node.value : "children" in node ? node.children.map(textOf).join("") : "";

const Callout: React.FC<{ kind: CalloutKind; children: React.ReactNode }> = ({ kind, children }) => {
  const t = useTranslations("Posts");
  const Icon = CALLOUTS[kind];
  return (
    <aside className="callout" data-kind={kind}>
      <p className="callout-title">
        <Icon aria-hidden className="h-5 w-5" />
        {t(`callout.${kind}`)}
      </p>
      {children}
    </aside>
  );
};

const heading = (Tag: "h2" | "h3") => {
  const Heading: Components["h2"] = ({ node, children }) => {
    const id = slugify(textOf(node!));
    return (
      <Tag id={id}>
        <a href={`#${id}`} className="heading-link">
          {children}
        </a>
      </Tag>
    );
  };
  return Heading;
};

const components: Components = {
  h2: heading("h2"),
  h3: heading("h3"),
  a: ({ href = "", children }) => {
    const external = /^https?:/.test(href);
    return (
      <a href={href} className="text-link" target={external ? "_blank" : undefined} rel={external ? "noopener" : undefined}>
        {children}
      </a>
    );
  },
  blockquote: ({ node, children }) => {
    const kind = node?.properties.dataCallout as CalloutKind | undefined;
    return kind ? <Callout kind={kind}>{children}</Callout> : <blockquote>{children}</blockquote>;
  },
  table: ({ children }) => (
    <div className="table-scroll" tabIndex={0}>
      <table>{children}</table>
    </div>
  ),
  // `key:ciw` in a post renders as a keyboard key.
  code: ({ children }) => {
    const text = String(children);
    return text.startsWith("key:") ? <kbd>{text.slice(4)}</kbd> : <code>{children}</code>;
  },
  img: ({ src, alt, title }) => (
    <>
      {/* eslint-disable-next-line @next/next/no-img-element -- size isn't known from markdown */}
      <img src={src} alt={alt ?? ""} loading="lazy" />
      {title && <span className="caption">{title}</span>}
    </>
  ),
  pre: ({ node }) => {
    const code = node!.children[0] as Element;
    const className = (code.properties.className as string[] | undefined)?.[0] ?? "";
    const language = className.replace("language-", "") || "text";
    const source = textOf(code).replace(/\n$/, "");
    const meta = (code.data as { meta?: string } | undefined)?.meta ?? "";
    if (language === "vim-playground") return <VimPlayground source={source} />;
    if (language === "github") return <RepoCard source={source} />;
    return <CodeBlock source={source} language={language} meta={meta} />;
  },
};

const Markdown: React.FC<{ children: string }> = ({ children }) => (
  <div className="post-body">
    <ReactMarkdown remarkPlugins={[remarkGfm, remarkCallouts, remarkJoinSuffixes]} components={components}>
      {children}
    </ReactMarkdown>
  </div>
);

export default Markdown;
