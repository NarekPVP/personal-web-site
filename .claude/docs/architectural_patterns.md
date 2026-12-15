# Architectural Patterns

## i18n — Two-Layer Localisation

UI strings use next-intl `useTranslations()` keyed against `messages/en.json` and `messages/am.json`. Content in `src/data/` uses `Localized` fields (`{ en, am }`, defined in `src/config/locale.ts`), read with `field[useLocale()]`.

**Never put project/role/post content in the messages JSON**: that's only for UI strings.

Armenian copy uses the formal "you". The `am` locale maps to `lang="hy"` through `HTML_LANG`.

## Locale Detection via Cookie (no URL prefix)

The middleware (`src/middleware.ts`) sets `localePrefix: "never"`, so locale is invisible in the URL. The active locale is stored in the `NEXT_LOCALE` cookie, written by `usePreferences()` (`src/hooks/usePreferences.ts`), which the header and quick menu share for language and theme switching. Read the locale with next-intl's `useLocale()`, never from the cookie.

## Centralised Site Config

All personal data (URLs, email, phone, social links, avatar path, CV path) lives in `src/config/site.ts:19-35` as `siteConfig`. Components import from there rather than hardcoding values. Same pattern for social nav icons: `src/config/navigation.tsx` exports a `navigation` array used by both `Header` and `Footer`.

## Static Data Layer

Content is plain TypeScript, not a CMS or database:

- Projects: `src/data/projects.ts`
- Roles, filterable tech, certificates, education: `src/data/experience.ts`
- Posts: markdown files in `content/posts/` (see Posts below)

Project images go in `public/<slug>/`. Tech names must match exactly between roles, projects and `filterTech`, because the experience filter compares strings.

The CV is `public/CV.pdf`, printed from `docs/cv/cv.html`.

## Page Structure

The site is one page (`src/app/[locale]/page.tsx`) with `#work`, `#experience` and `#contact` sections, plus `/posts`. Old `/projects` and `/contact` URLs redirect in `next.config.mjs`. The header is sticky and the footer is in normal flow, so pages need no compensating padding. Use the `.shell` class for page width.

## shadcn/ui + `cn()` Convention

All shadcn components live in `src/components/ui/`. The `cn()` helper (`src/lib/utils.ts:4`) merges Tailwind classes using `clsx` + `tailwind-merge` and is used throughout feature components for conditional class composition.

## Client vs. Server Components

Pages and layouts default to React Server Components. Components are marked `"use client"` when they need hooks or browser APIs:

- `useTranslations()` from next-intl can be used in both server and client contexts.
- `useTheme()` (next-themes) — client-only.

The layout (`src/app/[locale]/layout.tsx`) fetches messages server-side via `getMessages()` and passes them down through `NextIntlClientProvider`.

## Hero Playground

`src/components/playground.tsx` pairs a code editor (`code-editor.tsx`) with a terminal (`terminal.tsx`). Values in `site.config.ts` inside the editor change the real theme, language and accent through `usePreferences()`. Terminal commands live in the `run` function and read from `src/data/`, so new projects and roles show up there automatically. Highlighting comes from `src/lib/highlight.ts`, a small tokenizer for our own snippets.

Accent colours are CSS variables (`--brand`, `--brand-ink`) switched by `data-accent` on `<html>`. Use the `brand` Tailwind colour, not a fixed hue.

## Posts

Each post is `content/posts/<slug>.md`, read by `src/lib/posts.ts` and rendered on the server by `src/components/markdown/`. The URL is `/posts/<slug>`. The Armenian version of a post sits next to it as `<slug>.am.md`; if one language is missing, readers get the other one with a label. Armenian versions are switched off for now through `POST_LANGUAGES` in `src/lib/posts.ts`. Keep code samples identical in both. Required at the top of the file: `title`, `summary`, `date`. Add `draft: true` to see a post only in development.

Besides GitHub-flavoured markdown, posts support:

- Code fences with a file name, marked lines and a copy button: ```` ```lua title="init.lua" {2,5-7} ````
- Callouts: `> [!NOTE]`, `> [!TIP]`, `> [!WARNING]`
- Keyboard keys: `` `key:Esc` ``
- A repository card: a ```` ```github ```` fence with `owner/name`, then a description line
- A working Vim editor: a ```` ```vim-playground ```` fence with the text, a `---` line, then demos as `keys | label`

`src/lib/vim.ts` is the emulator behind the playground. It is a pure function from state and key to state, so check changes against real Neovim by running the same keys in both.
