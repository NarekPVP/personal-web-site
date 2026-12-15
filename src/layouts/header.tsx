"use client";

import { Command, Menu, Moon, Sun } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import Link from "next/link";
import React, { useEffect, useState } from "react";
import QuickMenu from "@/components/quick-menu";
import { posts } from "@/data/posts";
import usePreferences from "@/hooks/usePreferences";

const Header = () => {
  const t = useTranslations();
  const locale = useLocale();
  const { accent, toggleTheme, toggleLanguage } = usePreferences();
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    document.documentElement.dataset.accent = accent;
  }, [accent]);

  const links = [
    { href: "/#work", label: t("Header.work") },
    { href: "/#experience", label: t("Header.experience") },
    { href: "/#contact", label: t("Header.contact") },
    ...(posts.length > 0 ? [{ href: "/posts", label: t("Header.posts") }] : []),
  ];

  return (
    <header className="sticky top-0 z-40 border-b bg-background/90 backdrop-blur">
      <div className="shell flex h-16 items-center gap-1">
        <Link href="/" className="mr-auto min-w-0 truncate text-lg font-semibold tracking-tight">
          {t("Common.name")}
        </Link>
        <nav className="mr-3 hidden md:block">
          <ul className="flex">
            {links.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="icon-btn px-3">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <button type="button" onClick={toggleLanguage} aria-label={t("Header.language")} className="icon-btn font-medium">
          {locale === "en" ? "Հայ" : "EN"}
        </button>
        <button type="button" onClick={toggleTheme} aria-label={t("Header.theme")} className="icon-btn">
          <Moon aria-hidden className="h-5 w-5 dark:hidden" />
          <Sun aria-hidden className="hidden h-5 w-5 dark:block" />
        </button>
        <button
          type="button"
          onClick={() => setMenuOpen(true)}
          aria-label={t("Header.menu")}
          title="⌘K / Ctrl+K"
          className="icon-btn -mr-2 md:mr-0"
        >
          <Menu aria-hidden className="h-5 w-5 md:hidden" />
          <Command aria-hidden className="hidden h-5 w-5 md:block" />
        </button>
      </div>
      <QuickMenu open={menuOpen} onOpenChange={setMenuOpen} />
    </header>
  );
};

export default Header;
