import { getLocale, getTranslations } from "next-intl/server";
import Link from "next/link";
import PostList from "@/components/post-list";
import type { Locale } from "@/config/locale";
import { getPosts } from "@/lib/posts";

const LatestPosts = async () => {
  const [t, posts] = await Promise.all([getTranslations("Posts"), getPosts((await getLocale()) as Locale)]);
  if (posts.length === 0) return null;

  return (
    <section id="posts" className="border-t">
      <div className="shell py-20 sm:py-28">
        <h2 className="section-title">{t("latest")}</h2>
        <PostList posts={posts.slice(0, 3)} />
        <Link href="/posts" className="text-link mt-8 inline-block">
          {t("all")}
        </Link>
      </div>
    </section>
  );
};

export default LatestPosts;
