import type { Metadata } from "next";
import { Familjen_Grotesk, JetBrains_Mono, Noto_Sans_Armenian } from "next/font/google";
import { NextIntlClientProvider, useTranslations } from "next-intl";
import { getMessages } from "next-intl/server";
import { ThemeProvider } from "@/components/theme-provider";
import Header from "@/layouts/header";
import Footer from "@/layouts/footer";
import { HTML_LANG, type Locale } from "@/config/locale";
import { siteConfig } from "@/config/site";
import "../../css/globals.css";

// adjustFontFallback is off so Armenian text reaches the Armenian font instead
// of the Arial-based fallback next/font would insert before it.
const latin = Familjen_Grotesk({
  subsets: ["latin", "latin-ext"],
  variable: "--font-latin",
  adjustFontFallback: false,
});
const armenian = Noto_Sans_Armenian({ subsets: ["armenian"], variable: "--font-armenian" });
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-mono", adjustFontFallback: false });

const title = "Narek Hovhannisyan - Full-Stack Software Engineer";
const description =
  "Software engineer in Yerevan, Armenia, working with .NET, Node.js, React and React Native. See my projects, experience and CV.";

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title,
  description,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "/",
    title,
    description,
    images: [{ url: "/og.png", width: 1200, height: 630, alt: "Narek Hovhannisyan" }],
  },
  twitter: {
    card: "summary_large_image",
    creator: "@hnarek2005",
    title,
    description,
    images: ["/og.png"],
  },
  icons: { icon: "/favicon.ico" },
};

const SkipLink = () => {
  const t = useTranslations("Common");
  return (
    <a
      href="#main"
      className="btn btn-solid fixed left-4 top-3 z-[60] -translate-y-20 focus:translate-y-0"
    >
      {t("skip")}
    </a>
  );
};

export default async function RootLayout({
  children,
  params: { locale },
}: Readonly<{
  children: React.ReactNode;
  params: { locale: Locale };
}>) {
  const messages = await getMessages();

  return (
    <html
      lang={HTML_LANG[locale]}
      className={`${latin.variable} ${armenian.variable} ${mono.variable}`}
      suppressHydrationWarning
    >
      <body className="flex min-h-screen flex-col">
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
          <NextIntlClientProvider messages={messages}>
            <SkipLink />
            <Header />
            <main id="main" className="grow">
              {children}
            </main>
            <Footer />
          </NextIntlClientProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
