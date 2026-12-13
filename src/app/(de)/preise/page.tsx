import type { Metadata } from "next";
import PricingView from "@/views/PricingView";
import { OG_BASE } from "@/lib/site";
import { alternates } from "@/lib/i18n";

export const metadata: Metadata = {
  title: "Preise: alle 14 Koja-Apps einmal kaufen statt Abo",
  description:
    "Koja Office kostet einmal statt jeden Monat: 14 Apps für Mac und Windows, bis zu 3 Geräte, Updates inklusive. Oder monatlich, jederzeit kündbar. Kostenlos im Browser testen.",
  alternates: alternates("de", "/preise"),
  openGraph: { ...OG_BASE, title: "Koja Office: Ein Kauf. Kein Abo.", url: "/preise", images: [{ url: "/og/software.jpg", width: 1200, height: 630, alt: "Die Koja-Apps auf dem Mac" }] },
};

export default function PricingPage() {
  return <PricingView lang="de" />;
}
