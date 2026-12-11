import { C } from "@/content";
import type { T2 } from "./i18n";

/** Delivery options and contact channels are brand-specific → src/content.ts */
export const DELIVERY = C.delivery;
export const CONTACT = C.contacts;

/** size options besides the real ones */
export const HELP_SIZE = "help";
export const MEASURE_SIZE = "measure";
export const SIZE_LABEL: Record<string, T2> = {
  [HELP_SIZE]: { ru: "Подберите мне", kz: "Таңдап беріңіз" },
  [MEASURE_SIZE]: { ru: "По моим меркам", kz: "Өз өлшемім бойынша" },
  Стандарт: { ru: "Стандарт", kz: "Стандарт" },
};
