import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { C } from "@/content";
import { Wordmark } from "@/components/Brand";
import { ChatIcon } from "@/components/Contact";
import { IconInstagram } from "@/components/Icons";
import { edImg } from "@/lib/catalog";
import { langOf, lp, pick, tr } from "@/lib/i18n";
import { chatName, chatUrl, instagramUrl } from "@/lib/site";

type Params = Promise<{ lang: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const lang = langOf((await params).lang);
  return { title: tr(lang, "О бренде", "Бренд туралы"), description: pick(lang, C.about.description) };
}

/** Copy assembled from the brand's own words (bio, captions, highlights) → src/content.ts (C.about). */
export default async function AboutPage({ params }: { params: Params }) {
  const lang = langOf((await params).lang);
  const t = (ru: string, kz?: string) => tr(lang, ru, kz);
  const A = C.about;
  return (
    <div className="about">
      <section className="about-hero">
        <div className="about-hero-media">
          <Image src={edImg(A.hero)} alt="" fill priority sizes="100vw" quality={85} className="about-img" />
        </div>
        <div className="about-hero-copy wrap">
          <h1 className="about-mast">
            <Wordmark />
          </h1>
          <p className="about-sub">{pick(lang, A.sub)}</p>
        </div>
      </section>

      <section className="about-intro wrap" data-reveal>
        <p className="eyebrow">{A.eyebrow}</p>
        <p className="statement-h">{pick(lang, A.title)}</p>
        <p className="about-text">{pick(lang, A.text)}</p>
      </section>

      <section className="about-facts wrap" aria-label={t("О бренде", "Бренд туралы")}>
        {A.facts.map((f, i) => (
          <div key={f.h.ru} className="about-fact" data-reveal style={{ "--d": `${i * 70}ms` } as React.CSSProperties}>
            <p className="about-fact-h">{pick(lang, f.h)}</p>
            <p className="muted">{pick(lang, f.p)}</p>
          </div>
        ))}
      </section>

      {A.mosaic.length > 0 && (
        <section className="about-mosaic wrap" aria-label={t("Фото", "Фото")}>
          {A.mosaic.map((id, i) => (
            <div key={id} className="about-tile" data-reveal style={{ "--d": `${(i % 3) * 80}ms` } as React.CSSProperties}>
              <Image src={edImg(id)} alt="" fill sizes="(max-width: 760px) 50vw, 33vw" className="zoom-img" />
            </div>
          ))}
        </section>
      )}

      <section className="about-ctas wrap">
        <Link href={lp(lang, "/catalog")} className="btn btn-dark">
          {t("Смотреть каталог", "Каталогты көру")}
        </Link>
        <a href={chatUrl} target="_blank" rel="noopener noreferrer" className="btn btn-line">
          <ChatIcon /> {chatName}
        </a>
        <a href={instagramUrl} target="_blank" rel="noopener noreferrer" className="btn btn-line">
          <IconInstagram /> Instagram
        </a>
      </section>
    </div>
  );
}
