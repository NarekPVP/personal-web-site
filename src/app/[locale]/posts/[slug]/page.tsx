import type { Metadata } from "next";
import { ArrowLeft } from "lucide-react";
import { getLocale, getTranslations } from "next-intl/server";
import Link from "next/link";
import { notFound } from "next/navigation";
import Markdown from "@/components/markdown";
import { PostMeta } from "@/components/post-list";
import PostToc from "@/components/post-toc";
import { HTML_LANG, type Locale } from "@/config/locale";
import { getHeadings, getPost } from "@/lib/posts";

type TPostPageProps = { params: { slug: string } };

const loadPost = async (slug: string) => getPost(slug, (await getLocale()) as Locale);

export async function generateMetadata({ params }: TPostPageProps): Promise<Metadata> {
  const post = await loadPost(params.slug);
  if (!post) return {};
  const shared = { title: post.title, description: post.summary };
  return {
    ...shared,
    alternates: { canonical: `/posts/${post.slug}` },
    openGraph: { ...shared, type: "article", url: `/posts/${post.slug}`, publishedTime: post.date, images: ["/og.png"] },
    twitter: { ...shared, card: "summary_large_image", images: ["/og.png"] },
  };
}

const PostPage = async ({ params }: TPostPageProps) => {
  const [t, post] = await Promise.all([getTranslations("Posts"), loadPost(params.slug)]);
  if (!post) notFound();

  return (
    <div id="post" className="shell grid gap-x-16 pb-24 pt-10 lg:grid-cols-[minmax(0,1fr)_15rem]">
      <article className="min-w-0 max-w-[44rem]">
        <Link href="/posts" className="-ml-2 inline-flex h-10 items-center gap-2 rounded-md px-2 text-muted-foreground transition-colors hover:text-foreground">
          <ArrowLeft aria-hidden className="h-4 w-4" />
          {t("back")}
        </Link>
        <header className="mb-10 mt-6">
          <h1 lang={HTML_LANG[post.language]} className="text-4xl font-semibold leading-[1.08] tracking-tight sm:text-5xl">
            {post.title}
          </h1>
          <div className="mt-5">
            <PostMeta post={post} />
          </div>
        </header>
        <div lang={HTML_LANG[post.language]}>
          <Markdown>{post.body}</Markdown>
        </div>
      </article>
      <div>
        <PostToc language={HTML_LANG[post.language]} headings={getHeadings(post.body)} />
      </div>
    </div>
  );
};

export default PostPage;
