import { tr, type Lang } from "./i18n";
import { site } from "./site";

/** 65 000 ₸ · 2 450 ₴ */
export const money = (n: number) => `${n.toLocaleString("ru-RU").replace(/\s|,/g, " ")} ${site.currency}`;
export const priceAsk = (lang: Lang) => tr(lang, "Цену уточняйте", "Бағасын нақтылаңыз");

/** Slavic plural: forms = [1, 2–4, 5+] */
function plural(n: number, forms: [string, string, string]) {
  const m10 = n % 10;
  const m100 = n % 100;
  return m10 === 1 && m100 !== 11 ? forms[0] : m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14) ? forms[1] : forms[2];
}

const FORMS: Record<"thing" | "item" | "model" | "color", { ru: [string, string, string]; ua: [string, string, string]; kz: string }> = {
  thing: { ru: ["вещь", "вещи", "вещей"], ua: ["річ", "речі", "речей"], kz: "зат" },
  item: { ru: ["товар", "товара", "товаров"], ua: ["товар", "товари", "товарів"], kz: "тауар" },
  model: { ru: ["модель", "модели", "моделей"], ua: ["модель", "моделі", "моделей"], kz: "модель" },
  color: { ru: ["цвет", "цвета", "цветов"], ua: ["колір", "кольори", "кольорів"], kz: "түс" },
};
function word(n: number, lang: Lang, k: keyof typeof FORMS) {
  const f = FORMS[k];
  return lang === "kz" ? f.kz : plural(n, lang === "ua" ? f.ua : f.ru);
}

/** 1 вещь / 2 вещи / 5 вещей (or товар/…) */
export const things = (n: number, lang: Lang) => `${n} ${word(n, lang, site.unit)}`;
/** 1 модель / 2 модели / 5 моделей */
export const models = (n: number, lang: Lang) => `${n} ${word(n, lang, site.unit === "item" ? "item" : "model")}`;
export const colorsWord = (n: number, lang: Lang) => word(n, lang, "color");
