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
  const once = planText("lifetime", "de", pageCurrency("de"), textPrices(await getPrices())).label;
  return {
  // The search people type ("Alternative zu Adobe", "Alternative zu Microsoft Office") first, the brand last.
  title: { absolute: "Alternative zu Adobe & Microsoft Office ohne Abo | Koja Office" },
  description:
    `Koja Office ist die Alternative zu Adobe und Microsoft Office ohne Abo: 14 Apps für Mac und Windows, offline, ohne Konto. Einmal ${once} statt Abo. Kostenlos im Browser testen.`,
  alternates: alternates("de", "/"),
  openGraph: {
    ...OG_BASE,
    title: `Koja Office: die Alternative zu Adobe und Microsoft Office. Einmal ${once}, kein Abo.`,
    description: "Foto, Video, Design, Audio, Office, PDF und CAD. Offline, ohne Konto, ohne Abo. Kostenlos im Browser testen.",
    url: "/",
    images: [{ url: "/og/software.jpg", width: 1200, height: 630, alt: "Die Koja-Apps auf dem Mac" }],
  },
  };
}

export default function HomePage() {
  return <HomeView lang="de" />;
}
