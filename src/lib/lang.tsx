"use client";

import { createContext, useContext } from "react";
import { DEF, lp as lpath, pick as pk, tr as trans, type Lang, type T2 } from "./i18n";

const Ctx = createContext<Lang>(DEF);

export function LangProvider({ lang, children }: { lang: Lang; children: React.ReactNode }) {
  return <Ctx.Provider value={lang}>{children}</Ctx.Provider>;
}

/** client components: const { lang, t, lp, pick } = useLang(); t("рус", "қаз"); lp("/catalog"); pick({ ru, kz }) */
export function useLang() {
  const lang = useContext(Ctx);
  return {
    lang,
    t: (ru: string, kz?: string, ua?: string) => trans(lang, ru, kz, ua),
    lp: (p: string) => lpath(lang, p),
    pick: (x: T2 | undefined | null) => pk(lang, x),
  };
}
