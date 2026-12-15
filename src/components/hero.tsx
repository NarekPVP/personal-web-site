import { Download, FileText } from "lucide-react";
import { useTranslations } from "next-intl";
import Image from "next/image";
import Playground from "@/components/playground";
import { siteConfig } from "@/config/site";

const Hero = () => {
  const t = useTranslations();

  return (
    <section className="border-b pb-14 sm:pb-20">
      <div className="shell grid items-end gap-y-6 pb-6 pt-8 md:grid-cols-[1fr_auto] md:gap-x-16 md:pb-10 md:pt-12">
        <h1 className="text-[10.8vw] font-semibold leading-[0.95] tracking-[-0.035em] md:text-[clamp(3.9rem,8.2vw,6rem)]">
          {t("Common.name")}
        </h1>
        <Image
          src={siteConfig.profilePictureUrl}
          alt={t("Hero.photoAlt")}
          width={640}
          height={800}
          priority
          sizes="(min-width: 768px) 256px, 112px"
          className="order-first w-28 rounded-md md:order-none md:row-span-2 md:w-64"
        />
        <div className="max-w-xl">
          <p className="text-lg leading-relaxed text-muted-foreground sm:text-xl">{t("Hero.lead")}</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <a href={siteConfig.CVUrl} target="_blank" rel="noopener" className="btn btn-solid">
              <FileText aria-hidden className="h-4 w-4" />
              {t("Common.readCV")}
              <span className="sr-only">({t("Common.opensNewTab")})</span>
            </a>
            <a href={siteConfig.CVUrl} download={siteConfig.CVFileName} className="btn btn-line">
              <Download aria-hidden className="h-4 w-4" />
              {t("Common.downloadCV")}
            </a>
          </div>
        </div>
      </div>
      <Playground />
    </section>
  );
};

export default Hero;
