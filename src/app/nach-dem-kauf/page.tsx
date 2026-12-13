import type { Metadata } from "next";
import AfterPurchaseView from "@/views/AfterPurchaseView";
import { OG_BASE } from "@/lib/site";
import { alternates } from "@/lib/i18n";

export const metadata: Metadata = {
  title: "Was nach dem Kauf passiert: Lizenzschlüssel sofort, in 5 Schritten startklar",
  description:
    "So läuft es nach dem Kauf von Koja Office: sicher bezahlen, Lizenzschlüssel sofort per E-Mail, Kojalytics Launcher laden, Schlüssel einfügen, Apps installieren. 14 Tage Widerrufsrecht.",
  alternates: alternates("de", "/nach-dem-kauf"),
  openGraph: { ...OG_BASE, title: "Was nach dem Kauf passiert", url: "/nach-dem-kauf", images: [{ url: "/og/software.jpg", width: 1200, height: 630, alt: "Die Koja-Apps auf dem Mac" }] },
};

export default function AfterPurchasePage() {
  return <AfterPurchaseView lang="de" />;
}
