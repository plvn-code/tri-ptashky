# «ТРИ ПТАШКИ» — весільний салон, Львів (Instagram @try_ptashky)

- Client: wedding salon «Три Пташки», Львів, вул. Івана Франка, 35, тел. 097 460 71 44, Direct; TikTok vm.tiktok.com/ZMNF6m4Lh.
  Пн–Пт 11–19, Сб–Нд 11–17, by appointment only. Wedding / evening & prom / bridesmaid dresses — купівля, прокат, пошиття,
  online tailoring with shipping. All facts: `research/facts.md` (bio + highlight «Важливо»).
- Brief 2026-12-11: premium, quality, **white**, in the style of **onebyone.ua + domino.ua**, **mobile first**.
- Ukrainian only, port **3096**, Chrome. Built by copying ~/Desktop/ensoleille (domino layout) → **do not run `_ig/sync.sh`**.
- It is a salon, not a shop: no prices/names/sizes are published → names are plain descriptions of the photo, price = «Ціна за
  запитом» (hidden on cards), `sizes` = format (Купівля / Прокат / Пошиття, `site.sizeWord` = «Формат»), `fabric` = silhouette
  (`site.facetWord` = «Силует»). The bag is the **fitting list** (hanger icon, `C.words` renames it); `/checkout` = booking form
  (salon day/time within opening hours or online tailoring, event date, contacts; works with an empty list) → `api/orders`
  → Telegram if configured, else text → Direct.
- Catalogue: `scripts/catalog.py` — 82 models (51 wedding, 18 evening, 13 bridesmaids). Photos = clean reel frames (reels
  without burnt-in captions) + story photos from highlights (`research/hl` via `research/hlget.py`, copied by `scripts/prep_hl.py`; raw photos deleted after the build — re-scrape with `~/Desktop/_ig/ptashky_hl.js` + `scrape.js`).
  `scripts/detext.py` (caption inpainting) was tried and rejected: patches are visible → never use captioned frames.
- Home (`src/app/[lang]/page.tsx` + `HOME` in content.ts): hero (весільні / випускний / дружки) → collections + silhouettes →
  wedding new-in → купівля/прокат/пошиття → reels (public/video) → prom rail → online tailoring → salon banner → advice.
- Palette: white + ivory (#f8f5f0), light ivory footer; Playfair 400 caps + Gill Sans (see font notes below).
- Live: https://tri-ptashky.vercel.app (user's own Vercel, team plvn — NOT vladgogal/ship.sh); redeploy `vercel deploy --prod --yes --scope plvn1`. GitHub plvn-code/tri-ptashky.
- Screenshots: `node ~/Desktop/_ig/cdpshot.mjs <url> <out.png> <width> [mobile=1]`.
- domino.ua fonts: Gill Sans Nova (paid) → system Gill Sans on Apple devices → Alegreya Sans; Playfair Display as is.
  `NEXT_PUBLIC_TYPEKIT_ID` (Adobe Fonts kit) switches on the real Gill Sans Nova.

# Client store built on the shared shop template

**Talk to the user in Russian.** The client section at the top of this file says who the client is, the languages and
the port. Read `docs/STATUS.md` first.

## How the site is put together
- Template source: `~/Desktop/_shoptpl` (white onebyone.ua style, from LAIMA/Brooklyn). Shared code is copied into a site
  with `~/Desktop/_ig/sync.sh <folder>` — it never touches the site's own files:
  `src/lib/site.ts` (facts, languages, currency, chat), `src/content.ts` (all brand copy), `scripts/catalog.py`,
  `src/data/`, `public/`, `src/app/site.css`, icons/OG image, `CLAUDE.md`, `docs/`. Fix shared bugs in the template, then sync.
- Languages: `site.langs` — first is the default (no URL prefix), the second (kz) lives under `/kz/…`.
  Texts are `{ ru, kz }`; `ru` is the **primary slot** (it holds Ukrainian on a Ukrainian site). Interface strings
  are Russian in code and go through `src/lib/ua.ts` on Ukrainian sites (`tr(lang, ru, kz, ua?)`).
- Orders: `/checkout` → `api/orders` → Telegram if `TELEGRAM_BOT_TOKEN`+`TELEGRAM_CHAT_ID`, otherwise the order text is
  sent to the brand's chat (`site.chat`: WhatsApp prefilled; Direct/Telegram/Viber — text copied, chat opened).
- Wordmark = text (`site.logoText`), or a traced PNG via `site.logo` (CSS mask).

## Commands
```bash
./scripts/restart.sh                          # build + restart preview on the port in .port
npm run lint && npx tsc --noEmit              # must stay clean
PY=~/Desktop/nudes/research/.venv/bin/python
$PY -I scripts/prep.py <name>                 # ~/Desktop/_ig/<name>.json → research/ (posts since 2026-09-01)
$PY -I scripts/fetch.py covers|<code>…        # photos → research/raw/<code>_<i>.jpg (CDN links expire in days → re-scrape)
$PY -I scripts/frames.py <code>…              # 10 frames per reel → research/raw/<code>_f0…f9.jpg
$PY -I scripts/covers.py <sheet> · rows.py <sheet> <code>…   # contact sheets → research/sheets
$PY -I scripts/build.py                       # catalog.py + raw → src/data/catalog.json + public/images/{p,ed}
$PY -I scripts/reels.py <code>[:start]…       # muted loops → public/video
$PY -I scripts/brand.py "WORD" "SUBLINE" ed1 ed2 ed3   # icon, apple-icon, OG image
```
`node_modules` → symlink to `~/Desktop/nudes/node_modules`. Raw frames are deleted after a build (low disk).

## Rules
- Only facts from the brand's Instagram (bio, captions, highlights). No invented prices, sizes, addresses, history.
- Cards are 2:3 (`RATIO` in catalog.py); avoid frames with two people or items on hangers when a worn shot exists.
- Never put state-driven classes on a `[data-reveal]` element. Check 390 px and 1440 px (and the second language).
