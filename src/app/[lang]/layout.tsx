import type { Metadata, Viewport } from "next";
import { Alegreya_Sans, Playfair_Display } from "next/font/google";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { StoreProvider } from "@/lib/store";
import { LangProvider } from "@/lib/lang";
import { Header } from "@/components/Header";
import { BagDrawer } from "@/components/BagDrawer";
import { Footer } from "@/components/Footer";
import { Reveal } from "@/components/Reveal";
import { isLang, LANG_LABEL, LANGS, langOf, lp, pick, tr } from "@/lib/i18n";
import { site } from "@/lib/site";
import { C } from "@/content";
import "../globals.css";
import "../site.css";

// domino.ua is set in Gill Sans Nova (a paid Monotype font) + Playfair Display (free). Playfair is the same file family;
// Alegreya Sans is the closest free Gill-style humanist sans with Cyrillic. With an Adobe Fonts kit that contains
// Gill Sans Nova (NEXT_PUBLIC_TYPEKIT_ID), the real font is loaded and wins in the --font stack (globals.css).
const sans = Alegreya_Sans({ subsets: ["latin", "cyrillic", "cyrillic-ext"], weight: ["300", "400", "500", "700"], variable: "--font-sans", display: "swap" });
const serif = Playfair_Display({ subsets: ["latin", "cyrillic"], weight: ["400", "500", "600"], variable: "--font-serif", display: "swap" });
const TYPEKIT = process.env.NEXT_PUBLIC_TYPEKIT_ID;

type Params = Promise<{ lang: string }>;

export function generateStaticParams() {
  return LANGS.map((lang) => ({ lang }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { lang: l } = await params;
  const lang = langOf(l);
  const description = pick(lang, C.meta.description);
  return {
    metadataBase: new URL(site.url),
    title: { default: pick(lang, C.meta.title), template: `%s — ${site.name}` },
    description,
    alternates: { languages: Object.fromEntries(LANGS.map((x) => [LANG_LABEL[x].html, lp(x, "/")])) },
    openGraph: { title: pick(lang, C.meta.og), description, locale: LANG_LABEL[lang].og, type: "website", url: lp(lang, "/") },
    robots: process.env.NEXT_PUBLIC_ALLOW_INDEXING === "true" ? undefined : { index: false, follow: false },
  };
}

export const viewport: Viewport = { themeColor: "#ffffff", width: "device-width", initialScale: 1, viewportFit: "cover" };

export default async function RootLayout({ children, params }: { children: React.ReactNode; params: Params }) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  return (
    <html lang={LANG_LABEL[lang].html} className={`${sans.variable} ${serif.variable}`}>
      {TYPEKIT && (
        <head>
          <link rel="stylesheet" href={`https://use.typekit.net/${TYPEKIT}.css`} />
        </head>
      )}
      <body>
        <LangProvider lang={lang}>
          <StoreProvider>
            <a href="#main" className="skip">
              {tr(lang, "К содержанию", "Мазмұнға өту")}
            </a>
            <Suspense>
              <Header />
            </Suspense>
            <main id="main">{children}</main>
            <Footer lang={lang} />
            <BagDrawer />
            <Suspense>
              <Reveal />
            </Suspense>
          </StoreProvider>
        </LangProvider>
      </body>
    </html>
  );
}
