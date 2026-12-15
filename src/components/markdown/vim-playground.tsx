"use client";

import { Play, RotateCcw } from "lucide-react";
import { useTranslations } from "next-intl";
import React, { useEffect, useRef, useState } from "react";
import { highlight, type TokenKind } from "@/lib/highlight";
import { createVim, parseKeys, press } from "@/lib/vim";

const COLORS: Record<TokenKind, string> = {
  comment: "text-syntax-comment",
  string: "text-syntax-string",
  keyword: "text-syntax-keyword",
  type: "text-syntax-type",
  plain: "",
};

const HANDLED = /^(.|Escape|Backspace|Enter|Arrow(Left|Right|Up|Down))$/;
const STEP_MS = 260;

/**
 * ```vim-playground block: the text to edit, a line with ---, then demos
 * written as "keys | what they do".
 */
const VimPlayground: React.FC<{ source: string }> = ({ source }) => {
  const t = useTranslations("Posts.vim");
  const [text, demoLines = ""] = source.split("\n---\n");
  const demos = demoLines.split("\n").filter(Boolean).map((line) => {
    const split = line.lastIndexOf(" | ");
    return { keys: line.slice(0, split), label: line.slice(split + 3) };
  });

  const [vim, setVim] = useState(() => createVim(text));
  const [playing, setPlaying] = useState<{ demo: number; step: number } | null>(null);
  const [focused, setFocused] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>();
  useEffect(() => () => clearTimeout(timer.current), []);

  const stop = () => {
    clearTimeout(timer.current);
    setPlaying(null);
  };

  const reset = () => {
    stop();
    setVim(createVim(text));
  };

  const play = (demo: number) => {
    stop();
    const keys = parseKeys(demos[demo].keys);
    setVim(createVim(text));
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setVim(keys.reduce(press, createVim(text)));
      return;
    }
    const next = (step: number) => {
      setPlaying({ demo, step });
      if (step === keys.length) {
        timer.current = setTimeout(() => setPlaying(null), 900);
        return;
      }
      timer.current = setTimeout(() => {
        setVim((state) => press(state, keys[step]));
        next(step + 1);
      }, step === 0 ? 500 : STEP_MS);
    };
    next(0);
  };

  const onKeyDown = (event: React.KeyboardEvent) => {
    // Tab and browser shortcuts keep working, so nobody gets stuck in here.
    if (event.metaKey || event.ctrlKey || event.altKey || !HANDLED.test(event.key)) return;
    event.preventDefault();
    stop();
    const { key } = event;
    setVim((state) => press(state, key));
  };

  const playedKeys = playing && parseKeys(demos[playing.demo].keys);

  return (
    <div className="my-8 overflow-hidden rounded-lg border bg-card">
      <div
        role="application"
        aria-label={t("status", { mode: vim.mode, row: vim.row + 1, line: vim.lines[vim.row] })}
        tabIndex={0}
        onKeyDown={onKeyDown}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        className="cursor-text overflow-x-auto py-4 font-mono text-sm leading-7 outline-none"
      >
        {vim.lines.map((line, row) => {
          const chars = highlight(line).flatMap((token) =>
            Array.from(token.text).map((char) => ({ char, className: COLORS[token.kind] }))
          );
          const active = row === vim.row;
          if (active && vim.col >= chars.length) chars.push({ char: " ", className: "" });
          return (
            <div key={row} className={`flex pr-4 ${active ? "bg-muted/70" : ""}`}>
              <span aria-hidden className={`w-12 shrink-0 select-none pr-4 text-right ${active ? "" : "text-syntax-comment"}`}>
                {/* Relative numbers, like in my config */}
                {active ? row + 1 : Math.abs(row - vim.row)}
              </span>
              <code className="min-h-7 whitespace-pre">
                {chars.map(({ char, className }, col) => {
                  if (!active || col !== vim.col) return <span key={col} className={className}>{char}</span>;
                  const cursor =
                    vim.mode === "insert"
                      ? "shadow-[inset_2px_0_0_hsl(var(--brand))]"
                      : focused || playing
                        ? "bg-brand text-[hsl(216_45%_13%)]"
                        : "outline outline-1 -outline-offset-1 outline-brand";
                  return <span key={col} className={`${vim.mode === "insert" ? className : ""} ${cursor}`}>{char}</span>;
                })}
              </code>
            </div>
          );
        })}
      </div>

      <div aria-hidden className="flex h-9 items-center gap-4 border-y bg-muted/60 pr-4 font-mono text-sm">
        <span
          className={`flex h-full items-center px-4 font-semibold uppercase ${
            vim.mode === "insert" ? "bg-syntax-keyword text-background" : "bg-brand text-[hsl(216_45%_13%)]"
          }`}
        >
          {vim.mode}
        </span>
        <span className="min-w-0 flex-1 truncate text-muted-foreground">
          {playedKeys
            ? playedKeys.map((key, i) => (
                <span key={i} className={i < playing!.step ? "text-foreground" : "opacity-50"}>
                  {key === "Escape" ? "<Esc>" : key}
                </span>
              ))
            : vim.pending || (focused ? "" : t("hint"))}
        </span>
        <span className="tabular-nums text-muted-foreground">
          {vim.row + 1}:{vim.col + 1}
        </span>
      </div>

      <div className="flex flex-wrap gap-2 p-3">
        {demos.map((demo, i) => (
          <button
            key={demo.keys}
            type="button"
            onClick={() => play(i)}
            className="flex min-h-10 items-center gap-2 rounded-md border px-3 py-1.5 text-left text-base leading-tight transition-colors hover:border-brand"
          >
            <Play aria-hidden className="h-3.5 w-3.5 shrink-0 text-brand-ink" />
            <span>{demo.label}</span>
          </button>
        ))}
        <button
          type="button"
          onClick={reset}
          className="flex min-h-10 items-center gap-2 rounded-md px-3 text-base text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
        >
          <RotateCcw aria-hidden className="h-3.5 w-3.5" />
          {t("reset")}
        </button>
      </div>
    </div>
  );
};

export default VimPlayground;
