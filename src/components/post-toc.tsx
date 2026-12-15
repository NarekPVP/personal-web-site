"use client";

import { useTranslations } from "next-intl";
import React, { useEffect, useRef, useState } from "react";

type TPostTocProps = { language: string; headings: { id: string; text: string; level: number }[] };

/** Table of contents that follows the reader, plus a progress bar under the header. */
const PostToc: React.FC<TPostTocProps> = ({ language, headings }) => {
  const t = useTranslations("Posts");
  const [active, setActive] = useState(headings[0]?.id);
  const bar = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => {
      const article = document.getElementById("post")!.getBoundingClientRect();
      const distance = article.height - window.innerHeight;
      const progress = distance > 0 ? Math.min(1, Math.max(0, -article.top / distance)) : 1;
      bar.current!.style.transform = `scaleX(${progress})`;
      const passed = headings.filter(({ id }) => document.getElementById(id)!.getBoundingClientRect().top < 140);
      // The last sections are often too short to reach the top of the window.
      const atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
      setActive((atEnd ? headings[headings.length - 1] : passed[passed.length - 1] ?? headings[0])?.id);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [headings]);

  return (
    <>
      <div ref={bar} aria-hidden className="fixed inset-x-0 top-16 z-40 h-0.5 origin-left scale-x-0 bg-brand" />
      <nav aria-label={t("contents")} className="sticky top-28 hidden max-h-[calc(100vh-9rem)] overflow-y-auto lg:block">
        <p className="font-medium">{t("contents")}</p>
        <ul lang={language} className="mt-3 border-l">
          {headings.map((heading) => (
            <li key={heading.id}>
              <a
                href={`#${heading.id}`}
                aria-current={active === heading.id ? "location" : undefined}
                className={`-ml-px block border-l-2 border-transparent py-1.5 leading-snug text-muted-foreground transition-colors hover:text-foreground aria-[current]:border-brand aria-[current]:text-foreground ${
                  heading.level === 3 ? "pl-8" : "pl-4"
                }`}
              >
                {heading.text}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </>
  );
};

export default PostToc;
