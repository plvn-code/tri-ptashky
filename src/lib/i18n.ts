import { site } from "./site";
import { UA } from "./ua";
import { C } from "@/content";

/**
 * Languages come from site.langs: the first one is the default (no URL prefix, rewritten to /<lang>/… internally),
 * the second one (if any) lives under /<lang>/…  Supported: "ru" (Russian), "kz" (Kazakh), "ua" (Ukrainian).
 *
 * Texts are pairs { ru, kz }: `ru` is the PRIMARY slot (it holds Ukrainian on a Ukrainian site), `kz` the second
 * language. Interface strings of the template are written in Russian; on a Ukrainian site they are translated through
 * the UA dictionary (src/lib/ua.ts) — brand copy written in Ukrainian passes through unchanged.
 */
export type Lang = "ru" | "kz" | "ua";
export const LANGS = site.langs as readonly Lang[];
export const DEF: Lang = LANGS[0];
export const isLang = (s: string): s is Lang => (LANGS as readonly string[]).includes(s);
export const langOf = (s: string): Lang => (isLang(s) ? s : DEF);
export const MULTI = LANGS.length > 1;

export interface T2 {
  ru: string;
  kz?: string;
}

/** tr(lang, "по-русски / primary", "қазақша", "українською (optional override)") */
export function tr(lang: Lang, ru: string, kz?: string, ua?: string): string {
  const w = C.words?.[ru];
  if (w) return lang === "kz" ? (w.kz ?? w.ru) : w.ru;
  if (lang === "kz") return kz ?? ru;
  if (lang === "ua") return ua ?? UA[ru] ?? ru;
  return ru;
}
export const pick = (lang: Lang, t: T2 | undefined | null) => (t ? tr(lang, t.ru, t.kz) : "");

/** localized path: lp("kz", "/catalog?c=dresses") → "/kz/catalog?c=dresses" (the default language has no prefix) */
export function lp(lang: Lang, path: string) {
  if (lang === DEF) return path;
  if (path === "/") return `/${lang}`;
  return path.startsWith("/?") ? `/${lang}${path.slice(1)}` : `/${lang}${path}`;
}

/** strip the second-language prefix from a visible URL path */
export function basePath(path: string) {
  for (const l of LANGS.slice(1)) {
    if (path === `/${l}`) return "/";
    if (path.startsWith(`/${l}/`)) return path.slice(l.length + 1);
  }
  return path;
}

export const LANG_LABEL: Record<Lang, { short: string; full: string; html: string; og: string; locale: string }> = {
  ru: { short: "РУС", full: "Русский", html: "ru", og: site.country === "UA" ? "ru_UA" : "ru_KZ", locale: "ru" },
  kz: { short: "ҚАЗ", full: "Қазақша", html: "kk", og: "kk_KZ", locale: "kk" },
  ua: { short: "УКР", full: "Українська", html: "uk", og: "uk_UA", locale: "uk" },
};
