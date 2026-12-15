import fs from "node:fs/promises";
import path from "node:path";
import matter from "gray-matter";
import { defaultLocale, HTML_LANG, type Locale } from "@/config/locale";

const FOLDER = path.join(process.cwd(), "content/posts");

/**
 * Languages posts are published in. Armenian versions (*.am.md) are written but
 * switched off for now: add "am" here to publish them.
 */
const POST_LANGUAGES: Locale[] = ["en"];

export type TPost = {
  slug: string;
  /** Language this version is written in; differs from the page when there is no translation */
  language: Locale;
  title: string;
  summary: string;
  /** ISO date, e.g. "2026-12-15" */
  date: string;
  minutes: number;
  body: string;
};

/** "my-post.md" is English, "my-post.am.md" is its Armenian version. */
const parseName = (file: string) => {
  const [, slug, language = defaultLocale] = file.match(/^(.+?)(?:\.(am))?\.md$/)!;
  return { slug, language: language as Locale };
};

async function readPost(file: string): Promise<TPost & { draft: boolean }> {
  const { data, content } = matter(await fs.readFile(path.join(FOLDER, file), "utf8"));
  for (const field of ["title", "summary", "date"]) {
    if (!data[field]) throw new Error(`content/posts/${file} is missing "${field}" at the top`);
  }
  return {
    ...parseName(file),
    title: joinSuffixes(data.title),
    summary: joinSuffixes(data.summary),
    // YAML turns an unquoted date into a Date object.
    date: new Date(data.date).toISOString().slice(0, 10),
    draft: Boolean(data.draft),
    minutes: Math.max(1, Math.round(content.split(/\s+/).length / 200)),
    body: content,
  };
}

/**
 * Published posts, newest first, in the given language where a translation
 * exists and in the other one where it doesn't. Drafts show only in development.
 */
export async function getPosts(locale: Locale): Promise<TPost[]> {
  const files = (await fs.readdir(FOLDER)).filter((file) => file.endsWith(".md"));
  const versions = (await Promise.all(files.map(readPost))).filter(
    (post) => POST_LANGUAGES.includes(post.language) && (!post.draft || process.env.NODE_ENV === "development")
  );
  return versions
    .filter((post) => post.language === locale || !versions.some((other) => other.slug === post.slug && other.language === locale))
    .sort((a, b) => b.date.localeCompare(a.date));
}

export const getPost = async (slug: string, locale: Locale) =>
  (await getPosts(locale)).find((post) => post.slug === slug);

export const formatDate = (date: string, locale: Locale) =>
  new Intl.DateTimeFormat(locale === "en" ? "en-GB" : HTML_LANG[locale], { dateStyle: "long", timeZone: "UTC" }).format(new Date(date));

/** Keeps Armenian endings on the same line as the Latin word they belong to ("Neovim-ի"). */
export const joinSuffixes = (text: string) => text.replace(/-(?=[\u0561-\u0587])/g, "-\u2060");

export const slugify = (text: string) =>
  text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, "-")
    .replace(/^-|-$/g, "");

/** Level 2 and 3 headings, skipping anything inside code fences. */
export function getHeadings(body: string) {
  const prose = body.replace(/^```[^]*?^```/gm, "");
  return Array.from(prose.matchAll(/^(##|###) (.+)$/gm)).map(([, marks, raw]) => {
    const text = raw.replace(/[`*]/g, "").trim();
    return { id: slugify(text), text: joinSuffixes(text), level: marks.length };
  });
}
