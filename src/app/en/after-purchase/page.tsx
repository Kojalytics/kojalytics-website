import type { Metadata } from "next";
import AfterPurchaseView from "@/views/AfterPurchaseView";
import { OG_BASE } from "@/lib/site";
import { alternates } from "@/lib/i18n";

export const metadata: Metadata = {
  title: "What happens after you buy: license key right away, ready in 5 steps",
  description:
    "What happens after you buy Koja Office: pay securely, get your license key by email right away, download the Kojalytics Launcher, paste the key, install the apps. 14-day right of withdrawal.",
  alternates: alternates("en", "/nach-dem-kauf"),
  openGraph: { ...OG_BASE, locale: "en_US", title: "What happens after you buy", url: "/en/after-purchase", images: [{ url: "/og/software.jpg", width: 1200, height: 630, alt: "The Koja apps on a Mac" }] },
};

export default function AfterPurchasePageEn() {
  return <AfterPurchaseView lang="en" />;
}
