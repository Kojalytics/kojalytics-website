import type { Metadata } from "next";
import WebView from "@/views/WebView";
import { DEFAULT_OG_IMAGE, OG_BASE } from "@/lib/site";
import { alternates } from "@/lib/i18n";

export const metadata: Metadata = {
  title: "Try the Koja apps in your browser – free, no account",
  description:
    "Try Koja Write, Koja Tables, Koja Present, Koja PDF and more Koja apps right in your browser. Free, no account, your files stay on your device.",
  alternates: alternates("en", "/web"),
  openGraph: { ...OG_BASE, locale: "en_US", title: "Try the Koja apps in your browser", url: "/en/web", images: [{ ...DEFAULT_OG_IMAGE, alt: "Koja Office on a Mac" }] },
};

export default function WebAppsPageEn() {
  return <WebView lang="en" />;
}
