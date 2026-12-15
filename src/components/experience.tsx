"use client";

import { useLocale, useTranslations } from "next-intl";
import React, { useState } from "react";
import type { Locale } from "@/config/locale";
import { alsoWorksWith, filterTech, roles } from "@/data/experience";
import { projects } from "@/data/projects";

const uses = (tech: string | null) => (item: { tech: string[] }) => !tech || item.tech.includes(tech);

const Experience = () => {
  const t = useTranslations("Experience");
  const locale = useLocale() as Locale;
  const [tech, setTech] = useState<string | null>(null);

  return (
    <section id="experience" className="border-y bg-card py-20 sm:py-28">
      <div className="shell">
        <h2 className="section-title">{t("title")}</h2>

        <div role="group" aria-label={t("filterHint")} className="mt-8 flex flex-wrap gap-2">
          {filterTech.map((name) => (
            <button
              key={name}
              type="button"
              aria-pressed={tech === name}
              onClick={() => setTech(tech === name ? null : name)}
              className="h-10 rounded-md border border-foreground/20 px-4 transition-colors hover:border-foreground/60 aria-pressed:border-brand aria-pressed:bg-brand aria-pressed:text-[hsl(216_45%_13%)]"
            >
              {name}
            </button>
          ))}
        </div>
        <p aria-live="polite" className="mt-4 min-h-7 text-muted-foreground">
          {tech
            ? t("result", {
                tech,
                roles: roles.filter(uses(tech)).length,
                projects: projects.filter(uses(tech)).length,
              })
            : t("filterHint")}
          {tech && (
            <button type="button" onClick={() => setTech(null)} className="text-link ml-4 text-foreground">
              {t("clear")}
            </button>
          )}
        </p>

        <ol className="mt-8 border-t">
          {roles.map((role) => (
            <li
              key={role.company}
              className={`grid gap-x-12 gap-y-3 border-b py-9 transition-opacity duration-300 md:grid-cols-[13rem_1fr] ${
                uses(tech)(role) ? "" : "opacity-30"
              }`}
            >
              <p className="tabular-nums text-muted-foreground md:pt-1.5">{role.period[locale]}</p>
              <div>
                <h3 className="text-2xl font-semibold tracking-tight">
                  {role.url ? (
                    <a href={role.url} target="_blank" rel="noopener" className="text-link font-semibold">
                      {role.company}
                    </a>
                  ) : (
                    role.company
                  )}
                </h3>
                <p className="mt-1 text-lg">{role.title[locale]}</p>
                <ul className="mt-4 max-w-[68ch] space-y-2 leading-relaxed text-muted-foreground">
                  {role.points.map((point) => (
                    <li key={point.en}>{point[locale]}</li>
                  ))}
                </ul>
                <p className="mt-4">
                  {role.tech.map((name, i) => (
                    <React.Fragment key={name}>
                      {i > 0 && ", "}
                      <span className={name === tech ? "rounded bg-brand px-1.5 py-0.5 text-[hsl(216_45%_13%)]" : ""}>{name}</span>
                    </React.Fragment>
                  ))}
                </p>
              </div>
            </li>
          ))}
        </ol>
        <p className="mt-8 max-w-[68ch] leading-relaxed">
          <span className="text-muted-foreground">{t("also")}: </span>
          {alsoWorksWith}
        </p>
      </div>
    </section>
  );
};

export default Experience;
