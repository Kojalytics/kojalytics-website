import type { Metadata } from "next";
import CompareView from "@/views/CompareView";
import { OG_BASE } from "@/lib/site";
import { alternates } from "@/lib/i18n";

export const metadata: Metadata = {
  title: "Alternative zu Adobe und Microsoft Office ohne Abo: Preisvergleich",
  description:
    "Koja Office statt Creative Cloud und Microsoft 365: 14 Apps für Mac und Windows, einmal bezahlt. Rechne selbst nach, was die Abos in 5 Jahren kosten.",
  alternates: alternates("de", "/preisvergleich"),
  openGraph: { ...OG_BASE, title: "Alternative zu Adobe und Microsoft Office ohne Abo", url: "/preisvergleich", images: [{ url: "/og/software.jpg", width: 1200, height: 630, alt: "Die Koja-Apps auf dem Mac" }] },
};

export default function ComparePage() {
  return <CompareView lang="de" />;
}
