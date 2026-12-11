import Link from "next/link";
import { C } from "@/content";
import { categories } from "@/lib/catalog";
import { LANG_LABEL, LANGS, lp, MULTI, pick, tr, type Lang } from "@/lib/i18n";
import { chatName, chatUrl, instagramUrl, site } from "@/lib/site";
import { Wordmark } from "./Brand";
import { ChatIcon } from "./Contact";
import { IconInstagram, IconPhone } from "./Icons";

export function Footer({ lang }: { lang: Lang }) {
  const t = (ru: string, kz?: string, ua?: string) => tr(lang, ru, kz, ua);
  const L = (p: string) => lp(lang, p);
  const F = C.footer;
  return (
    <footer className="ftr">
      <div className="ftr-cta wrap">
        <p className="eyebrow">{pick(lang, F.ctaEyebrow)}</p>
        <p className="ftr-cta-h">{pick(lang, F.ctaTitle)}</p>
        <p className="muted">{pick(lang, F.ctaText)}</p>
        <div className="ftr-cta-row">
          <Link href={L("/checkout")} className="btn btn-dark">
            {t("Записаться на примерку", undefined, "Записатися на примірку")}
          </Link>
          <a href={chatUrl} target="_blank" rel="noopener noreferrer" className="btn btn-line">
            <ChatIcon /> {chatName}
          </a>
          {site.phone ? (
            <a href={site.phoneHref} className="btn btn-line">
              <IconPhone /> {site.phone}
            </a>
          ) : (
            <a href={instagramUrl} target="_blank" rel="noopener noreferrer" className="btn btn-line">
              <IconInstagram /> @{site.instagram}
            </a>
          )}
        </div>
      </div>

      <div className="ftr-grid wrap">
        <nav className="ftr-col" aria-label={t("Каталог", "Каталог")}>
          <p className="ftr-h">{t("Каталог", "Каталог")}</p>
          <Link href={L("/catalog?c=new")}>{t("Новинки", "Жаңалықтар")}</Link>
          {categories().map((c) => (
            <Link key={c.id} href={L(`/catalog?c=${c.id}`)}>
              {pick(lang, c.name)}
            </Link>
          ))}
          <Link href={L("/catalog")}>{t("Весь каталог", "Барлық каталог")}</Link>
        </nav>
        <nav className="ftr-col" aria-label={t("Покупателям", "Сатып алушыларға")}>
          <p className="ftr-h">{t("Покупателям", "Сатып алушыларға")}</p>
          {Object.entries(C.info).map(([slug, p]) => (
            <Link key={slug} href={L(`/info/${slug}`)}>
              {pick(lang, p.title)}
            </Link>
          ))}
          <Link href={L("/wishlist")}>{t("Избранное", "Таңдаулылар")}</Link>
        </nav>
        <div className="ftr-col">
          <p className="ftr-h">{site.name}</p>
          <Link href={L("/about")}>{t("О бренде", "Бренд туралы")}</Link>
          <a href={site.mapUrl} target="_blank" rel="noopener noreferrer">
            {pick(lang, site.address)}
          </a>
          <span>{pick(lang, site.hours)}</span>
          {site.phone && (
            <a href={site.phoneHref}>
              <IconPhone /> {site.phone}
            </a>
          )}
          <a href={instagramUrl} target="_blank" rel="noopener noreferrer">
            <IconInstagram /> @{site.instagram}
          </a>
          <a href={site.tiktok} target="_blank" rel="noopener noreferrer">
            TikTok
          </a>
          {MULTI && (
            <span className="ftr-langs">
              {LANGS.map((l) => (
                <Link key={l} href={lp(l, "/")} hrefLang={LANG_LABEL[l].html} className={lang === l ? "is-on" : ""}>
                  {LANG_LABEL[l].full}
                </Link>
              ))}
            </span>
          )}
        </div>
      </div>

      <div className="ftr-end">
        <Wordmark className="ftr-logo" />
        <p className="ftr-sign">{pick(lang, F.tag)}</p>
        <p className="ftr-copy">
          © {new Date().getFullYear()} {F.copy}
        </p>
      </div>
    </footer>
  );
}
