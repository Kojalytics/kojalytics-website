import type { Metadata } from "next";
import FaqView from "@/views/FaqView";
import { alternates, ogLocale } from "@/lib/i18n";
import { DEFAULT_OG_IMAGE, OG_BASE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Koja Office FAQ: price, license, installation and all 14 apps",
  description: "All questions and answers about Koja Office: price, one-time purchase without a subscription, license and devices, installing on Windows, privacy and the questions about each of the 14 apps.",
  alternates: alternates("en", "/fragen"),
  openGraph: { ...OG_BASE, locale: ogLocale("en"), url: "/en/faq", images: [{ ...DEFAULT_OG_IMAGE, alt: "Koja Office on a Mac" }] },
};

export default function FaqPageEn() {
  return <FaqView lang="en" />;
}
