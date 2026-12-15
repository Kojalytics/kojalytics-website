import CountUp from "@/components/trust/CountUp";
import { Marked } from "@/components/home/BrandMark";
import { href, type Lang } from "@/lib/i18n";
import type { ReviewSummary } from "@/lib/reviews";

const L = {
  de: {
    rating: (n: number) => `von 5 Sternen, aus ${n} Kundenbewertungen`,
    activations: "Aktivierungen auf Mac und Windows",
    apps: "Apps in einem Paket, für Mac und Windows",
    days: "Tage Widerrufsrecht: online erklärt, Geld zurück",
    devices: "Geräte pro Lizenz, Mac und Windows gemischt",
    bills: "Folgekosten nach dem Einmalkauf",
    zero: "0 €",
  },
  en: {
    rating: (n: number) => `out of 5 stars, from ${n} customer reviews`,
    activations: "activations on Mac and Windows",
    apps: "apps in one bundle, for Mac and Windows",
    days: "days to withdraw: declared online, money back",
    devices: "devices per license, Mac and Windows mixed",
    bills: "ongoing costs after the one-time purchase",
    zero: "$0",
  },
};

/**
 * The row of figures right under the hero: the rating (from the published reviews), the activations (counted from the
 * database, src/lib/trust-stats.ts; shown only once there are enough, otherwise the number of apps), the withdrawal
 * period and the devices per licence. Every figure is a fact of the offer or a live count; none is typed in.
 */
export default function TrustBar({ lang, reviews, activations }: { lang: Lang; reviews: ReviewSummary | null; activations: number | null }) {
  const t = L[lang];
  const locale = lang === "de" ? "de-DE" : "en-US";
  const cells: { key: string; figure: React.ReactNode; text: string; href?: string }[] = [
    reviews && reviews.count > 0
      ? { key: "rating", figure: <CountUp value={reviews.average} decimals={1} locale={locale} />, text: t.rating(reviews.count), href: "#bewertungen" }
      : { key: "bills", figure: t.zero, text: t.bills },
    activations
      ? { key: "activations", figure: <><CountUp value={activations} locale={locale} />+</>, text: t.activations }
      : { key: "apps", figure: <CountUp value={14} locale={locale} />, text: t.apps, href: "#apps" },
    { key: "days", figure: <CountUp value={14} locale={locale} />, text: t.days, href: href(lang, "/nach-dem-kauf") },
    { key: "devices", figure: <CountUp value={3} locale={locale} />, text: t.devices },
  ];
  return (
    <section className="rail" aria-label={lang === "de" ? "Koja Office in Zahlen" : "Koja Office in figures"}>
      <ul className="cells grid-cols-2 border-b border-border md:grid-cols-4">
        {cells.map((c, i) => {
          const body = (
            <>
              <span className="display block text-[clamp(2rem,4.4vw,3.2rem)] leading-none">{c.figure}</span>
              <span className="mt-3 block text-[14px] leading-snug text-muted"><Marked>{c.text}</Marked></span>
            </>
          );
          return (
            <li key={c.key} data-reveal style={{ ["--i" as string]: i }} className="p-5 md:p-8">
              {c.href ? (
                <a href={c.href} className="block hover:[&>span:last-child]:text-foreground">
                  {body}
                </a>
              ) : (
                body
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
