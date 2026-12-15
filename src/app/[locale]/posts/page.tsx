import { useLocale, useTranslations } from "next-intl";
import Link from "next/link";
import type { Locale } from "@/config/locale";
import { posts } from "@/data/posts";

const PostsPage = () => {
  const t = useTranslations("Posts");
  const locale = useLocale() as Locale;

  return (
    <div className="shell py-20">
      <h1 className="section-title">{t("title")}</h1>
      {posts.length === 0 ? (
        <p className="mt-6 text-lg text-muted-foreground">{t("empty")}</p>
      ) : (
        <ul className="mt-10 divide-y border-y">
          {posts.map((post) => (
            <li key={post.url} className="grid gap-2 py-6 sm:grid-cols-[10rem_1fr]">
              <time dateTime={post.date} className="tabular-nums text-muted-foreground">
                {post.date}
              </time>
              <div>
                <h2 className="text-2xl font-semibold">
                  <Link href={post.url} className="text-link">
                    {post.title[locale]}
                  </Link>
                </h2>
                <p className="mt-2 max-w-prose text-muted-foreground">{post.summary[locale]}</p>
              </div>
            </li>
          ))}
        </ul>
      )}
      <Link href="/" className="text-link mt-10 inline-block">
        {t("back")}
      </Link>
    </div>
  );
};

export default PostsPage;
