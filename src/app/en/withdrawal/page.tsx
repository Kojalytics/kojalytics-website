import type { Metadata } from "next";
import WithdrawView from "@/views/WithdrawView";
import { alternates, ogLocale } from "@/lib/i18n";
import { DEFAULT_OG_IMAGE, OG_BASE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Withdraw from your purchase within 14 days",
  description:
    "Withdraw from your purchase of the Koja apps online: enter your name and email, click “Confirm withdrawal”. You receive an acknowledgement of receipt straight away.",
  alternates: alternates("en", "/widerrufen"),
  openGraph: { ...OG_BASE, locale: ogLocale("en"), url: "/en/withdrawal", images: [{ ...DEFAULT_OG_IMAGE, alt: "Koja Office on a Mac" }] },
  robots: { index: false },
};

export default function WithdrawalPage() {
  return <WithdrawView lang="en" />;
}
