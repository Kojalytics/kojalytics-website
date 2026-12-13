import type { Metadata } from "next";
import CancelView from "@/views/CancelView";
import { alternates, ogLocale } from "@/lib/i18n";
import { DEFAULT_OG_IMAGE, OG_BASE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Cancel contracts here",
  description:
    "Cancel your Koja Office subscription online: enter your name and email, click “Cancel now”. No login, no fee, with an acknowledgement of receipt by email.",
  alternates: alternates("en", "/kuendigen"),
  openGraph: { ...OG_BASE, locale: ogLocale("en"), url: "/en/cancel", images: [{ ...DEFAULT_OG_IMAGE, alt: "Koja Office on a Mac" }] },
};

export default function CancelPageEn() {
  return <CancelView lang="en" />;
}
