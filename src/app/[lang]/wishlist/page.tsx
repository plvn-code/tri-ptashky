import type { Metadata } from "next";
import { WishlistGrid } from "./WishlistGrid";
import { products, toCard } from "@/lib/catalog";
import { langOf, tr } from "@/lib/i18n";
import { site } from "@/lib/site";

type Params = Promise<{ lang: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  return { title: tr(langOf((await params).lang), "Избранное", "Таңдаулылар") };
}

export default async function WishlistPage({ params }: { params: Params }) {
  const lang = langOf((await params).lang);
  return (
    <div className="wrap page">
      <header className="page-head">
        <p className="eyebrow">{site.name}</p>
        <h1 className="h-xl">{tr(lang, "Избранное", "Таңдаулылар")}</h1>
      </header>
      <WishlistGrid cards={products(lang).map(toCard)} />
    </div>
  );
}
