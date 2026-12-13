import type { Metadata } from "next";
import CompareView from "@/views/CompareView";
import { OG_BASE } from "@/lib/site";
import { alternates } from "@/lib/i18n";

export const metadata: Metadata = {
  title: "Adobe and Microsoft Office alternative without a subscription: price comparison",
  description:
    "Koja Office instead of Creative Cloud and Microsoft 365: 14 apps for Mac and Windows, paid once. Run the numbers on what the subscriptions cost over 5 years.",
  alternates: alternates("en", "/preisvergleich"),
  openGraph: { ...OG_BASE, locale: "en_US", title: "The alternative to Adobe and Microsoft Office, no subscription", url: "/en/price-comparison", images: [{ url: "/og/software.jpg", width: 1200, height: 630, alt: "The Koja apps on a Mac" }] },
};

export default function ComparePageEn() {
  return <CompareView lang="en" />;
}
