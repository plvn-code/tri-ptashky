import type { Metadata } from "next";
import Link from "next/link";
import { CatalogTools } from "./CatalogTools";
import { ProductCard } from "@/components/ProductCard";
import { categories, fabricsIn, findCategory, query, scope, sizesIn, toCard, type Query } from "@/lib/catalog";
import { models } from "@/lib/format";
import { langOf, lp, pick, tr, type Lang } from "@/lib/i18n";
import { C } from "@/content";

type SP = Promise<Record<string, string | string[] | undefined>>;
type Params = Promise<{ lang: string }>;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) || undefined;

function titleFor(q: Query, lang: Lang) {
  if (q.q) return `${tr(lang, "Поиск", "Іздеу")}: ${q.q}`;
  if (q.c === "new") return tr(lang, "Новинки", "Жаңалықтар");
  if (q.c) return pick(lang, findCategory(q.c)?.name) || tr(lang, "Каталог", "Каталог");
  return tr(lang, "Каталог", "Каталог");
}

export async function generateMetadata({ params, searchParams }: { params: Params; searchParams: SP }): Promise<Metadata> {
  const lang = langOf((await params).lang);
  const sp = await searchParams;
  return { title: titleFor({ c: one(sp.c), q: one(sp.q) }, lang) };
}

export default async function CatalogPage({ params, searchParams }: { params: Params; searchParams: SP }) {
  const lang = langOf((await params).lang);
  const t = (ru: string, kz?: string) => tr(lang, ru, kz);
  const sp = await searchParams;
  const q: Query = { c: one(sp.c), size: one(sp.size), fabric: one(sp.fabric), sort: one(sp.sort), q: one(sp.q)?.slice(0, 60) };
  const list = query(q, lang);
  const base = scope(q, lang);

  const href = (patch: Partial<Query>) => {
    const next: Query = { ...q, size: undefined, fabric: undefined, q: undefined, ...patch };
    const p = new URLSearchParams();
    (Object.keys(next) as (keyof Query)[]).forEach((k) => next[k] && p.set(k, next[k]!));
    const s = p.toString();
    return lp(lang, `/catalog${s ? `?${s}` : ""}`);
  };

  const chips = [{ id: "", name: t("Всё", "Барлығы") }, { id: "new", name: t("Новинки", "Жаңалықтар") }, ...categories().map((c) => ({ id: c.id as string, name: pick(lang, c.name) }))];

  return (
    <div className="catalog">
      <header className="cat-head wrap">
        <p className="eyebrow">{C.catalogEyebrow}</p>
        <h1 className="h-xl">{titleFor(q, lang)}</h1>
        <p className="cat-count">{models(list.length, lang)}</p>
      </header>

      <div className="cat-bar">
        <nav className="chips wrap" aria-label={t("Категории", "Санаттар")}>
          {chips.map((c) => {
            const on = (q.c ?? "") === c.id;
            return (
              <Link key={c.id || "all"} href={href({ c: c.id || undefined, sort: q.sort })} className={`chip${on ? " is-on" : ""}`} aria-current={on ? "page" : undefined}>
                {c.name}
              </Link>
            );
          })}
        </nav>
        <CatalogTools q={q} sizes={sizesIn(base)} fabrics={fabricsIn(base, lang)} />
      </div>

      <div className="wrap">
        {list.length === 0 ? (
          <div className="empty">
            <p className="h-s">{t("Ничего не нашли", "Ештеңе табылмады")}</p>
            <p className="muted">
              {pick(lang, C.empty)}
            </p>
            <Link href={lp(lang, "/catalog")} className="btn btn-dark">
              {t("Весь каталог", "Барлық каталог")}
            </Link>
          </div>
        ) : (
          <div className="grid" data-grid>
            {list.map((p, i) => (
              <ProductCard key={p.slug} card={toCard(p)} priority={i < 4} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
