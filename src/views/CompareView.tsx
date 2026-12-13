import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import SectionBar from "@/components/instrument/SectionBar";
import OfferDiscount from "@/components/software/OfferDiscount";
import BuyButton from "@/components/software/BuyButton";
import WebTestButton from "@/components/software/WebTestButton";
import RunNumbers from "@/components/software/RunNumbers";
import { ARTICLES } from "@/lib/ratgeber";
import { planText, textPrices } from "@/lib/pricing";
import { getPrices } from "@/lib/price-store";
import { currencyFor, localizeAll } from "@/lib/currency";
import { href, type Lang } from "@/lib/i18n";
import compareDe from "@/content/software-compare.json";
import compareEn from "@/content/software-compare.en.json";

/**
 * The alternative to Adobe and Microsoft Office without a subscription, with "Rechne selbst nach" (/preisvergleich,
 * /en/price-comparison): what people search for, said plainly, the five-year sum of the subscriptions against the
 * one-time price, and (German only) the guides that compare the alternatives.
 */
const T = {
  de: {
    hud: "Preisvergleich",
    h1: (
      <>
        Die Alternative zu Adobe und Microsoft Office, <span className="text-highlight">ohne Abo</span>.
      </>
    ),
    lead: (once: string) => (
      <>
        Koja Office ist für alle, die eine Alternative zu Adobe Creative Cloud und Microsoft Office suchen und nicht jeden Monat zahlen wollen: 14
        Desktop-Apps für Mac und Windows, die offline laufen und gängige Dateien wie .docx, .xlsx, .pptx, .psd und PDF öffnen. Einmal{" "}
        <span className="whitespace-nowrap">{once}</span> statt Abo. Nicht jede Profi-Funktion der großen Programme ist enthalten; teste die Apps
        deshalb kostenlos mit deinen eigenen Dateien.
      </>
    ),
    web: "Apps im Browser testen",
    label: "Rechne selbst nach",
    meta: "Abo oder einmal zahlen · 5 Jahre",
    h2: (
      <>
        Rechne selbst <span className="text-highlight">nach</span>.
      </>
    ),
    guides: "Ratgeber: Alternativen im Vergleich",
    all: "Alle Ratgeber",
    after: "Was nach dem Kauf passiert",
  },
  en: {
    hud: "Price comparison",
    h1: (
      <>
        The alternative to Adobe and Microsoft Office, <span className="text-highlight">no subscription</span>.
      </>
    ),
    lead: (once: string) => (
      <>
        Koja Office is for everyone looking for an alternative to Adobe Creative Cloud and Microsoft Office who doesn&apos;t want to pay every month: 14
        desktop apps for Mac and Windows that work offline and open common files such as .docx, .xlsx, .pptx, .psd and PDF.{" "}
        <span className="whitespace-nowrap">{once}</span> once instead of a subscription. Not every pro feature of the big programs is included, so
        try the apps for free with your own files first.
      </>
    ),
    web: "Try the apps in your browser",
    label: "Run the numbers",
    meta: "Subscription or pay once · 5 years",
    h2: (
      <>
        Run the <span className="text-highlight">numbers</span>.
      </>
    ),
    guides: "",
    all: "",
    after: "What happens after you buy",
  },
};

/** The guides that compare alternatives, most general first (German only); a guide that doesn't exist (yet) is left out. */
const GUIDE_SLUGS = [
  "adobe-alternative",
  "microsoft-office-alternative",
  "adobe-alternative-mac",
  "office-fuer-mac-ohne-abo",
  "photoshop-ohne-abo",
  "word-alternative-mac-ohne-abo",
  "excel-alternative-mac-ohne-abo",
  "powerpoint-alternative-ohne-abo",
  "illustrator-alternative-ohne-abo",
  "indesign-alternative-mac",
  "lightroom-alternative-ohne-abo",
];

const pad = "px-5 md:px-10";

export default async function CompareView({ lang }: { lang: Lang }) {
  const t = T[lang];
  const cur = currencyFor(lang);
  const prices = await getPrices();
  // In running text the price a buyer pays today: the sale price while a sale is on (textPrices).
  const once = planText("lifetime", lang, cur, textPrices(prices)).label;
  // Koja's own prices at the prices from /admin/preise; the competitors' list prices in the page's currency.
  const compare = localizeAll(lang === "de" ? compareDe : compareEn, lang, cur, textPrices(prices));
  const guides = lang === "de" ? GUIDE_SLUGS.map((slug) => ARTICLES.find((a) => a.slug === slug)).filter((a) => !!a) : [];
  return (
    <OfferDiscount currency={cur}>
      <Navigation cta="buy" />
      <main className="koja-office pt-12">
        <section className="rail crosshairs">
          <div className={`py-16 md:py-24 ${pad}`}>
            <p className="hud rise-in">{t.hud}</p>
            <h1 className="display rise-in mt-5 max-w-4xl text-[clamp(2.2rem,5vw,4.2rem)] [--i:1]">{t.h1}</h1>
            <p className="rise-in mt-6 max-w-3xl text-lg leading-relaxed text-muted [--i:2]">{t.lead(once)}</p>
            <div className="rise-in mt-8 flex flex-col gap-3 sm:flex-row [--i:3]">
              <BuyButton source="compare-top" base="hh-buy" />
              <WebTestButton label={t.web} />
            </div>
          </div>
        </section>
        <section className="rail crosshairs">
          <SectionBar index="01" label={t.label} meta={t.meta} />
          <div className={`py-14 md:py-20 ${pad}`}>
            <h2 className="display max-w-3xl text-[clamp(2rem,4.2vw,3.6rem)]" data-reveal>
              {t.h2}
            </h2>
            <div className="mt-10" data-reveal>
              <RunNumbers
                details={
                  <div className="mt-4 grid gap-3 md:grid-cols-2">
                    {compare.rows.map((r) => (
                      <div key={r.label} className="border border-border p-4">
                        <p className="hud">{r.label}</p>
                        <dl className="mt-3 grid gap-2 text-[15px]">
                          {r.values.map((v, i) => (
                            <div key={i}>
                              <dt className={`font-semibold ${i === 0 ? "text-accent" : ""}`}>{compare.columns[i]}</dt>
                              <dd className={i === 0 ? "font-semibold" : ""}>{v}</dd>
                            </div>
                          ))}
                        </dl>
                      </div>
                    ))}
                  </div>
                }
              />
            </div>
            <p className="mt-3 text-xs leading-relaxed text-muted">{compare.note}</p>
            <div className="mt-10 flex flex-col gap-3 sm:flex-row sm:items-center">
              <BuyButton source="compare" base="hh-buy" />
              <Link href={href(lang, "/nach-dem-kauf")} className="link-hud sm:ml-4">
                {t.after} <ArrowUpRight size={14} aria-hidden />
              </Link>
            </div>
          </div>
        </section>
        {guides.length > 0 && (
          <section className="rail crosshairs">
            <SectionBar index="02" label={t.guides} meta="Adobe · Microsoft Office" />
            <ul className="cells grid-cols-1 border-b border-border sm:grid-cols-2 lg:grid-cols-3">
              {guides.map((a, i) => (
                <li key={a.slug} data-reveal style={{ ["--i" as string]: i % 3 }}>
                  <Link href={`/ratgeber/${a.slug}`} prefetch={false} className="group flex min-h-[72px] items-center justify-between gap-4 px-5 py-4 md:px-8">
                    <span className="text-[16px] font-semibold leading-snug group-hover:text-accent">{a.navTitle}</span>
                    <ArrowUpRight size={16} className="shrink-0 text-faint group-hover:text-accent" aria-hidden />
                  </Link>
                </li>
              ))}
              {/* "All guides" closes the grid, so no row ends in an empty cell */}
              <li data-reveal style={{ ["--i" as string]: guides.length % 3 }}>
                <Link href="/ratgeber" className="group flex min-h-[72px] items-center justify-between gap-4 bg-foreground px-5 py-4 text-white md:px-8">
                  <span className="font-mono text-[12px] font-medium uppercase tracking-[0.14em]">{t.all}</span>
                  <ArrowUpRight size={16} className="shrink-0" aria-hidden />
                </Link>
              </li>
            </ul>
          </section>
        )}
      </main>
      <Footer lang={lang} offer={false} />
    </OfferDiscount>
  );
}
