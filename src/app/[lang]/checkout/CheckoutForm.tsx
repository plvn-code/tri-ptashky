"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { img } from "@/lib/catalog";
import { models } from "@/lib/format";
import { useLang } from "@/lib/lang";
import { CONTACT, DELIVERY } from "@/lib/order";
import { chatLink, chatName, chatPrefill, chatUrl, site } from "@/lib/site";
import { C } from "@/content";
import { ChatIcon } from "@/components/Contact";
import { useStore, type PlacedOrder } from "@/lib/store";
import { lineText } from "@/components/BagDrawer";
import { IconCheck, IconClose, IconCopy, IconPhone } from "@/components/Icons";

/** Fitting booking: the dresses from the fitting list (optional) + day, time, event date, contacts → /api/orders. */

/** salon hours (highlight «Важливо»): Mon–Fri 11–19, Sat–Sun 11–17; a fitting takes ~1 hour */
const slots = (date: string) => {
  const day = date ? new Date(`${date}T12:00:00`).getDay() : 1;
  const last = day === 0 || day === 6 ? 16 : 18;
  return Array.from({ length: last - 11 + 1 }, (_, i) => `${11 + i}:00`);
};
const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

export function CheckoutForm() {
  const { bag, count, ready, contact, saveContact, clearBag, setLastOrder, remove } = useStore();
  const { lang, t, lp, pick } = useLang();
  const [f, setF] = useState({ name: "", phone: C.checkout.phonePrefix, messenger: "", city: "", address: "", date: "", time: "", event: "", comment: "", website: "" });
  const [visit, setVisit] = useState(DELIVERY[0].id);
  const [via, setVia] = useState(CONTACT[0].id);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<(PlacedOrder & { text?: string }) | null>(null);
  const [copied, setCopied] = useState(false);
  const [today, setToday] = useState("");

  useEffect(() => {
    setToday(iso(new Date()));
  }, []);
  useEffect(() => {
    if (contact) setF((v) => ({ ...v, name: contact.name, phone: contact.phone, messenger: contact.messenger, city: contact.city }));
  }, [contact]);

  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => setF((v) => ({ ...v, [k]: e.target.value }));
  const d = DELIVERY.find((x) => x.id === visit)!;
  const times = useMemo(() => slots(f.date), [f.date]);
  useEffect(() => {
    if (f.time && !times.includes(f.time)) setF((v) => ({ ...v, time: "" }));
  }, [times, f.time]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSending(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lang,
          customer: {
            name: f.name,
            phone: f.phone,
            messenger: f.messenger,
            city: d.pickup ? "" : f.city,
            address: d.pickup ? "" : f.address,
            date: d.pickup ? f.date : "",
            time: d.pickup ? f.time : "",
            event: f.event,
            comment: f.comment,
          },
          delivery: visit,
          contact: via,
          website: f.website,
          lines: bag.map((l) => ({ slug: l.slug, part: l.part, size: l.size, color: l.color, qty: 1 })),
        }),
      });
      const data = (await res.json().catch(() => null)) as { ok?: boolean; id?: string; count?: number; error?: string; direct?: boolean; text?: string } | null;
      if (!res.ok || !data?.ok || !data.id) throw new Error(data?.error || t("Не удалось отправить. Попробуйте ещё раз.", undefined, "Не вдалося надіслати запит. Спробуйте ще раз або зателефонуйте нам."));
      const order = { id: data.id, date: new Date().toISOString(), count: data.count ?? count };
      saveContact({ name: f.name, phone: f.phone, messenger: f.messenger, city: f.city, address: "" });
      setLastOrder(order);
      clearBag();
      setDone({ ...order, text: data.direct ? data.text : undefined });
      window.scrollTo({ top: 0 });
    } catch (err) {
      setError(err instanceof Error ? err.message : t("Ошибка сети", undefined, "Помилка мережі"));
    } finally {
      setSending(false);
    }
  };

  const copy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  if (done) {
    return (
      <div className="thanks wrap">
        <span className="thanks-ico">
          <IconCheck />
        </span>
        <p className="eyebrow">
          {t("Заявка", undefined, "Запит")} {done.id}
        </p>
        <h1 className="h-xl">{done.text ? t("Почти готово", undefined, "Майже готово") : t("Спасибо!", undefined, "Дякуємо!")}</h1>
        {done.text ? (
          <>
            <p className="thanks-text">{pick(C.checkout.direct)}</p>
            <pre className="thanks-order">{done.text}</pre>
            <div className="thanks-ctas">
              <a href={chatLink(done.text)} target="_blank" rel="noopener noreferrer" className="btn btn-dark" onClick={() => !chatPrefill && copy(done.text!)}>
                <ChatIcon /> {t(`Отправить в ${chatName}`, undefined, `Надіслати в ${chatName}`)}
              </a>
              <button className="btn btn-line" onClick={() => copy(done.text!)}>
                {copied ? <IconCheck /> : <IconCopy />} {copied ? t("Скопировано", undefined, "Скопійовано") : t("Скопировать", undefined, "Скопіювати")}
              </button>
              <a href={site.phoneHref} className="btn btn-line">
                <IconPhone /> {site.phone}
              </a>
            </div>
          </>
        ) : (
          <>
            <p className="thanks-text">{t("Мы получили заявку и скоро свяжемся с вами.", undefined, "Ми отримали ваш запит і скоро звʼяжемося, щоб підтвердити день і час примірки.")}</p>
            <div className="thanks-ctas">
              <Link href={lp("/catalog")} className="btn btn-dark">
                {t("В каталог", undefined, "До каталогу")}
              </Link>
              <a href={chatUrl} target="_blank" rel="noopener noreferrer" className="btn btn-line">
                <ChatIcon /> {chatName}
              </a>
            </div>
          </>
        )}
        <ul className="thanks-steps">
          {C.checkout.steps.map((x) => (
            <li key={x.ru}>{pick(x)}</li>
          ))}
        </ul>
      </div>
    );
  }

  return (
    <form className="co wrap" onSubmit={submit}>
      <div className="co-main">
        <header className="co-head">
          <p className="eyebrow">{t("Салон", undefined, "Весільний салон «Три Пташки»")}</p>
          <h1 className="h-xl">{t("Запись на примерку", undefined, "Запис на примірку")}</h1>
          <p className="muted">{pick(C.checkout.payNote)}</p>
        </header>

        <fieldset className="co-block">
          <legend>{t("Формат", undefined, "Як вам зручно")}</legend>
          <div className="seg seg-col" role="radiogroup" aria-label={t("Формат", undefined, "Формат")}>
            {DELIVERY.map((x) => (
              <button type="button" key={x.id} role="radio" aria-checked={visit === x.id} className={visit === x.id ? "is-on" : ""} onClick={() => setVisit(x.id)}>
                {pick(x.label)}
              </button>
            ))}
          </div>
          <p className="muted small">{d.pickup ? pick(C.checkout.pickupNote) : pick(C.checkout.shipNote)}</p>
          {d.pickup ? (
            <div className="co-row">
              <label className="field">
                <span>{t("Желаемый день", undefined, "Бажаний день")}</span>
                <input required type="date" min={today || undefined} value={f.date} onChange={set("date")} />
              </label>
              <label className="field">
                <span>{t("Время", undefined, "Час")}</span>
                <select value={f.time} onChange={set("time")}>
                  <option value="">{t("Любое", undefined, "Будь-який")}</option>
                  {times.map((x) => (
                    <option key={x} value={x}>
                      {x}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          ) : (
            <div className="co-row">
              <label className="field">
                <span>{t("Город", undefined, "Місто")}</span>
                <input required minLength={2} autoComplete="address-level2" value={f.city} onChange={set("city")} placeholder={pick(C.checkout.cityPh)} />
              </label>
              <label className="field">
                <span>{pick(d.hint)}</span>
                <input autoComplete="country-name" value={f.address} onChange={set("address")} placeholder={pick(d.place)} />
              </label>
            </div>
          )}
          <label className="field">
            <span>{t("Дата свадьбы или события", undefined, "Дата весілля чи події — необовʼязково")}</span>
            <input type="date" min={today || undefined} value={f.event} onChange={set("event")} />
          </label>
        </fieldset>

        <fieldset className="co-block">
          <legend>{t("Контакты", undefined, "Контакти")}</legend>
          <label className="field">
            <span>{t("Имя", undefined, "Імʼя")}</span>
            <input required minLength={2} autoComplete="name" value={f.name} onChange={set("name")} placeholder={pick(C.checkout.namePh)} />
          </label>
          <label className="field">
            <span>{t("Телефон", undefined, "Телефон")}</span>
            <input required type="tel" inputMode="tel" autoComplete="tel" pattern="[\d\s\+\(\)\-]{9,20}" value={f.phone} onChange={set("phone")} />
          </label>
          <div className="field">
            <span>{t("Как с вами связаться", undefined, "Як із вами звʼязатися")}</span>
            <div className="seg" role="radiogroup" aria-label={t("Способ связи", undefined, "Спосіб звʼязку")}>
              {CONTACT.map((c) => (
                <button type="button" key={c.id} role="radio" aria-checked={via === c.id} className={via === c.id ? "is-on" : ""} onClick={() => setVia(c.id)}>
                  {pick(c.label)}
                </button>
              ))}
            </div>
          </div>
          {(via === "telegram" || via === "instagram") && (
            <label className="field">
              <span>{via === "instagram" ? t("Ваш ник в Instagram", undefined, "Ваш нік в Instagram") : t("Ник или номер в Telegram", undefined, "Нік або номер у Telegram")}</span>
              <input autoComplete="off" value={f.messenger} onChange={set("messenger")} placeholder="@username" />
            </label>
          )}
          <label className="field">
            <span>{pick(C.checkout.commentHint)}</span>
            <textarea rows={3} value={f.comment} onChange={set("comment")} placeholder={pick(C.checkout.commentPh)} maxLength={600} />
          </label>
          <label className="hp" aria-hidden>
            Website
            <input tabIndex={-1} autoComplete="off" value={f.website} onChange={set("website")} />
          </label>
        </fieldset>
      </div>

      <aside className="co-side">
        <div className="co-sum">
          <p className="eyebrow">
            {t("Хочу примерить", undefined, "Хочу приміряти")}
            {count > 0 && ` · ${models(count, lang)}`}
          </p>
          {ready && bag.length > 0 ? (
            <ul className="co-lines">
              {bag.map((l) => {
                const x = lineText(l, lang);
                return (
                  <li key={l.key}>
                    <div className="co-img">
                      <Image src={img(l.photo)} alt="" fill sizes="64px" />
                    </div>
                    <div>
                      <p className="co-name">{x.name}</p>
                      <p className="muted small">{x.size}</p>
                    </div>
                    <button type="button" className="line-x" aria-label={`${t("Удалить", undefined, "Прибрати")} ${x.name}`} onClick={() => remove(l.key)}>
                      <IconClose />
                    </button>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="muted small co-none">
              {t("", undefined, "Можна записатися і без вибору — консультант підбере моделі під ваші побажання. Або")}{" "}
              <Link href={lp("/catalog?c=wedding")}>{t("выберите платья", undefined, "оберіть сукні в каталозі")}</Link>.
            </p>
          )}
          {error && (
            <p className="form-error" role="alert">
              {error}
            </p>
          )}
          <button className="btn btn-dark btn-block" disabled={sending || !ready}>
            {sending ? t("Отправляем…", undefined, "Надсилаємо…") : t("Записаться", undefined, "Записатися на примірку")}
          </button>
          <p className="muted small">{pick(C.bag.note)}</p>
          <a href={site.phoneHref} className="co-call">
            <IconPhone /> {site.phone}
          </a>
        </div>
      </aside>
    </form>
  );
}
