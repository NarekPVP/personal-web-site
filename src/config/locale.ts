export const defaultLocale = "en";
export const locales = ["en", "am"] as const;
export type Locale = (typeof locales)[number];

export type TLanguage = {
  label: string;
  code: Locale;
  emoji: string;
};

export const LANGUAGES: TLanguage[] = [
  { label: "Հայերեն", code: "am", emoji: "🇦🇲" },
  { label: "English", code: "en", emoji: "🇺🇸" },
];

/** Content that lives in src/data rather than messages/*.json. */
export type Localized = Record<Locale, string>;

/** BCP 47 tags for the html lang attribute ("am" is Amharic, Armenian is "hy"). */
export const HTML_LANG: Record<Locale, string> = { en: "en", am: "hy" };
