"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import Image from "next/image";
import React, { useState } from "react";
import type { Locale } from "@/config/locale";
import type { TProjectMedia } from "@/data/projects";

type TProjectViewerProps = {
  title: string;
  media: TProjectMedia[];
};

const ProjectViewer: React.FC<TProjectViewerProps> = ({ title, media }) => {
  const t = useTranslations();
  const locale = useLocale() as Locale;
  const [index, setIndex] = useState(0);
  const current = media[index];
  const alt = `${title}: ${current.label[locale]}`;

  return (
    <div className="min-w-0">
      <div className="relative aspect-[16/10] overflow-hidden rounded-lg border bg-muted">
        {current.type === "video" ? (
          <video key={current.src} src={current.src} controls preload="metadata" aria-label={alt} className="h-full w-full object-contain" />
        ) : (
          <Dialog.Root>
            <Dialog.Trigger className="absolute inset-0 cursor-zoom-in -outline-offset-4" aria-label={`${t("Work.enlarge")}: ${alt}`}>
              <Image
                key={current.src}
                src={current.src}
                alt={alt}
                fill
                sizes="(min-width: 1024px) 780px, 100vw"
                className="object-contain animate-in fade-in duration-300"
              />
            </Dialog.Trigger>
            <Dialog.Portal>
              <Dialog.Overlay className="fixed inset-0 z-50 bg-black/80 data-[state=open]:animate-in data-[state=open]:fade-in" />
              <Dialog.Content aria-describedby={undefined} className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-10">
                <Dialog.Title className="sr-only">{alt}</Dialog.Title>
                <Dialog.Close aria-label={t("Common.close")} className="absolute inset-0 cursor-zoom-out">
                  <X aria-hidden className="absolute right-4 top-4 h-10 w-10 rounded-md bg-black/60 p-2 text-white" />
                </Dialog.Close>
                <Image
                  src={current.src}
                  alt={alt}
                  width={current.width}
                  height={current.height}
                  sizes="95vw"
                  className="pointer-events-none relative max-h-full w-auto rounded-md object-contain"
                />
              </Dialog.Content>
            </Dialog.Portal>
          </Dialog.Root>
        )}
      </div>
      <div role="group" aria-label={`${title}: ${t("Work.screens")}`} className="mt-3 flex flex-wrap gap-1">
        {media.map((item, i) => (
          <button
            key={item.src}
            type="button"
            aria-pressed={i === index}
            onClick={() => setIndex(i)}
            className="h-10 rounded-md px-3 text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground aria-pressed:bg-secondary aria-pressed:font-medium aria-pressed:text-foreground"
          >
            {item.label[locale]}
          </button>
        ))}
      </div>
    </div>
  );
};

export default ProjectViewer;
