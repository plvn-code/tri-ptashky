"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { img, type Card } from "@/lib/catalog";
import { colorsWord, things } from "@/lib/format";
import { useLang } from "@/lib/lang";
import { useStore } from "@/lib/store";
import { IconHeart } from "./Icons";
import { Price } from "./Price";

const MAX_DOTS = 5;

export function ProductCard({ card, priority = false, sizes = "(max-width: 760px) 50vw, 25vw" }: { card: Card; priority?: boolean; sizes?: string }) {
  const { wishlist, toggleWish, ready } = useStore();
  const { lang, t, lp } = useLang();
  const [peek, setPeek] = useState<string | null>(null);
  const href = lp(`/product/${card.slug}`);
  const wished = ready && wishlist.includes(card.slug);
  const kicker = card.pieces ? `${t("Образ", "Образ")} · ${things(card.pieces, lang)}` : card.fabric;

  return (
    <article className="card">
      <Link href={href} className="card-media" aria-label={card.name}>
        <Image src={img(card.photos[0])} alt={card.name} fill sizes={sizes} priority={priority} className="card-img" />
        {card.photos[1] && <Image src={img(card.photos[1])} alt="" fill sizes={sizes} className="card-img card-img-2" aria-hidden />}
        {peek && <Image key={peek} src={img(peek)} alt="" fill sizes={sizes} className="card-img card-img-peek" aria-hidden />}
        {(card.isNew || card.old) && (
          <span className="card-tags">
            {card.old ? <span className="tag tag-sale">−{Math.round((1 - (card.price ?? 0) / card.old) * 100)}%</span> : <span className="tag">New</span>}
          </span>
        )}
      </Link>
      <button className={`card-wish${wished ? " is-on" : ""}`} aria-label={wished ? t("Убрать из избранного", "Таңдаулылардан алып тастау") : t("В избранное", "Таңдаулыларға қосу")} aria-pressed={wished} onClick={() => toggleWish(card.slug)}>
        <IconHeart filled={wished} />
      </button>
      <div className="card-body">
        <p className="card-brand">{kicker}</p>
        <Link href={href} className="card-name">
          {card.name}
        </Link>
        <Price price={card.price} old={card.old} from={card.from} className="card-price" />
        {card.colors.length > 1 && (
          <span className="card-dots" onPointerLeave={() => setPeek(null)} aria-label={`${card.colors.length} ${colorsWord(card.colors.length, lang)}`}>
            {card.colors.slice(0, MAX_DOTS).map((c) => (
              <i key={c.name} title={c.name} style={{ "--c": c.hex } as React.CSSProperties} onPointerEnter={() => c.photo && setPeek(c.photo)} />
            ))}
          </span>
        )}
      </div>
    </article>
  );
}
