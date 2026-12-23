import type { Metadata } from "next";
import KojaMailSetupView from "@/views/KojaMailSetupView";
import { alternates, ogLocale } from "@/lib/i18n";
import { DEFAULT_OG_IMAGE, OG_BASE } from "@/lib/site";

const title = "Set up Koja Mail: Gmail, Outlook, iCloud, Yahoo";
const description =
  "How to set up your mailbox in Koja Mail: app password for Gmail, Outlook and Hotmail, iCloud, Yahoo, AOL, GMX and your own address, step by step.";

export const metadata: Metadata = {
  title,
  description,
  alternates: alternates("en", "/support/koja-mail"),
  openGraph: {
    ...OG_BASE,
    locale: ogLocale("en"),
    title,
    description,
    url: "/en/support/koja-mail",
    images: [{ ...DEFAULT_OG_IMAGE, alt: "Koja Office on a Mac" }],
  },
};

export default function KojaMailSetupPageEn() {
  return <KojaMailSetupView lang="en" />;
}
