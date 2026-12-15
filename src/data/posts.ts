import type { Localized } from "@/config/locale";

export type TPost = {
  title: Localized;
  summary: Localized;
  /** ISO date, e.g. "2026-12-15" */
  date: string;
  url: string;
};

// The "Posts" link appears in the header as soon as this list has an entry.
export const posts: TPost[] = [];
