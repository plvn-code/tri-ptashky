# «Три Пташки» — status

## Done (2026-12-11)
- Next.js site on :3096 in the domino.ua layout with onebyone calm, white + ivory, mobile first (390 px and 1440 px checked).
- Catalogue from Instagram @try_ptashky: **82 models** — весільні (51), вечірні та випускні (18), сукні для дружок (13);
  filters by silhouette (пишний / А-силует / рибка / міді) and format (купівля / прокат / пошиття).
- Fitting list + booking form `/checkout` (day/time inside salon hours or online tailoring, event date, contacts) → text to
  Direct (Telegram bot not set up yet). Product page: «Записатися на примірку» + «Додати до примірки».
- Pages: home, catalogue, product, about, booking, info: запис на примірку (rules + hours), прокат (terms from «Важливо»),
  пошиття, послуги та аксесуари, поради нареченій, онлайн-пошиття, контакти. Favicon «Т», link preview.
- Reels: 4 muted loops of fittings in the salon (public/video).

## Not done yet
- Live 2026-12-11: https://tri-ptashky.vercel.app — Vercel on the user's OWN account (team plvn, default CLI login, not vladgogal), project tri-ptashky; GitHub https://github.com/plvn-code/tri-ptashky (public). Redeploy: `vercel deploy --prod --yes --scope plvn1` (no Git auto-deploy). noindex until the real domain (`NEXT_PUBLIC_ALLOW_INDEXING=true`).

## Questions for the client
1. Logo — we set «ТРИ ПТАШКИ» in Playfair Display capitals. Send the logo file if there is one.
2. Prices: show «від … ₴» for purchase / rent / tailoring (per model or per category)? Now «Ціна за запитом».
3. Model names / articles (if the salon has them) — now descriptive names.
4. Size range of the salon and which models are in stock vs. to order.
5. Telegram for booking notifications (bot token + chat) — then bookings arrive instantly instead of via Direct.
6. Viber / Telegram contacts, if they want them on the site.
7. Studio photos of dresses on a plain background would make the catalogue even closer to domino.ua / onebyone.
8. Accessories (фати, рукавички, шубки…) — photos and prices if they want a catalogue section.
