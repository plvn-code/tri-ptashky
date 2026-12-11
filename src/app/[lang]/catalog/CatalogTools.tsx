"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { SORTS, type Query } from "@/lib/catalog";
import { IconClose } from "@/components/Icons";
import { useLang } from "@/lib/lang";

export function CatalogTools({ q, sizes, fabrics }: { q: Query; sizes: string[]; fabrics: { id: string; name: string }[] }) {
  const { t, lp, pick } = useLang();
  const [open, setOpen] = useState(false);
  const [cols, setCols] = useState<1 | 2>(2);
  // the sheet lives in <body>: the sticky bar has backdrop-filter, which would trap position:fixed
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  useEffect(() => {
    document.querySelector("[data-grid]")?.setAttribute("data-cols", String(cols));
  }, [cols]);

  // keep the active chip visible on phones (the chip row scrolls sideways)
  useEffect(() => {
    const el = document.querySelector<HTMLElement>(".chips .is-on");
    const row = el?.parentElement;
    if (el && row) row.scrollLeft = el.offsetLeft - row.offsetLeft - (row.clientWidth - el.offsetWidth) / 2;
  }, [q.c]);

  useEffect(() => {
    document.documentElement.classList.toggle("is-locked", open);
    return () => document.documentElement.classList.remove("is-locked");
  }, [open]);

  const link = (patch: Partial<Query>) => {
    const next = { ...q, ...patch };
    const p = new URLSearchParams();
    (Object.keys(next) as (keyof Query)[]).forEach((k) => next[k] && p.set(k, next[k]!));
    const s = p.toString();
    return lp(`/catalog${s ? `?${s}` : ""}`);
  };
  const active = [q.size, q.fabric, q.sort].filter(Boolean).length;
  const sortName = pick(SORTS.find((s) => s.id === (q.sort ?? ""))?.name);

  return (
    <div className="tools wrap">
      <button className="tools-btn" onClick={() => setOpen(true)} aria-haspopup="dialog">
        {t("Фильтры", "Сүзгілер")}
        {active > 0 && <sup>{active}</sup>}
      </button>
      <span className="tools-sort">{SORTS.length > 1 ? sortName : ""}</span>
      <div className="tools-cols" role="group" aria-label={t("Вид сетки", "Тор түрі")}>
        <button className={cols === 1 ? "is-on" : ""} aria-label={t("Одна колонка", "Бір баған")} aria-pressed={cols === 1} onClick={() => setCols(1)}>
          <i />
        </button>
        <button className={cols === 2 ? "is-on" : ""} aria-label={t("Две колонки", "Екі баған")} aria-pressed={cols === 2} onClick={() => setCols(2)}>
          <i />
          <i />
        </button>
      </div>

      {mounted &&
        createPortal(
          <div className={`sheet${open ? " is-open" : ""}`} aria-hidden={!open} inert={!open}>
            <button className="sheet-scrim" tabIndex={-1} aria-label={t("Закрыть", "Жабу")} onClick={() => setOpen(false)} />
            <div className="sheet-panel" role="dialog" aria-modal="true" aria-label={t("Фильтры", "Сүзгілер")}>
              <div className="drawer-head">
                <p className="eyebrow">{t("Фильтры", "Сүзгілер")}</p>
                <button className="ico" aria-label={t("Закрыть", "Жабу")} onClick={() => setOpen(false)}>
                  <IconClose />
                </button>
              </div>
              <div className="sheet-body" onClick={(e) => (e.target as HTMLElement).closest("a") && setOpen(false)}>
                {SORTS.length > 1 && (
                <fieldset>
                  <legend>{t("Сортировка", "Сұрыптау")}</legend>
                  <div className="opt-col">
                    {SORTS.map((s) => (
                      <Link key={s.id} href={link({ sort: s.id || undefined })} className={`opt-line${(q.sort ?? "") === s.id ? " is-on" : ""}`}>
                        {pick(s.name)}
                      </Link>
                    ))}
                  </div>
                </fieldset>
                )}
                {sizes.length > 0 && (
                  <fieldset>
                    <legend>{t("Размер", "Өлшем")}</legend>
                    <div className="opt-row">
                      {sizes.map((s) => (
                        <Link key={s} href={link({ size: q.size === s ? undefined : s })} className={`opt${q.size === s ? " is-on" : ""}`}>
                          {s}
                        </Link>
                      ))}
                    </div>
                  </fieldset>
                )}
                {fabrics.length > 1 && (
                  <fieldset>
                    <legend>{t("Ткань", "Мата")}</legend>
                    <div className="opt-row">
                      {fabrics.map((f) => (
                        <Link key={f.id} href={link({ fabric: q.fabric === f.id ? undefined : f.id })} className={`opt${q.fabric === f.id ? " is-on" : ""}`}>
                          {f.name}
                        </Link>
                      ))}
                    </div>
                  </fieldset>
                )}
              </div>
              <div className="sheet-foot">
                <Link href={link({ size: undefined, fabric: undefined, sort: undefined })} className="btn btn-line" onClick={() => setOpen(false)}>
                  {t("Сбросить", "Тазалау")}
                </Link>
                <button className="btn btn-dark" onClick={() => setOpen(false)}>
                  {t("Показать", "Көрсету")}
                </button>
              </div>
            </div>
          </div>,
          document.body,
        )}
    </div>
  );
}
