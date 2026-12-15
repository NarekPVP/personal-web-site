"use client";

import { useTranslations } from "next-intl";
import React, { forwardRef, useEffect, useImperativeHandle, useRef, useState } from "react";
import { navigation } from "@/config/navigation";
import { siteConfig } from "@/config/site";
import { alsoWorksWith, filterTech, roles } from "@/data/experience";
import { projects } from "@/data/projects";
import usePreferences from "@/hooks/usePreferences";
import { ACCENTS } from "@/lib/accent";

export type TerminalHandle = { run: (command: string) => void };

type TEntry = { id: number; command: string; output: React.ReactNode };

const COMMANDS = ["whoami", "projects", "experience", "skills", "posts", "cv", "contact", "theme", "lang", "accent", "clear"] as const;
const SUGGESTIONS = ["help", "projects", "experience", "skills", "contact"];
const INTRO = "whoami";
const PROMPT = "~ $";

const TermLink: React.FC<{ href: string; children: React.ReactNode }> = ({ href, children }) => (
  <a
    href={href}
    target={/^(mailto:|\/posts)/.test(href) ? undefined : "_blank"}
    rel="noopener"
    className="underline decoration-brand decoration-2 underline-offset-4 hover:text-brand-ink"
  >
    {children}
  </a>
);

const Terminal = forwardRef<TerminalHandle>(function Terminal(_, ref) {
  const t = useTranslations("Playground");
  const preferences = usePreferences();
  const { locale } = preferences;
  const [entries, setEntries] = useState<TEntry[]>([]);
  const [input, setInput] = useState("");
  const [intro, setIntro] = useState("");
  const history = useRef<string[]>([]);
  const cursor = useRef(0);
  const nextId = useRef(0);
  const screen = useRef<HTMLDivElement>(null);
  const field = useRef<HTMLInputElement>(null);

  /** theme, lang and accent share the same "name value" shape. */
  const choose = <T extends string>(name: string, value: string | undefined, values: readonly T[], apply: (v: T) => void) => {
    const match = values.find((v) => v === value);
    if (!match) return t("options", { name, values: values.join(", ") });
    apply(match);
    return t("set", { name, value: match });
  };

  const respond = (command: string): React.ReactNode => {
    const [name, argument] = command.toLowerCase().split(/\s+/);
    if (/^sudo hire\b/i.test(command)) {
      return (
        <>
          {t("hire")} <TermLink href={`mailto:${siteConfig.email}`}>{siteConfig.email}</TermLink>
        </>
      );
    }
    switch (name) {
      case "help":
      case "ls":
        return (
          <>
            <p>{t("helpList")}</p>
            <dl className="mt-1 grid grid-cols-[auto_1fr] gap-x-5">
              {COMMANDS.map((item) => (
                <React.Fragment key={item}>
                  <dt className="text-syntax-keyword">{item}</dt>
                  <dd>{t(`help.${item}`)}</dd>
                </React.Fragment>
              ))}
            </dl>
          </>
        );
      case "whoami":
        return t("whoami");
      case "projects":
        return projects.map((project) => (
          <p key={project.slug}>
            <TermLink href={project.url ?? project.githubRepoUrl ?? "#work"}>{project.title}</TermLink>
            {": "}
            {project.headline[locale]} <span className="text-syntax-type">[{project.tech.join(", ")}]</span>
          </p>
        ));
      case "experience":
        return roles.map((role) => (
          <p key={role.company}>
            <span className="text-syntax-comment">{role.period[locale]}</span>{" "}
            <span className="text-syntax-keyword">{role.company}</span>, {role.title[locale]}
          </p>
        ));
      case "skills":
        return (
          <>
            <p className="text-syntax-type">{["C#", ...filterTech].join(", ")}</p>
            <p>{alsoWorksWith}</p>
          </>
        );
      case "posts":
        return (
          <>
            {t("posts")} <TermLink href="/posts">/posts</TermLink>
          </>
        );
      case "cv":
        window.open(siteConfig.CVUrl, "_blank", "noopener");
        return (
          <>
            {t("cv")} <TermLink href={siteConfig.CVUrl}>CV.pdf</TermLink>
          </>
        );
      case "contact":
        return (
          <>
            <p>
              <TermLink href={`mailto:${siteConfig.email}`}>{siteConfig.email}</TermLink>
            </p>
            <p className="flex flex-wrap gap-x-4">
              {navigation.map((item) => (
                <TermLink key={item.name} href={item.href}>
                  {item.name}
                </TermLink>
              ))}
            </p>
          </>
        );
      case "theme":
        return choose("theme", argument, ["light", "dark"] as const, preferences.setTheme);
      case "lang":
        return choose("lang", argument, ["en", "am"] as const, preferences.setLanguage);
      case "accent":
        return choose("accent", argument, ACCENTS, preferences.setAccent);
      case "dotnet":
        return (
          <>
            <p className="text-syntax-comment">{t("building")}</p>
            <p>{t("ran")}</p>
          </>
        );
      default:
        return t("unknown", { command: command.split(/\s+/)[0] });
    }
  };

  const run = (raw: string) => {
    const command = raw.trim();
    setInput("");
    setIntro("");
    if (!command) return;
    history.current.push(command);
    cursor.current = history.current.length;
    if (command.toLowerCase() === "clear") return setEntries([]);
    const output = respond(command);
    setEntries((list) => [...list.slice(-30), { id: nextId.current++, command, output }]);
  };

  useImperativeHandle(ref, () => ({ run }));

  // Type the first command on arrival, unless the visitor gets there first.
  const runRef = useRef(run);
  runRef.current = run;
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      if (nextId.current === 0) runRef.current(INTRO);
      return;
    }
    let typed = 0;
    const timer = setInterval(() => {
      if (nextId.current > 0 || field.current?.value) return stop();
      typed++;
      if (typed <= INTRO.length) return setIntro(INTRO.slice(0, typed));
      if (typed > INTRO.length + 3) {
        stop();
        runRef.current(INTRO);
      }
    }, 110);
    const stop = () => {
      clearInterval(timer);
      setIntro("");
    };
    return stop;
  }, []);

  useEffect(() => {
    if (screen.current) screen.current.scrollTop = screen.current.scrollHeight;
  }, [entries]);

  const onKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "ArrowUp" || event.key === "ArrowDown") {
      event.preventDefault();
      const next = cursor.current + (event.key === "ArrowUp" ? -1 : 1);
      cursor.current = Math.min(history.current.length, Math.max(0, next));
      setInput(history.current[cursor.current] ?? "");
    } else if (event.key === "Tab" && !event.shiftKey && input) {
      // Complete only when there is something to add, so Tab still leaves the field.
      const match = ["help", ...COMMANDS].find((item) => item.startsWith(input.toLowerCase()) && item !== input);
      if (match) {
        event.preventDefault();
        setInput(match);
      }
    }
  };

  return (
    <div className="flex min-w-0 flex-col">
      <div className="flex h-12 items-center border-b bg-muted/60 px-4 font-mono text-sm">{t("title")}</div>
      <div
        ref={screen}
        onClick={() => {
          if (!window.getSelection()?.toString()) field.current?.focus({ preventScroll: true });
        }}
        className="h-[19.5rem] cursor-text overflow-y-auto px-4 py-4 font-mono text-sm leading-6"
      >
        <p className="text-syntax-comment">{t("welcome")}</p>
        <div role="log" aria-live="polite">
          {entries.map((entry) => (
            <div key={entry.id} className="mt-2 break-words">
              <p>
                <span aria-hidden className="text-brand-ink">{PROMPT} </span>
                {entry.command}
              </p>
              <div className="text-muted-foreground">{entry.output}</div>
            </div>
          ))}
        </div>
        <form
          className="mt-2 flex gap-[1ch]"
          onSubmit={(event) => {
            event.preventDefault();
            run(input);
          }}
        >
          <span aria-hidden className="whitespace-nowrap text-brand-ink">{PROMPT}</span>
          <input
            ref={field}
            value={input}
            onChange={(event) => setInput(event.target.value)}
            onKeyDown={onKeyDown}
            placeholder={intro}
            aria-label={t("input")}
            maxLength={80}
            spellCheck={false}
            autoCapitalize="off"
            autoComplete="off"
            className="min-w-0 flex-1 bg-transparent text-base leading-6 caret-brand outline-none placeholder:text-foreground sm:text-sm sm:leading-6"
          />
        </form>
      </div>
      <div role="group" aria-label={t("suggestions")} className="flex h-14 items-center gap-1 overflow-x-auto border-t px-2 font-mono text-sm">
        {SUGGESTIONS.map((command) => (
          <button
            key={command}
            type="button"
            onClick={() => run(command)}
            className="h-10 shrink-0 rounded-md px-2.5 text-muted-foreground transition-colors -outline-offset-2 hover:bg-secondary hover:text-foreground"
          >
            {command}
          </button>
        ))}
      </div>
    </div>
  );
});

export default Terminal;
