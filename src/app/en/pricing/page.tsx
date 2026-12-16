import type { Metadata } from "next";
import PricingView from "@/views/PricingView";
import { OG_BASE } from "@/lib/site";
import { alternates } from "@/lib/i18n";

export const metadata: Metadata = {
  title: "Pricing: buy all 14 Koja apps once instead of a subscription",
  description:
    "Koja Office is a one-time payment instead of a monthly bill: 14 apps for Mac and Windows, up to 3 devices, updates included. No subscription, nothing to cancel. Try it free in your browser.",
  alternates: alternates("en", "/preise"),
  openGraph: { ...OG_BASE, locale: "en_US", title: "Koja Office: one purchase, no subscription", url: "/en/pricing", images: [{ url: "/og/software.jpg", width: 1200, height: 630, alt: "The Koja apps on a Mac" }] },
};

export default function PricingPageEn() {
  return <PricingView lang="en" />;
}
