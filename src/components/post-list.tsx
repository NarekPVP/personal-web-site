import { useLocale, useTranslations } from "next-intl";
import Link from "next/link";
import { HTML_LANG, type Locale } from "@/config/locale";
import { formatDate, type TPost } from "@/lib/posts";

export const PostMeta: React.FC<{ post: TPost }> = ({ post }) => {
  const t = useTranslations("Posts");
  const locale = useLocale() as Locale;
  return (
    <p className="flex flex-wrap gap-x-5 gap-y-1 text-muted-foreground">
      <time dateTime={post.date}>{formatDate(post.date, locale)}</time>
      <span>{t("minutes", { count: post.minutes })}</span>
      {post.language !== locale && <span>{t("otherLanguage")}</span>}
    </p>
  );
};

const PostList: React.FC<{ posts: TPost[] }> = ({ posts }) => (
  <ul className="mt-10 divide-y border-y">
    {posts.map((post) => (
      <li key={post.slug} className="group relative py-8">
        <PostMeta post={post} />
        <h3 lang={HTML_LANG[post.language]} className="mt-2 max-w-3xl text-2xl font-semibold tracking-tight sm:text-3xl">
          <Link
            href={`/posts/${post.slug}`}
            className="decoration-brand decoration-2 underline-offset-4 after:absolute after:inset-0 group-hover:underline"
          >
            {post.title}
          </Link>
        </h3>
        <p lang={HTML_LANG[post.language]} className="mt-3 max-w-prose text-lg leading-relaxed text-muted-foreground">
          {post.summary}
        </p>
      </li>
    ))}
  </ul>
);

export default PostList;
