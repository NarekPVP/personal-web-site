import { useTranslations } from "next-intl";
import CopyButton from "@/components/copy-button";
import YerevanTime from "@/components/yerevan-time";
import { navigation } from "@/config/navigation";
import { siteConfig } from "@/config/site";

const Contact = () => {
  const t = useTranslations("Contact");

  return (
    <section id="contact" className="border-t bg-card py-20 sm:py-28">
      <div className="shell">
        <h2 className="section-title">{t("title")}</h2>
        <p className="mt-4 text-lg text-muted-foreground">
          {t("lead")} <YerevanTime />
        </p>
        <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
          <a
            href={`mailto:${siteConfig.email}`}
            className="text-link break-all text-[clamp(1.5rem,5vw,3rem)] font-semibold leading-tight tracking-tight"
          >
            {siteConfig.email}
          </a>
          <CopyButton value={siteConfig.email} />
        </div>
        <p className="mt-6 text-lg">
          <span className="text-muted-foreground">{t("phone")}: </span>
          <a href={`tel:${siteConfig.phone.replaceAll(" ", "")}`} className="text-link tabular-nums">
            {siteConfig.phone}
          </a>
        </p>
        <ul className="mt-10 flex flex-wrap gap-2">
          {navigation.map((item) => (
            <li key={item.name}>
              <a href={item.href} target="_blank" rel="noopener" className="btn btn-line">
                <item.icon aria-hidden="true" className="h-4 w-4" />
                {item.name}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
};

export default Contact;
