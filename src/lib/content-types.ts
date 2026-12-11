import type { T2 } from "./i18n";

export interface Slide {
  /** editorial photo ids (public/images/ed): phones show the first, desktop a triptych */
  frames: [string, string, string];
  kicker: T2;
  title: T2;
  href: string;
  cta: T2;
}
export interface ReelItem {
  src: string;
  poster: string;
  slug: string;
  name: T2;
}
export interface DeliveryOption {
  id: string;
  label: T2;
  hint: T2;
  place: T2;
  pickup?: boolean;
}
export interface InfoPage {
  title: T2;
  lead: T2;
  blocks: { h: T2; p: T2[] }[];
  table?: { title: T2; head: T2[]; rows: string[][] };
  note?: T2;
}

/** Everything brand-specific that the template shows. One file per site: src/content.ts */
export interface Content {
  /** optional overrides of interface strings, keyed by the Russian text in code (e.g. «Корзина» → «Заявка») */
  words?: Record<string, T2>;
  meta: { title: T2; description: T2; og: T2 };
  /** short line for the hero aria-label / h1 */
  h1: T2;
  notes: T2[];
  nav: { href: string; label: T2 }[];
  searchHint: T2;
  hero: Slide[];
  home: {
    fresh: { eyebrow: T2; title: T2; link: T2 };
    cats: { eyebrow: T2; title: T2 };
    edit?: { imgs: [string, string]; alt: T2; eyebrow: T2; title: T2; lead: T2; href: string; cta: T2 };
    rail2?: { cat: string; label: T2 };
    statement?: { eyebrow: T2; title: T2; sub?: T2; row?: T2[] };
    reels?: { title: T2; items: ReelItem[] };
    reviews?: { eyebrow: T2; title: T2; sign: T2; items: { text: string; lang: string }[] };
    shop: { img: string; alt: T2; eyebrow: T2; title: T2; facts: { dt: T2; dd: T2; href?: string }[]; link?: { href: string; label: T2 } };
  };
  footer: { ctaEyebrow: T2; ctaTitle: T2; ctaText: T2; tag: T2; sign: string; copy: string };
  catalogEyebrow: string;
  pdp: { perks: T2[]; delivery: T2; fitTitle: T2; fit: T2; video: T2; noSizes: T2; measure?: T2 };
  bag: { emptyText: T2; emptyLinks: { href: string; label: T2 }[]; note: T2 };
  checkout: {
    namePh: T2;
    cityPh: T2;
    phonePrefix: string;
    shipNote: T2;
    pickupNote: T2;
    commentHint: T2;
    commentPh: T2;
    payNote: T2;
    direct: T2;
    steps: T2[];
  };
  delivery: DeliveryOption[];
  contacts: { id: string; label: T2 }[];
  empty: T2;
  about: {
    hero: string;
    sub: T2;
    eyebrow: string;
    title: T2;
    text: T2;
    facts: { h: T2; p: T2 }[];
    mosaic: string[];
    description: T2;
  };
  info: Record<string, InfoPage>;
}
