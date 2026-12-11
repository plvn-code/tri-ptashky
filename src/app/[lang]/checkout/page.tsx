import type { Metadata } from "next";
import { CheckoutForm } from "./CheckoutForm";
import { langOf, tr } from "@/lib/i18n";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  return { title: tr(langOf(lang), "Запись на примерку", undefined, "Запис на примірку"), robots: { index: false } };
}

export default function Page() {
  return <CheckoutForm />;
}
