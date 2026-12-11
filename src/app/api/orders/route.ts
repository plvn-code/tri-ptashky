import { NextResponse } from "next/server";
import { getRaw } from "@/lib/catalog";
import { langOf, pick, tr } from "@/lib/i18n";
import { site } from "@/lib/site";
import { tgConfigured, notifyManagers } from "@/lib/telegram";
import { CONTACT, DELIVERY, SIZE_LABEL } from "@/lib/order";

/**
 * Fitting bookings → the salon's Telegram (bot TELEGRAM_BOT_TOKEN → chat TELEGRAM_CHAT_ID).
 * Without the bot the order text is returned with `direct: true` and the customer sends it to
 * the brand's chat (site.chat — how they take orders today) — no order is lost silently.
 * Lines are matched by product slug; prices come from the catalogue, never from the client.
 */

const hits = new Map<string, number[]>();
function limited(ip: string) {
  const now = Date.now();
  const list = (hits.get(ip) ?? []).filter((t) => now - t < 10 * 60_000);
  list.push(now);
  hits.set(ip, list);
  return list.length > 6;
}

const str = (v: unknown, n = 120) => String(v ?? "").trim().slice(0, n);
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (limited(ip)) return NextResponse.json({ ok: false, error: "Too many attempts · Слишком много попыток · Забагато спроб" }, { status: 429 });

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "bad json" }, { status: 400 });
  }
  if (str(body.website)) return NextResponse.json({ ok: true, id: "LM-0" }); // honeypot

  const c = (body.customer ?? {}) as Record<string, unknown>;
  const name = str(c.name, 80);
  const phone = str(c.phone, 24);
  const phoneDigits = phone.replace(/\D/g, "");
  const messenger = str(c.messenger, 60).replace(/^@/, "");
  const city = str(c.city, 80);
  const country = str(c.address, 80);
  const date = /^\d{4}-\d{2}-\d{2}$/.test(str(c.date, 10)) ? str(c.date, 10) : "";
  const time = /^\d{1,2}:\d{2}$/.test(str(c.time, 5)) ? str(c.time, 5) : "";
  const event = /^\d{4}-\d{2}-\d{2}$/.test(str(c.event, 10)) ? str(c.event, 10) : "";
  const comment = str(c.comment, 600);
  const visit = DELIVERY.find((d) => d.id === str(body.delivery));
  const lang = langOf(str(body.lang));
  const T = (ru: string, kz?: string, ua?: string) => tr(lang, ru, kz, ua);
  const contact = CONTACT.find((x) => x.id === str(body.contact)) ?? CONTACT[0];

  const raw = Array.isArray(body.lines) ? body.lines.slice(0, 20) : [];
  const lines = raw
    .map((l: Record<string, unknown>) => {
      const p = getRaw(str(l.slug, 80));
      if (!p) return null;
      const want = str(l.size, 20);
      const format = p.sizes.includes(want) || SIZE_LABEL[want] ? want : "";
      return { p, format };
    })
    .filter((x): x is NonNullable<typeof x> => Boolean(x));

  const errors: string[] = [];
  if (name.length < 2) errors.push(T("имя", undefined, "імʼя"));
  if (phoneDigits.length < 10 || phoneDigits.length > 15) errors.push(T("телефон", undefined, "телефон"));
  if (!visit || (visit.pickup && !date) || (!visit.pickup && city.length < 2)) errors.push(T("дата или город", undefined, "дата примірки або місто"));
  if (errors.length) return NextResponse.json({ ok: false, error: `${T("Проверьте", undefined, "Перевірте")}: ${errors.join(", ")}` }, { status: 422 });

  const id = `TP-${Date.now().toString(36).toUpperCase().slice(-6)}`;
  const count = lines.length;
  const fmt = (x: string) => (SIZE_LABEL[x] ? pick(lang, SIZE_LABEL[x]) : x);
  const day = (x: string) => x.split("-").reverse().join(".");
  const url = (slug: string) => `${site.url}/product/${slug}`;

  // plain text — goes to Telegram (escaped) or is sent by the customer to the salon's Direct
  const plain = [
    T(`Заявка ${id} на примерку — сайт ${site.name}`, undefined, `Запис ${id} на примірку — сайт «${site.name}»`),
    "",
    visit!.pickup
      ? `${T("Примерка в салоне", undefined, "Примірка в салоні")}: ${day(date)}${time ? `, ${time}` : `, ${T("время любое", undefined, "час будь-який")}`}`
      : `${pick(lang, visit!.label)}: ${[city, country].filter(Boolean).join(", ")}`,
    event ? `${T("Дата события", undefined, "Дата весілля / події")}: ${day(event)}` : null,
    "",
    ...(lines.length
      ? [T("Хочу примерить:", undefined, "Хочу приміряти:"), ...lines.map((l) => `• ${pick(lang, l.p.name)}${l.format ? ` — ${fmt(l.format).toLowerCase()}` : ""}\n  ${url(l.p.slug)}`)]
      : [T("Платья подобрать на консультации", undefined, "Сукні — підібрати на консультації")]),
    "",
    `${T("Имя", undefined, "Імʼя")}: ${name}`,
    `${T("Телефон", undefined, "Телефон")}: ${phone}`,
    messenger ? `${pick(lang, contact.label)}: ${messenger}` : `${T("Связь", undefined, "Звʼязок")}: ${pick(lang, contact.label)}`,
    comment ? `${T("Комментарий", undefined, "Коментар")}: ${comment}` : null,
  ]
    .filter((x) => x !== null)
    .join("\n");

  if (!tgConfigured()) return NextResponse.json({ ok: true, direct: true, id, count, text: plain });

  const html = [`🕊 <b>${T("Новая запись", undefined, "Новий запис на примірку")} ${id}</b>`, "", esc(plain.split("\n").slice(2).join("\n")), "", T("Подтвердите день и время.", undefined, "Підтвердіть день і час.")].join("\n");
  const tgUser = contact.id === "telegram" && /^[A-Za-z0-9_]{4,32}$/.test(messenger) ? messenger : "";
  try {
    await notifyManagers(html, {
      parse_mode: "HTML",
      disable_web_page_preview: true,
      ...(tgUser ? { reply_markup: { inline_keyboard: [[{ text: `✉️ @${tgUser}`, url: `https://t.me/${tgUser}` }]] } } : {}),
    });
  } catch (e) {
    console.error("[orders] telegram failed", e);
    return NextResponse.json({ ok: true, direct: true, id, count, text: plain });
  }
  return NextResponse.json({ ok: true, id, count });
}
