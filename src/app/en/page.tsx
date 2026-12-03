import type { Metadata } from "next";
import HomeView from "@/views/HomeView";
import { OG_BASE } from "@/lib/site";
import { alternates } from "@/lib/i18n";
import { planText } from "@/lib/pricing";
import { getPrices } from "@/lib/price-store";

// Rebuilt at least hourly and right after the admin changes a review (src/app/api/admin/reviews).
export const revalidate = 3600;

export async function generateMetadata(): Promise<Metadata> {
  // The regular one-time price from /admin/preise, in US dollars.
  const once = planText("lifetime", "en", "USD", await getPrices()).label;
  return {
  title: { absolute: "Koja Office 2026: 13 Apps for Mac & Windows, No Subscription | Kojalytics" },
  description:
    `Koja Office: photo editing, video, layout, audio, office, PDF and CAD for Mac and Windows. Works offline, no account. ${once} once instead of a subscription, or $19.99 a month. Try it free for 3 days.`,
  alternates: alternates("en", "/"),
  openGraph: {
    ...OG_BASE,
    locale: "en_US",
    title: `Koja Office: 13 apps for Mac and Windows. ${once} once, no subscription.`,
    description: "Photo, video, design, audio, office, PDF and CAD. Works offline, no account, cancel online any time. Try it free for 3 days.",
    url: "/en",
    images: [{ url: "/og/software.jpg", width: 1200, height: 630, alt: "The Koja apps on a Mac" }],
  },
  };
}

export default function HomePageEn() {
  return <HomeView lang="en" />;
}
