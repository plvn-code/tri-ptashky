"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { img, postUrl, type Product } from "@/lib/catalog";
import { colorsWord, money } from "@/lib/format";
import { useLang } from "@/lib/lang";
import { HELP_SIZE, MEASURE_SIZE, SIZE_LABEL } from "@/lib/order";
import { chatLink, chatName, chatPrefill, instagramUrl, site } from "@/lib/site";
import { C } from "@/content";
import { ChatIcon } from "@/components/Contact";
import { useStore } from "@/lib/store";
import { Price } from "@/components/Price";
import { IconArrow, IconCheck, IconClose, IconHeart, IconInstagram, IconRuler } from "@/components/Icons";

const SET = "all";

export function ProductView({ product: p, crumbs }: { product: Product; crumbs: { href: string; label: string }[] }) {
  const { add, wishlist, toggleWish, ready } = useStore();
  const router = useRouter();
  const { lang, t, lp, pick } = useLang();
  const hasParts = p.parts.length > 0;
  const setPrice = hasParts ? p.parts.reduce((s, x) => s + x.price, 0) : 0;
  const [part, setPart] = useState<string>(hasParts ? SET : "");
  const piece = p.parts.find((x) => x.id === part) ?? null;
  const sizes = piece ? piece.sizes : p.sizes;
  const price = hasParts ? (piece ? piece.price : setPrice) : p.price;

  const [sizeState, setSize] = useState<string | null>(sizes.length === 1 ? sizes[0] : null);
  const size = sizeState;
  const [color, setColor] = useState<string>(p.colors.find((c) => c.photos.length)?.id ?? p.colors[0].id);
  const [slide, setSlide] = useState(0);
  const [zoom, setZoom] = useState<number | null>(null);
  const [showBar, setShowBar] = useState(false);
  const [added, setAdded] = useState(false);
  const gallery = useRef<HTMLDivElement>(null);
  const buyRef = useRef<HTMLDivElement>(null);
  const zoomRef = useRef<HTMLDivElement>(null);
  const current = p.colors.find((c) => c.id === color)!;
  const photos = current.photos.length ? current.photos : p.colors.find((c) => c.photos.length)!.photos;
  const wished = ready && wishlist.includes(p.slug);
  const help = (site as { sizeHelp?: boolean }).sizeHelp !== false;
  const sizeOptions = [...sizes, ...(help ? [HELP_SIZE] : []), ...(site.measure ? [MEASURE_SIZE] : [])];
  const needSize = sizeOptions.length > 0;
  const sizeWord = pick(site.sizeWord);
  const sizeText = (s: string) => (SIZE_LABEL[s] ? pick(SIZE_LABEL[s]) : s);

  const pickColor = (id: string) => {
    setColor(id);
    setSlide(0);
    gallery.current?.scrollTo({ left: 0, top: 0, behavior: "smooth" });
  };
  const pickPart = (id: string) => {
    setPart(id);
    const next = p.parts.find((x) => x.id === id)?.sizes ?? p.sizes;
    setSize((s) => (s && (next.includes(s) || s === HELP_SIZE || s === MEASURE_SIZE) ? s : next.length === 1 ? next[0] : null));
  };

  useEffect(() => {
    const el = buyRef.current;
    if (!el || !("IntersectionObserver" in window)) return;
    const io = new IntersectionObserver(([e]) => setShowBar(!e.isIntersecting && e.boundingClientRect.top < 0), { threshold: 0 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle("is-locked", zoom !== null);
    if (zoom === null) return;
    const el = zoomRef.current;
    if (el) el.scrollLeft = zoom * el.clientWidth;
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setZoom(null);
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [zoom]);

  const onScroll = () => {
    const el = gallery.current;
    if (!el) return;
    setSlide(Math.round(el.scrollLeft / el.clientWidth));
  };

  /** salon: the «size» is the format (купівля / прокат / пошиття); not chosen yet → «Ще не вирішила» */
  const buy = (book = false) => {
    const size = sizeState ?? (needSize ? HELP_SIZE : null);
    if (size !== sizeState) setSize(size);
    if (hasParts && !piece) {
      p.parts.forEach((x, i) =>
        add({ slug: p.slug, part: x.id, price: x.price, size: size && (x.sizes.includes(size) || size === HELP_SIZE || size === MEASURE_SIZE) ? size : HELP_SIZE, color, photo: photos[0] }, i === p.parts.length - 1),
      );
    } else {
      add({ slug: p.slug, part: piece?.id ?? "", price: price ?? null, size: size ?? "", color, photo: photos[0] }, !book);
    }
    if (book) {
      router.push(lp("/checkout"));
      return;
    }
    setAdded(true);
    window.setTimeout(() => setAdded(false), 2200);
  };

  const opt = `${p.name}${piece ? ` (${piece.name})` : ""}${current.name ? `, ${current.name}` : ""}${size ? `, ${sizeWord.toLowerCase()}: ${sizeText(size)}` : ""}. ${site.url}${lp(`/product/${p.slug}`)}`;
  const waText = t(`Здравствуйте! Хочу записаться на примерку: ${opt}`, undefined, `Вітаю! Хочу записатися на примірку: ${opt}`);
  const copyChat = () => {
    if (!chatPrefill) navigator.clipboard?.writeText(waText).catch(() => {});
  };

  return (
    <div className="pdp">
      <div className="pdp-gallery">
        <div key={color} className="pdp-track" ref={gallery} onScroll={onScroll} aria-label={`${t("Фото", "Фото")}: ${p.name}`}>
          {photos.map((id, i) => (
            <button key={id} className="pdp-shot" onClick={() => setZoom(i)} aria-label={`${t("Увеличить фото", "Фотоны үлкейту")} ${i + 1}`}>
              <Image src={img(id)} alt={i === 0 ? p.name : ""} fill priority={i === 0} sizes="(max-width: 960px) 100vw, 30vw" quality={85} className="pdp-img" />
            </button>
          ))}
        </div>
        {photos.length > 1 && (
          <div className="pdp-dots" aria-hidden>
            {photos.map((id, i) => (
              <i key={id} className={i === slide ? "is-on" : ""} />
            ))}
          </div>
        )}
      </div>

      <div className="pdp-info">
        <div className="pdp-sticky">
          <nav className="crumbs" aria-label={t("Навигация", "Навигация")}>
            {crumbs.map((c, i) => (
              <span key={c.href}>
                {i > 0 && <i>/</i>}
                <Link href={c.href}>{c.label}</Link>
              </span>
            ))}
          </nav>
          <p className="pdp-brand">{p.fabric}</p>
          <h1 className="pdp-name">{p.name}</h1>
          <Price price={price} old={hasParts ? null : p.old} className="pdp-price" />
          {hasParts && !piece && <p className="pdp-note">{t("Цена за весь комплект. Каждую вещь можно взять отдельно.", "Бүкіл жиынтықтың бағасы. Әр затты бөлек алуға болады.")}</p>}

          <div id="opts">
            {hasParts && (
              <div className="pdp-opt">
                <p className="pdp-label">{t("Что берёте", "Не аласыз")}</p>
                <div className="pdp-parts" role="radiogroup" aria-label={t("Вещь из комплекта", "Жиынтықтағы зат")}>
                  {[{ id: SET, name: t("Весь комплект", "Бүкіл жиынтық"), price: setPrice }, ...p.parts].map((x) => (
                    <button key={x.id} role="radio" aria-checked={part === x.id} className={`part${part === x.id ? " is-on" : ""}`} onClick={() => pickPart(x.id)}>
                      <span>{x.name}</span>
                      <span>{money(x.price)}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="pdp-opt">
              <p className="pdp-label">
                {t("Цвет", "Түсі")}: <b>{current.name}</b>
                {p.colors.length > 1 && (
                  <span className="pdp-cnt">
                    {p.colors.length} {colorsWord(p.colors.length, lang)}
                  </span>
                )}
              </p>
              <div className="swatches" role="radiogroup" aria-label={t("Цвет", "Түсі")}>
                {p.colors.map((c) => (
                  <button key={c.id} role="radio" aria-checked={color === c.id} aria-label={c.name} title={c.name} className={`swatch${color === c.id ? " is-on" : ""}`} onClick={() => pickColor(c.id)} style={{ "--c": c.hex } as React.CSSProperties}>
                    <i />
                  </button>
                ))}
              </div>
            </div>

            {needSize && (
            <div className="pdp-opt">
              <p className="pdp-label">
                {sizeWord}
                {site.showSizeGuide && (
                  <Link href={lp("/info/sizes")} className="pdp-guide">
                    <IconRuler /> {t("Размерная сетка", "Өлшемдер кестесі")}
                  </Link>
                )}
              </p>
              <div className="pdp-sizes" role="radiogroup" aria-label={sizeWord}>
                {sizeOptions.map((s) => (
                  <button key={s} role="radio" aria-checked={size === s} className={`size${size === s ? " is-on" : ""}${SIZE_LABEL[s] && s !== "Стандарт" ? " is-help" : ""}`} onClick={() => setSize(s)}>
                    {sizeText(s)}
                  </button>
                ))}
              </div>
              {size === MEASURE_SIZE && C.pdp.measure && <p className="pdp-note">{pick(C.pdp.measure)}</p>}
              {!sizes.length && help && size !== MEASURE_SIZE && <p className="pdp-note">{pick(C.pdp.noSizes)}</p>}
            </div>
            )}
          </div>

          <div className="pdp-buy" ref={buyRef}>
            <button className="btn btn-dark btn-block pdp-book" onClick={() => buy(true)}>
              {t("Записаться на примерку", undefined, "Записатися на примірку")}
            </button>
            <button className={`btn btn-line btn-block${added ? " is-done" : ""}`} onClick={() => buy()}>
              {added ? (
                <>
                  <IconCheck /> {t("Добавлено в корзину", "Себетке қосылды")}
                </>
              ) : (
                t("Добавить в корзину", "Себетке қосу")
              )}
            </button>
            <button className={`btn btn-line btn-square${wished ? " is-on" : ""}`} aria-label={wished ? t("Убрать из избранного", "Таңдаулылардан алып тастау") : t("В избранное", "Таңдаулыларға қосу")} aria-pressed={wished} onClick={() => toggleWish(p.slug)}>
              <IconHeart filled={wished} />
            </button>
          </div>
          <div className="pdp-links">
            <a href={chatLink(waText)} target="_blank" rel="noopener noreferrer" onClick={copyChat}>
              <ChatIcon /> {t(`Заказать в ${chatName}`, `${chatName} арқылы тапсырыс беру`, `Замовити в ${chatName}`)}
            </a>
            <a href={p.source === site.instagram ? instagramUrl : postUrl(p.source)} target="_blank" rel="noopener noreferrer">
              <IconInstagram /> {pick(C.pdp.video)}
            </a>
          </div>

          <ul className="pdp-perks">
            {C.pdp.perks.map((x) => (
              <li key={x.ru}>{pick(x)}</li>
            ))}
          </ul>

          <p className="pdp-lead">{p.lead}</p>

          <div className="acc">
            <details open>
              <summary>{t("Детали", "Толығырақ")}</summary>
              <ul className="acc-list">
                <li>
                  {pick(site.facetWord)}: {p.fabric}
                </li>
                {p.sizes.length > 0 && (
                  <li>
                    {sizeWord}: {p.sizes.map(sizeText).join(", ")}
                  </li>
                )}
                {p.details.map((d) => (
                  <li key={d}>{d}</li>
                ))}
                {p.colors.length > 1 && (
                  <li>
                    {t("Цвета", "Түстері")}: {p.colors.map((c) => c.name.toLowerCase()).join(", ")}
                  </li>
                )}
                {hasParts && p.parts.map((x) => <li key={x.id}>{`${x.name}: ${money(x.price)}`}</li>)}
              </ul>
            </details>
            <details>
              <summary>{t("Доставка и оплата", "Жеткізу және төлем")}</summary>
              <p>
                {pick(C.pdp.delivery)}{" "}
                <Link href={lp("/info/delivery")}>{t("Подробнее", "Толығырақ")}</Link>
              </p>
            </details>
            <details>
              <summary>{pick(C.pdp.fitTitle)}</summary>
              <p>
                {pick(C.pdp.fit)}{" "}
                <Link href={lp("/info/rent")}>{t("Условия проката", undefined, "Умови прокату")}</Link>
              </p>
            </details>
          </div>
        </div>
      </div>

      <div className={`buybar${showBar ? " is-on" : ""}`} aria-hidden={!showBar}>
        <div className="buybar-info">
          <span>{p.name}</span>
          <span>{[price !== null ? money(price) : t("цену уточним", "бағасын нақтылаймыз"), current.name, size ? sizeText(size) : null].filter(Boolean).join(" · ")}</span>
        </div>
        <button className="btn btn-dark" onClick={() => buy(true)} tabIndex={showBar ? 0 : -1}>
          {t("Записаться", undefined, "Записатися")}
        </button>
      </div>

      {zoom !== null && (
        <div className="zoom" role="dialog" aria-modal="true" aria-label={t("Просмотр фото", "Фотоны қарау")}>
          <button className="zoom-x ico" aria-label={t("Закрыть", "Жабу")} onClick={() => setZoom(null)}>
            <IconClose />
          </button>
          <div className="zoom-track" ref={zoomRef}>
            {photos.map((id) => (
              <div key={id} className="zoom-item">
                <Image src={img(id)} alt="" fill sizes="100vw" quality={90} className="zoom-img-full" />
              </div>
            ))}
          </div>
          <p className="zoom-hint">
            {t("Листайте", "Парақтаңыз")} <IconArrow />
          </p>
        </div>
      )}
    </div>
  );
}
