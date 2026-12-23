import type { Metadata } from "next";
import KojaMailSetupView from "@/views/KojaMailSetupView";
import { alternates } from "@/lib/i18n";
import { DEFAULT_OG_IMAGE, OG_BASE } from "@/lib/site";

const title = "Koja Mail einrichten: Gmail, Outlook, GMX, iCloud";
const description =
  "So richtest du dein Postfach in Koja Mail ein: App-Passwort für Gmail, Outlook und Hotmail, GMX, WEB.DE, iCloud, T-Online und eigene Adressen, Schritt für Schritt.";

export const metadata: Metadata = {
  title,
  description,
  alternates: alternates("de", "/support/koja-mail"),
  openGraph: { ...OG_BASE, title, description, url: "/support/koja-mail", images: [DEFAULT_OG_IMAGE] },
};

export default function KojaMailSetupPage() {
  return <KojaMailSetupView lang="de" />;
}
