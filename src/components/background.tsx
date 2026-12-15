import { useLocale, useTranslations } from "next-intl";
import Image from "next/image";
import type { Locale } from "@/config/locale";
import { certificates, education } from "@/data/experience";

const Background = () => {
  const t = useTranslations();
  const locale = useLocale() as Locale;

  return (
    <section className="shell py-20 sm:py-28">
      <h2 className="text-3xl font-semibold tracking-tight">{t("Background.certificates")}</h2>
      <ul className="mt-8 grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
        {certificates.map((item) => (
          <li key={item.file}>
            <a
              href={`/certificates/${item.file}.pdf`}
              target="_blank"
              rel="noopener"
              aria-label={`${t("Background.open", { title: item.title })} (${t("Common.opensNewTab")})`}
              className="block overflow-hidden rounded-lg border transition-colors hover:border-brand"
            >
              <Image
                src={`/certificates/${item.file}.jpg`}
                alt=""
                width={1120}
                height={820}
                sizes="(min-width: 1024px) 350px, (min-width: 640px) 50vw, 100vw"
                className="h-auto w-full"
              />
            </a>
            <h3 className="mt-4 text-lg font-medium leading-snug">{item.title}</h3>
            <p className="mt-1 text-muted-foreground">
              {item.issuer}, {item.date[locale]}
            </p>
            <a href={item.verifyUrl} target="_blank" rel="noopener" className="text-link mt-2 inline-block">
              {t("Background.verify", { issuer: item.issuer })}
              <span className="sr-only">: {item.title}</span>
            </a>
          </li>
        ))}
      </ul>

      <div className="mt-20 grid gap-x-16 gap-y-12 md:grid-cols-2">
        <div>
          <h2 className="text-3xl font-semibold tracking-tight">{t("Background.education")}</h2>
          <ul className="mt-6 space-y-6">
            {education.map((item) => (
              <li key={item.school.en}>
                <p className="text-lg font-medium">{item.school[locale]}</p>
                <p className="mt-1 text-muted-foreground">
                  {item.degree[locale]}, {item.period[locale]}
                </p>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="text-3xl font-semibold tracking-tight">{t("Background.languages")}</h2>
          <p className="mt-6 text-lg">{t("Background.languagesValue")}</p>
        </div>
      </div>
    </section>
  );
};

export default Background;
