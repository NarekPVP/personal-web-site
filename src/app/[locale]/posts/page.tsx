import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import PostList from "@/components/post-list";
import type { Locale } from "@/config/locale";
import { getPosts } from "@/lib/posts";

export const metadata: Metadata = {
  title: "Posts - Narek Hovhannisyan",
  description: "Notes on the tools I use and the things I learn as a software engineer.",
  alternates: { canonical: "/posts" },
};

const PostsPage = async () => {
  const [t, posts] = await Promise.all([getTranslations("Posts"), getPosts((await getLocale()) as Locale)]);

  return (
    <div className="shell py-16 sm:py-24">
      <h1 className="section-title">{t("title")}</h1>
      <p className="mt-4 text-lg text-muted-foreground">{t("lead")}</p>
      <PostList posts={posts} />
    </div>
  );
};

export default PostsPage;
