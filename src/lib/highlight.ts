export type TokenKind = "comment" | "string" | "keyword" | "type" | "plain";
export type Token = { kind: TokenKind; text: string };

// Order matters: comments and strings win over anything inside them.
// Keep this a regex literal: built from a template string, the server bundle's
// minifier mangled the \b escapes and server and client output differed.
const PATTERN =
  /(?<comment>\/\/.*)|(?<string>"[^"]*")|(?<keyword>\b(?:public|sealed|class|async|await|return|var|new|export|default|const|import|from|string|satisfies|if)\b)|(?<type>\b[A-Z]\w*)/g;

/** Tokenizer for the short C# and TypeScript snippets shown on the site. */
export function highlight(line: string): Token[] {
  const tokens: Token[] = [];
  let last = 0;
  for (const match of Array.from(line.matchAll(PATTERN))) {
    const start = match.index ?? 0;
    if (start > last) tokens.push({ kind: "plain", text: line.slice(last, start) });
    const kind = Object.entries(match.groups!).find(([, text]) => text !== undefined)![0] as TokenKind;
    tokens.push({ kind, text: match[0] });
    last = start + match[0].length;
  }
  if (last < line.length) tokens.push({ kind: "plain", text: line.slice(last) });
  return tokens;
}
