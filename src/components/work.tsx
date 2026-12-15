import { ArrowUpRight } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import ProjectViewer from "@/components/project-viewer";
import type { Locale } from "@/config/locale";
import { projects } from "@/data/projects";

const Work = () => {
  const t = useTranslations("Work");
  const locale = useLocale() as Locale;

  return (
    <section id="work" className="shell py-20 sm:py-28">
      <h2 className="section-title">{t("title")}</h2>
      <div className="mt-12 space-y-20 sm:space-y-28">
        {projects.map((project) => (
          <article key={project.slug} className="grid gap-x-12 gap-y-8 lg:grid-cols-[19rem_1fr]">
            <div>
              <h3 className="text-3xl font-semibold tracking-tight">{project.title}</h3>
              <p className="mt-3 break-words text-xl leading-snug">{project.headline[locale]}</p>
              <p className="mt-4 leading-relaxed text-muted-foreground">{project.description[locale]}</p>
              <p className="mt-4 font-medium">{project.tech.join(", ")}</p>
              {project.url && (
                <a href={project.url} target="_blank" rel="noopener" className="btn btn-solid mt-6">
                  {t("visit")}
                  <ArrowUpRight aria-hidden className="h-4 w-4" />
                </a>
              )}
              {project.githubRepoUrl && (
                <a href={project.githubRepoUrl} target="_blank" rel="noopener" className="btn btn-line mt-6">
                  {t("github")}
                  <ArrowUpRight aria-hidden className="h-4 w-4" />
                </a>
              )}
            </div>
            <ProjectViewer title={project.title} media={project.media} />
          </article>
        ))}
      </div>
    </section>
  );
};

export default Work;
