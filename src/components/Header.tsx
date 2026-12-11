"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { categories, img } from "@/lib/catalog";
import { basePath, LANG_LABEL, LANGS, lp as lpath, MULTI } from "@/lib/i18n";
import { C } from "@/content";
import { useLang } from "@/lib/lang";
import { chatName, chatUrl, instagramUrl, site } from "@/lib/site";
import { useStore } from "@/lib/store";
import { IconBag, IconChevron, IconClose, IconHeart, IconInstagram, IconPhone, IconSearch } from "./Icons";
import { ChatIcon } from "./Contact";
import { Wordmark } from "./Brand";


/** РУС / ҚАЗ — the same page in the other language */
export function LangSwitch({ className = "", compact = false }: { className?: string; compact?: boolean }) {
  const { lang } = useLang();
  const pathname = usePathname();
  const sp = useSearchParams();
  if (!MULTI) return null;
  const base = basePath(pathname);
  const qs = sp.toString();
  return (
    <nav className={`langs ${className}`} aria-label="Язык / Тіл">
      {LANGS.filter((l) => !compact || l !== lang).map((l) => (
        <Link key={l} href={lpath(l, `${base}${qs ? `?${qs}` : ""}`)} className={l === lang ? "is-on" : ""} aria-current={l === lang ? "true" : undefined} hrefLang={LANG_LABEL[l].html} lang={LANG_LABEL[l].html}>
          {LANG_LABEL[l].short}
        </Link>
      ))}
    </nav>
  );
}

export function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const { count, openBag, wishlist, ready } = useStore();
  const { t, lp, pick } = useLang();
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [menu, setMenu] = useState(false);
  const [note, setNote] = useState(0);
  const [q, setQ] = useState("");

  useEffect(() => {
    let last = window.scrollY;
    const on = () => {
      const y = window.scrollY;
      setScrolled(y > 24);
      setHidden(y > 400 && y > last + 4 ? true : y < last - 4 ? false : (h) => h);
      last = y;
    };
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = window.setInterval(() => setNote((n) => (n + 1) % C.notes.length), 4200);
    return () => window.clearInterval(t);
  }, []);

  useEffect(() => setMenu(false), [pathname]);

  useEffect(() => {
    document.documentElement.classList.toggle("is-menu", menu);
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setMenu(false);
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [menu]);

  return (
    <>
      <div className="note" aria-live="off">
        {C.notes.map((n, i) => (
          <span key={n.ru} className={i === note ? "is-on" : ""} aria-hidden={i !== note}>
            {pick(n)}
          </span>
        ))}
      </div>

      <header className={`hdr dm${scrolled ? " is-scrolled" : ""}${hidden && !menu ? " is-hidden" : ""}`}>
        <div className="dm-top wrap">
          <div className="dm-l">
            <button className="burger" aria-label={menu ? t("Закрыть меню", "Мәзірді жабу") : t("Меню", "Мәзір")} aria-expanded={menu} onClick={() => setMenu((v) => !v)}>
              <span />
              <span />
            </button>
            <button className="dm-search" aria-label={t("Поиск", "Іздеу")} onClick={() => setMenu(true)}>
              <IconSearch />
              <span className="hide-s">{t("Поиск", "Іздеу", "Пошук")}</span>
            </button>
          </div>

          <Link href={lp("/")} className="hdr-logo" aria-label={`${site.name} — ${t("на главную", "басты бетке")}`}>
            <Wordmark />
          </Link>

          <div className="dm-r">
            <a href={site.phoneHref} className="dm-ig hide-s">
              {site.phone}
            </a>
            <Link href={lp("/checkout")} className="dm-u hide-s">
              {t("Записаться на примерку", undefined, "Записатися на примірку")}
            </Link>
            <span className="dm-icons show-s">
              <Link href={lp("/wishlist")} className="ico" aria-label={t("Избранное", "Таңдаулылар")}>
                <IconHeart />
                {ready && wishlist.length > 0 && <i className="dot">{wishlist.length}</i>}
              </Link>
              <button className="ico" aria-label={`${t("Корзина", "Себет")}: ${count}`} onClick={openBag}>
                <IconBag />
                {ready && count > 0 && <i className="dot">{count}</i>}
              </button>
            </span>
          </div>
        </div>

        <div className="dm-bot wrap">
          <span className="dm-side" aria-hidden />
          <nav className="dm-nav" aria-label={t("Основное меню", "Негізгі мәзір")}>
            {C.nav.map((n) => (
              <Link key={n.href} href={lp(n.href)} className={n.href.endsWith("outlet") ? "is-accent" : ""}>
                {pick(n.label)}
              </Link>
            ))}
          </nav>
          <span className="dm-side dm-icons">
            <Link href={lp("/wishlist")} className="ico" aria-label={t("Избранное", "Таңдаулылар")}>
              <IconHeart />
              {ready && wishlist.length > 0 && <i className="dot">{wishlist.length}</i>}
            </Link>
            <button className="ico" aria-label={`${t("Корзина", "Себет")}: ${count}`} onClick={openBag}>
              <IconBag />
              {ready && count > 0 && <i className="dot">{count}</i>}
            </button>
          </span>
        </div>
      </header>

      <div className={`menu${menu ? " is-open" : ""}`} aria-hidden={!menu} inert={!menu}>
        <button className="menu-scrim" tabIndex={-1} aria-label={t("Закрыть меню", "Мәзірді жабу")} onClick={() => setMenu(false)} />
        <aside
          className="menu-panel"
          role="dialog"
          aria-modal="true"
          aria-label={t("Меню", "Мәзір")}
          onClick={(e) => {
            if ((e.target as HTMLElement).closest("a")) setMenu(false);
          }}
        >
          <div className="menu-top">
            <button className="ico" aria-label={t("Закрыть меню", "Мәзірді жабу")} onClick={() => setMenu(false)}>
              <IconClose />
            </button>
            <Wordmark className="menu-logo" />
            <LangSwitch />
          </div>

          <form
            className="menu-search"
            role="search"
            onSubmit={(e) => {
              e.preventDefault();
              router.push(lp(`/catalog${q.trim() ? `?q=${encodeURIComponent(q.trim())}` : ""}`));
              setMenu(false);
            }}
          >
            <IconSearch />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={pick(C.searchHint)} aria-label={t("Поиск по каталогу", "Каталог бойынша іздеу")} enterKeyHint="search" />
          </form>

          <nav className="menu-links" aria-label={t("Категории", "Санаттар")}>
            <Link href={lp("/catalog?c=new")} className="menu-link is-text">
              {t("Новинки 2027", undefined, "Новинки 2027")}
              <IconChevron />
            </Link>
            {categories().map((c, i) => (
              <Link key={c.id} href={lp(`/catalog?c=${c.id}`)} className="menu-link" style={{ "--i": i } as React.CSSProperties}>
                <span className="menu-thumb">
                  <Image src={img(c.cover)} alt="" fill sizes="48px" />
                </span>
                {pick(c.name)}
                <IconChevron />
              </Link>
            ))}
            <Link href={lp("/catalog")} className="menu-link is-text is-all">
              {t("Весь каталог", "Барлық каталог")}
              <IconChevron />
            </Link>
          </nav>

          <div className="menu-sub">
            <Link href={lp("/about")}>{t("О бренде", "Бренд туралы")}</Link>
            {Object.entries(C.info).map(([slug, x]) => (
              <Link key={slug} href={lp(`/info/${slug}`)}>
                {pick(x.title)}
              </Link>
            ))}
            <Link href={lp("/wishlist")}>{t("Избранное", "Таңдаулылар")}</Link>
          </div>

          <div className="menu-contact">
            <Link href={lp("/checkout")} className="btn btn-line btn-block">
              {t("Записаться на примерку", undefined, "Записатися на примірку")}
            </Link>
            <a href={chatUrl} target="_blank" rel="noopener noreferrer" className="btn btn-dark btn-block">
              <ChatIcon /> {t(`Написать в ${chatName}`, `${chatName} арқылы жазу`, `Написати в ${chatName}`)}
            </a>
            {site.phone && (
              <a href={site.phoneHref} className="menu-row">
                <IconPhone /> {site.phone}
              </a>
            )}
            <a href={instagramUrl} target="_blank" rel="noopener noreferrer" className="menu-row">
              <IconInstagram /> @{site.instagram}
            </a>
          </div>
        </aside>
      </div>
    </>
  );
}
