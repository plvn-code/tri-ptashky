import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProductView } from "./ProductView";
import { Rail } from "@/components/Rail";
import { RAW, findCategory, fromPrice, getProduct, img, related, toCard } from "@/lib/catalog";
import { money } from "@/lib/format";
import { LANG_LABEL, LANGS, langOf, lp, pick, tr, type Lang } from "@/lib/i18n";
import { site } from "@/lib/site";

type Params = Promise<{ lang: string; slug: string }>;

export function generateStaticParams() {
  return LANGS.flatMap((lang) => RAW.map((p) => ({ lang, slug: p.slug })));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { lang: l, slug } = await params;
  const lang: Lang = langOf(l);
  const p = getProduct(slug, lang);
  if (!p) return {};
  const price = fromPrice(p);
  return {
    title: p.name,
    description: [price ? `${money(price)}.` : "", p.lead].join(" ").trim().slice(0, 300),
    alternates: { languages: Object.fromEntries(LANGS.map((x) => [LANG_LABEL[x].html, lp(x, `/product/${slug}`)])) },
    openGraph: { title: `${p.name} — ${site.name}`, images: [img(p.photos[0])] },
  };
}

export default async function ProductPage({ params }: { params: Params }) {
  const { lang: l, slug } = await params;
  const lang: Lang = langOf(l);
  const p = getProduct(slug, lang);
  if (!p) notFound();
  const rel = related(p, lang).map(toCard);
  const crumbs = [
    { href: lp(lang, "/catalog"), label: tr(lang, "Каталог", "Каталог") },
    { href: lp(lang, `/catalog?c=${p.cat}`), label: pick(lang, findCategory(p.cat)?.name) },
  ];

  return (
    <>
      <ProductView key={p.slug} product={p} crumbs={crumbs} />
      <section className="sec" aria-labelledby="rel-h">
        <header className="lux-head wrap">
          <p className="eyebrow">{site.name}</p>
          <h2 id="rel-h" className="h-l">
            {tr(lang, "Вам также понравится", "Сізге бұл да ұнайды")}
          </h2>
        </header>
        <Rail cards={rel} label={tr(lang, "Похожие модели", "Ұқсас модельдер")} />
      </section>
    </>
  );
}
