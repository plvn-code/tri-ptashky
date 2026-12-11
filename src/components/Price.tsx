"use client";

import { money, priceAsk } from "@/lib/format";
import { useLang } from "@/lib/lang";
import { tr } from "@/lib/i18n";

/** price (₸) · «от» for a set sold by pieces · «Цену уточняйте» when the caption has no price */
export function Price({ price, old = null, from = false, className = "" }: { price: number | null; old?: number | null; from?: boolean; className?: string }) {
  const { lang } = useLang();
  if (price === null) return <span className={`price is-ask ${className}`}>{priceAsk(lang)}</span>;
  return (
    <span className={`price ${className}`}>
      <span className={`price-now${old ? " is-sale" : ""}`}>{from ? (lang === "kz" ? `${money(price)}-ден бастап` : tr(lang, `от ${money(price)}`, undefined, `від ${money(price)}`)) : money(price)}</span>
      {old && old > price && <s className="price-old">{money(old)}</s>}
    </span>
  );
}
