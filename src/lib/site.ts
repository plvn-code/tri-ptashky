/**
 * Salon facts — from Instagram @try_ptashky («ВЕСІЛЬНИЙ САЛОН «ТРИ ПТАШКИ»🕊», 24K followers, «Свадебный салон»).
 * Bio: «Працюємо за попереднім записом · Плаття для наречених і дружок · Вечірні плаття · Індивідуальне пошиття ·
 * У нас ти відчуєш свою сукню · (097) 460 71 44 · вул. I. Franka 35, Lviv». Highlight «Важливо»: Пн–Пт 11:00–19:00,
 * Сб–Нд 11:00–17:00, запис за телефоном 097 460 71 44 або у Direct. No Telegram/Viber/WhatsApp published.
 */
export type Chat = "whatsapp" | "telegram" | "direct" | "viber";

export const site = {
  name: "Три Пташки",
  full: "Весільний салон «Три Пташки» — Львів",
  logoText: "ТРИ ПТАШКИ",
  logo: "" as string,
  langs: ["ua"] as const,
  country: "UA" as "KZ" | "UA",
  currency: "₴",
  phone: "097 460 71 44" as string,
  phoneHref: "tel:+380974607144" as string,
  phone2: "" as string,
  chat: "direct" as Chat,
  whatsapp: "" as string,
  telegram: "" as string,
  instagram: "try_ptashky",
  tiktok: "https://vm.tiktok.com/ZMNF6m4Lh/",
  city: { ru: "Львів" },
  address: { ru: "Львів, вул. Івана Франка, 35" } as { ru: string; kz?: string },
  hours: { ru: "Пн–Пт 11:00–19:00 · Сб–Нд 11:00–17:00" } as { ru: string; kz?: string },
  mapUrl: "https://www.google.com/maps/search/?api=1&query=%D0%9B%D1%8C%D0%B2%D1%96%D0%B2%2C+%D0%B2%D1%83%D0%BB.+%D0%86%D0%B2%D0%B0%D0%BD%D0%B0+%D0%A4%D1%80%D0%B0%D0%BD%D0%BA%D0%B0%2C+35" as string,
  measure: false,
  sizeHelp: true,
  sizeWord: { ru: "Формат" } as { ru: string; kz?: string },
  facetWord: { ru: "Силует" } as { ru: string; kz?: string },
  unit: "model" as "thing" | "item" | "model",
  showSizeGuide: false,
  url: process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3096",
};

export const instagramUrl = `https://www.instagram.com/${site.instagram}/`;
export const directUrl = `https://ig.me/m/${site.instagram}`;
export const whatsappUrl = site.whatsapp ? `https://wa.me/${site.whatsapp}` : "";
export const telegramUrl = site.telegram ? `https://t.me/${site.telegram}` : "";
export const viberUrl = site.phoneHref ? `viber://chat?number=${encodeURIComponent(site.phoneHref.replace("tel:", ""))}` : "";

/** the main chat link; WhatsApp can carry a prefilled text, the others open the chat (the text is copied first) */
export const chatUrl = site.chat === "whatsapp" ? whatsappUrl : site.chat === "telegram" ? telegramUrl : site.chat === "viber" ? viberUrl : directUrl;
export const chatName = site.chat === "whatsapp" ? "WhatsApp" : site.chat === "telegram" ? "Telegram" : site.chat === "viber" ? "Viber" : "Direct";
export const chatPrefill = site.chat === "whatsapp";
export const chatLink = (text: string) => (chatPrefill ? `${whatsappUrl}?text=${encodeURIComponent(text)}` : chatUrl);
