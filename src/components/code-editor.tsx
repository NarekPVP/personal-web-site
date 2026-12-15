"use client";

import { Play } from "lucide-react";
import { useTranslations } from "next-intl";
import React, { useEffect, useState } from "react";
import usePreferences from "@/hooks/usePreferences";
import { ACCENTS } from "@/lib/accent";
import { highlight, type TokenKind } from "@/lib/highlight";

const CSHARP = `// The short version of my CV
public sealed class Narek : SoftwareEngineer
{
    public string City => "Yerevan";
    public string Company => "EPAM";
    public string[] Speaks => ["hy", "en", "ru"];

    public async Task<App> BuildAsync(Idea idea)
    {
        var app = await idea.DesignAsync();
        await app.TestAsync();
        return app.Ship();
    }
}`.split("\n");

const COLORS: Record<TokenKind, string> = {
  comment: "text-syntax-comment",
  string: "text-syntax-string",
  keyword: "text-syntax-keyword",
  type: "text-syntax-type",
  plain: "",
};

const Code: React.FC<{ children: string }> = ({ children }) => (
  <>
    {highlight(children).map((token, i) => (
      <span key={i} className={COLORS[token.kind]}>
        {token.text}
      </span>
    ))}
  </>
);

type TCodeEditorProps = { onRun: () => void };

const CodeEditor: React.FC<TCodeEditorProps> = ({ onRun }) => {
  const t = useTranslations("Playground");
  const { theme, locale, accent, toggleTheme, toggleLanguage, setAccent } = usePreferences();
  const [file, setFile] = useState<"site.config.ts" | "Narek.cs">("site.config.ts");
  // The theme is unknown on the server, so show it only after mounting.
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const setting = (name: string, value: string, onClick: () => void) => (
    <>
      {"  "}
      {name}:{" "}
      <button
        type="button"
        onClick={onClick}
        aria-label={t("change", { name, value })}
        className="rounded bg-brand/15 px-1.5 leading-6 text-syntax-string underline decoration-brand decoration-2 underline-offset-4 transition-colors hover:bg-brand/30"
      >
        &quot;{value}&quot;
      </button>
      ,
    </>
  );

  const config: React.ReactNode[] = [
    <Code key="hint">{`// ${t("hint")}`}</Code>,
    <Code key="import">{`import type { Site } from "./types";`}</Code>,
    "",
    <Code key="open">{"export default {"}</Code>,
    setting("theme", mounted && theme ? theme : "light", toggleTheme),
    setting("language", locale, toggleLanguage),
    setting("accent", accent, () => setAccent(ACCENTS[(ACCENTS.indexOf(accent) + 1) % ACCENTS.length])),
    <Code key="close">{"} satisfies Site;"}</Code>,
  ];
  const lines = file === "Narek.cs" ? CSHARP.map((line, i) => <Code key={i}>{line}</Code>) : config;

  return (
    <div className="flex min-w-0 flex-col border-b lg:border-b-0 lg:border-r">
      <div role="group" aria-label={t("editor")} className="flex h-12 items-stretch border-b bg-muted/60 font-mono text-sm">
        {(["site.config.ts", "Narek.cs"] as const).map((name) => (
          <button
            key={name}
            type="button"
            aria-pressed={file === name}
            onClick={() => setFile(name)}
            className="border-r px-4 text-muted-foreground transition-colors -outline-offset-4 hover:text-foreground aria-pressed:bg-card aria-pressed:text-foreground aria-pressed:shadow-[inset_0_2px_0_hsl(var(--brand))]"
          >
            {name}
          </button>
        ))}
        {file === "Narek.cs" && (
          <button
            type="button"
            onClick={onRun}
            className="ml-auto flex items-center gap-1.5 px-4 font-medium -outline-offset-4 hover:text-brand-ink"
          >
            <Play aria-hidden className="h-4 w-4" />
            {t("run")}
          </button>
        )}
      </div>
      <div className="h-[19rem] overflow-auto py-4 font-mono text-sm leading-6 lg:h-[23rem]">
        {lines.map((line, i) => (
          <div key={i} className={`flex pr-4 ${file === "Narek.cs" ? "" : "leading-8"}`}>
            <span aria-hidden className="w-12 shrink-0 select-none pr-4 text-right text-syntax-comment">
              {i + 1}
            </span>
            <code className={`min-h-6 ${file === "Narek.cs" ? "whitespace-pre" : "whitespace-pre-wrap"}`}>{line}</code>
          </div>
        ))}
      </div>
    </div>
  );
};

export default CodeEditor;
