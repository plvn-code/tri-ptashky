"use client";

import Link from "next/link";
import { ProductCard } from "@/components/ProductCard";
import type { Card } from "@/lib/catalog";
import { useLang } from "@/lib/lang";
import { useStore } from "@/lib/store";

export function WishlistGrid({ cards }: { cards: Card[] }) {
  const { wishlist, ready } = useStore();
  const { t, lp } = useLang();
  if (!ready) return null;
  const list = cards.filter((c) => wishlist.includes(c.slug));
  if (list.length === 0)
    return (
      <div className="empty">
        <p className="h-s">{t("В избранном пока пусто", "Таңдаулыларда әзірге бос")}</p>
        <p className="muted">{t("Нажмите ♡ на карточке, чтобы сохранить модель здесь.", "Модельді осында сақтау үшін карточкадағы ♡ белгісін басыңыз.")}</p>
        <Link href={lp("/catalog")} className="btn btn-dark">
          {t("В каталог", "Каталогқа")}
        </Link>
      </div>
    );
  return (
    <div className="grid">
      {list.map((c) => (
        <ProductCard key={c.slug} card={c} />
      ))}
    </div>
  );
}
