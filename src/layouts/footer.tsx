import { useTranslations } from "next-intl";
import { siteConfig } from "@/config/site";

const Footer = () => {
  const t = useTranslations();

  return (
    <footer className="border-t">
      <div className="shell flex flex-wrap justify-between gap-x-8 gap-y-2 py-8 text-muted-foreground">
        <p>
          © {new Date().getFullYear()} {t("Common.name")}
        </p>
        <a href={siteConfig.githubRepoUrl} target="_blank" rel="noopener" className="text-link">
          {t("Footer.source")}
        </a>
      </div>
    </footer>
  );
};

export default Footer;
