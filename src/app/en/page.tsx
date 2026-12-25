import type { Metadata } from "next";
import HomeView from "@/views/HomeView";
import { OG_BASE } from "@/lib/site";
import { alternates } from "@/lib/i18n";
import { planText, textPrices } from "@/lib/pricing";
import { getPrices } from "@/lib/price-store";
import { pageCurrency } from "@/lib/page-market";

// Rebuilt at least hourly and right after the admin changes a review (src/app/api/admin/reviews).
export const revalidate = 3600;

export async function generateMetadata(): Promise<Metadata> {
  // The one-time price a buyer pays today (the sale price while a sale is on), as in the ads.
  const once = planText("lifetime", "en", pageCurrency("en"), textPrices(await getPrices())).label;
  return {
  // The search people type ("Adobe alternative", "Microsoft Office alternative") first, the brand last.
  title: { absolute: "Adobe & Microsoft Office Alternative, No Subscription | Koja Office" },
  description:
    `Koja Office is the alternative to Adobe and Microsoft Office without a subscription: 14 apps for Mac and Windows, offline, no account. ${once} once. Try it free in your browser.`,
  alternates: alternates("en", "/"),
  openGraph: {
    ...OG_BASE,
    locale: "en_US",
    title: `Koja Office: the alternative to Adobe and Microsoft Office. ${once} once, no subscription.`,
    description: "Photo, video, design, audio, office, PDF and CAD. Works offline, no account, no subscription. Try it free in your browser.",
    url: "/en",
    images: [{ url: "/og/software.jpg", width: 1200, height: 630, alt: "The Koja apps on a Mac" }],
  },
  };
}

export default function HomePageEn() {
  return <HomeView lang="en" />;
}
