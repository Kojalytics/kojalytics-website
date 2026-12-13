import { appsFor } from "@/lib/apps";
import { WEB_APPS } from "@/lib/web-apps";
import { ARTICLES } from "@/lib/ratgeber";
import { planText, textPrices } from "@/lib/pricing";
import { getPrices } from "@/lib/price-store";
import { isSaleOn, saleLabel } from "@/lib/price-settings";
import { SITE_URL } from "@/lib/site";

/**
 * /llms.txt (llmstxt.org): Koja Office in short for AI assistants, built from the site's own data: the 14 apps, the prices
 * from /admin/preise as charged today, the guides. Static, rebuilt at least hourly and when the prices change.
 */
export const revalidate = 3600;

export async function GET() {
  const prices = await getPrices();
  // English copy (the apps' names and benefits); the links go to the German pages, the site's main language.
  const apps = appsFor("en");
  const today = textPrices(prices);
  const once = (cur: "EUR" | "USD") => planText("lifetime", "en", cur, today).label;
  const monthly = (cur: "EUR" | "USD") => planText("monthly", "en", cur, prices).label;
  const sale = isSaleOn(prices) ? ` (${saleLabel(prices, "en")} price; regular price ${planText("lifetime", "en", "EUR", prices).label})` : "";
  const url = (path: string) => `${SITE_URL}${path}`;
  const webApps = apps.filter((a) => WEB_APPS.includes(a.slug));

  const lines = [
    "# Koja Office",
    "",
    `> ${apps.length} desktop apps for Mac and Windows in one bundle, from office and PDF to photo, video, audio and CAD: pay once (${once("EUR")}) or monthly (${monthly("EUR")}), no account needed, works offline. Made by Kojalytics in Hamburg, Germany.`,
    "",
    `- Apps: ${apps.map((a) => a.kind).join(", ")}.`,
    `- One-time purchase: ${once("EUR")} including VAT${sale}, all ${apps.length} apps with no expiry date, updates through the Kojalytics Launcher.`,
    `- Monthly: ${monthly("EUR")} a month, all ${apps.length} apps, cancel online at any time.`,
    `- The English pages (${url("/en")}) show and charge US dollars: ${once("USD")} one-time, ${monthly("USD")} a month.`,
    "- Up to 3 devices per license, Mac and Windows. Opens .docx, .xlsx, .pptx and .psd files.",
    "- The license key arrives by email right away; the Kojalytics Launcher installs the apps and keeps them up to date.",
    "- Payment through Stripe (card, PayPal, Klarna); 14-day right of withdrawal.",
    `- Free test: ${webApps.length} of the apps run in the browser, without installation and without an account.`,
    "- Each app below names the program it replaces; the Koja apps don't offer every feature of those programs.",
    "",
    "## Apps",
    "",
    ...apps.map((a) => `- [${a.name}](${url(`/software/${a.slug}`)}): ${a.kind}, an alternative to ${a.familiar.product}. ${a.benefit}${a.status ? ` ${a.status}` : ""}`),
    "",
    "## Prices and test",
    "",
    `- [Prices](${url("/preise")}): one-time purchase or monthly, in euros (German)`,
    `- [Pricing](${url("/en/pricing")}): the same in US dollars (English)`,
    `- [Try in the browser](${url("/web")}): free test of ${webApps.map((a) => a.name).join(", ")}; no installation, no account, files stay on the device (English: ${url("/en/web")})`,
    "",
    "## Help",
    "",
    `- [FAQ](${url("/fragen")}): price, license, installation and every app (English: ${url("/en/faq")})`,
    `- [Support](${url("/support")}): activating the license, cancelling a subscription, installing on Windows (English: ${url("/en/support")})`,
    `- [Guides](${url("/ratgeber")}): German articles on alternatives to Adobe and Microsoft software and how-tos`,
    "",
    "## Guides (German)",
    "",
    ...ARTICLES.map((a) => `- [${a.h1}](${url(`/ratgeber/${a.slug}`)})`),
    "",
    "## Company",
    "",
    `- Kojalytics, Hamburg, Germany. Email: support@kojalytics.com. [Contact](${url("/kontakt")}), [Imprint](${url("/impressum")})`,
    "",
  ];

  return new Response(lines.join("\n"), { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
