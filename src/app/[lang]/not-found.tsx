"use client";

import Link from "next/link";
import { Wordmark } from "@/components/Brand";
import { useLang } from "@/lib/lang";

export default function NotFound() {
  const { t, lp } = useLang();
  return (
    <div className="nf wrap">
      <Wordmark className="nf-logo" />
      <p className="eyebrow">404</p>
      <h1 className="h-xl">{t("Страница не найдена", "Бет табылмады")}</h1>
      <p className="muted">{t("Возможно, ссылка изменилась. Загляните в каталог — там вся коллекция.", "Сілтеме өзгерген болуы мүмкін. Каталогқа кіріңіз — бүкіл коллекция сонда.")}</p>
      <div className="nf-ctas">
        <Link href={lp("/catalog?c=new")} className="btn btn-dark">
          {t("Новинки", "Жаңалықтар")}
        </Link>
        <Link href={lp("/catalog")} className="btn btn-line">
          {t("Каталог", "Каталог")}
        </Link>
      </div>
    </div>
  );
}
