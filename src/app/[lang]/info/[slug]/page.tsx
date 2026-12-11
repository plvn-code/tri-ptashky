import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { C } from "@/content";
import { LANGS, langOf, lp, pick, tr, type Lang } from "@/lib/i18n";
import { chatName, chatUrl, site } from "@/lib/site";
import { ChatIcon } from "@/components/Contact";
import { IconPhone } from "@/components/Icons";

const INFO = C.info;

type Params = Promise<{ lang: string; slug: string }>;

export function generateStaticParams() {
  return LANGS.flatMap((lang) => Object.keys(INFO).map((slug) => ({ lang, slug })));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { lang: l, slug } = await params;
  const lang: Lang = langOf(l);
  const page = INFO[slug];
  return page ? { title: pick(lang, page.title), description: pick(lang, page.lead) } : {};
}

export default async function InfoPage({ params }: { params: Params }) {
  const { lang: l, slug } = await params;
  const lang: Lang = langOf(l);
  const t = (ru: string, kz?: string, ua?: string) => tr(lang, ru, kz, ua);
  const page = INFO[slug];
  if (!page) notFound();

  return (
    <div className="wrap page info">
      <nav className="info-nav" aria-label={t("Покупателям", "Сатып алушыларға")}>
        {Object.entries(INFO).map(([s, p]) => (
          <Link key={s} href={lp(lang, `/info/${s}`)} className={s === slug ? "is-on" : ""} aria-current={s === slug ? "page" : undefined}>
            {pick(lang, p.title)}
          </Link>
        ))}
      </nav>
      <article className="info-body">
        <header className="page-head">
          <p className="eyebrow">{t("Покупателям", "Сатып алушыларға")}</p>
          <h1 className="h-xl">{pick(lang, page.title)}</h1>
          <p className="info-lead">{pick(lang, page.lead)}</p>
        </header>
        {page.blocks.map((b) => (
          <section key={b.h.ru} className="info-block" data-reveal>
            <h2>{pick(lang, b.h)}</h2>
            {b.p.length > 2 ? (
              <ul>
                {b.p.map((x) => (
                  <li key={x.ru}>{pick(lang, x)}</li>
                ))}
              </ul>
            ) : (
              b.p.map((x) => <p key={x.ru}>{pick(lang, x)}</p>)
            )}
          </section>
        ))}
        {page.table && (
          <section className="info-block">
            <h2>{pick(lang, page.table.title)}</h2>
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    {page.table.head.map((h) => (
                      <th key={h.ru}>{pick(lang, h)}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {page.table.rows.map((r) => (
                    <tr key={r[0]}>
                      {r.map((c, i) => (i === 0 ? <th key={i}>{c}</th> : <td key={i}>{c}</td>))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}
        {page.note && <p className="muted small">{pick(lang, page.note)}</p>}
        <div className="info-ctas">
          <Link href={lp(lang, "/checkout")} className="btn btn-dark">
            {t("Записаться на примерку", undefined, "Записатися на примірку")}
          </Link>
          <a href={chatUrl} target="_blank" rel="noopener noreferrer" className="btn btn-line">
            <ChatIcon /> {t(`Написать в ${chatName}`, `${chatName} арқылы жазу`, `Написати в ${chatName}`)}
          </a>
          {site.phone && (
            <a href={site.phoneHref} className="btn btn-line">
              <IconPhone /> {site.phone}
            </a>
          )}
        </div>
      </article>
    </div>
  );
}
