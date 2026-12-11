import { chatName, chatUrl, site } from "@/lib/site";
import { IconDirect, IconPhone, IconTelegram, IconWhatsapp } from "./Icons";

/** icon of the brand's main chat (WhatsApp / Telegram / Viber / Instagram Direct) */
export function ChatIcon() {
  if (site.chat === "whatsapp") return <IconWhatsapp />;
  if (site.chat === "telegram") return <IconTelegram />;
  if (site.chat === "viber") return <IconPhone />;
  return <IconDirect />;
}

/** «Написать в WhatsApp» style button to the main chat */
export function ChatButton({ label, className = "btn btn-dark" }: { label: string; className?: string }) {
  return (
    <a href={chatUrl} target="_blank" rel="noopener noreferrer" className={className}>
      <ChatIcon /> {label}
    </a>
  );
}

export { chatName };
