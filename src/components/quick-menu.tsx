"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { useTranslations } from "next-intl";
import React, { useEffect, useState } from "react";
import { navigation } from "@/config/navigation";
import { siteConfig } from "@/config/site";
import usePreferences from "@/hooks/usePreferences";

type TQuickMenuProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

const QuickMenu: React.FC<TQuickMenuProps> = ({ open, onOpenChange }) => {
  const t = useTranslations();
  const { toggleTheme, toggleLanguage } = usePreferences();
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        onOpenChange(!open);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onOpenChange]);

  useEffect(() => {
    if (open) {
      setQuery("");
      setActive(0);
    }
  }, [open]);

  const go = (hash: string) => () => {
    // Wait for the dialog to release its scroll lock and focus.
    setTimeout(() => window.location.assign(hash), 50);
  };
  const visit = (url: string) => () => window.open(url, "_blank", "noopener");

  const items = [
    { label: t("Header.work"), run: go("/#work") },
    { label: t("Header.experience"), run: go("/#experience") },
    { label: t("Header.posts"), run: go("/posts") },
    { label: t("Header.contact"), run: go("/#contact") },
    { label: t("Menu.home"), run: go("/#main") },
    { label: t("Common.readCV"), run: visit(siteConfig.CVUrl) },
    { label: t("Menu.copyEmail"), run: () => void navigator.clipboard?.writeText(siteConfig.email).catch(() => {}) },
    { label: t("Menu.theme"), run: toggleTheme },
    { label: t("Menu.language"), run: toggleLanguage },
    ...navigation.map((item) => ({ label: item.name, run: visit(item.href) })),
  ].filter((item) => item.label.toLowerCase().includes(query.trim().toLowerCase()));

  const choose = (index: number) => {
    const item = items[index];
    if (!item) return;
    onOpenChange(false);
    item.run();
  };

  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === "Enter") {
      event.preventDefault();
      choose(active);
      return;
    }
    const step = { ArrowDown: 1, ArrowUp: -1 }[event.key];
    if (!step || !items.length) return;
    event.preventDefault();
    const next = (active + step + items.length) % items.length;
    setActive(next);
    document.getElementById(`quick-menu-${next}`)?.scrollIntoView({ block: "nearest" });
  };

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/50 data-[state=open]:animate-in data-[state=open]:fade-in" />
        <Dialog.Content
          aria-describedby={undefined}
          className="fixed left-1/2 top-[12vh] z-50 w-[calc(100%-2rem)] max-w-lg -translate-x-1/2 overflow-hidden rounded-lg border bg-popover shadow-2xl"
        >
          <Dialog.Title className="sr-only">{t("Menu.title")}</Dialog.Title>
          <input
            role="combobox"
            aria-expanded
            aria-controls="quick-menu-list"
            aria-activedescendant={items.length ? `quick-menu-${active}` : undefined}
            aria-label={t("Menu.title")}
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setActive(0);
            }}
            onKeyDown={onKeyDown}
            placeholder={t("Menu.placeholder")}
            className="h-14 w-full border-b bg-transparent px-5 text-lg outline-none placeholder:text-muted-foreground"
          />
          <ul id="quick-menu-list" role="listbox" aria-label={t("Menu.title")} className="max-h-[55vh] overflow-y-auto p-2">
            {items.map((item, i) => (
              <li
                key={item.label}
                id={`quick-menu-${i}`}
                role="option"
                aria-selected={i === active}
                onPointerMove={() => setActive(i)}
                onClick={() => choose(i)}
                className="flex h-11 cursor-pointer items-center rounded-md px-3 aria-selected:bg-secondary"
              >
                {item.label}
              </li>
            ))}
          </ul>
          {items.length === 0 && <p className="px-5 pb-5 text-muted-foreground">{t("Menu.empty")}</p>}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
};

export default QuickMenu;
