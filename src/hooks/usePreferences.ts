"use client";

import { useLocale } from "next-intl";
import { useTheme } from "next-themes";
import { useRouter } from "next/navigation";
import type { Locale } from "@/config/locale";
import { setAccent, useAccent } from "@/lib/accent";

export type Theme = "light" | "dark";

/** Language, theme and accent, shared by the header, quick menu and playground. */
export default function usePreferences() {
  const locale = useLocale() as Locale;
  const router = useRouter();
  const { resolvedTheme, setTheme } = useTheme();
  const accent = useAccent();

  const setLanguage = (next: Locale) => {
    document.cookie = `NEXT_LOCALE=${next}; path=/; max-age=31536000; SameSite=Lax`;
    router.refresh();
  };

  return {
    locale,
    accent,
    /** Undefined on the server; only read it after mounting. */
    theme: resolvedTheme as Theme | undefined,
    setAccent,
    setLanguage,
    setTheme: (theme: Theme) => setTheme(theme),
    toggleTheme: () => setTheme(resolvedTheme === "dark" ? "light" : "dark"),
    toggleLanguage: () => setLanguage(locale === "en" ? "am" : "en"),
  };
}
