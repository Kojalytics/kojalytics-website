import type { ReactNode } from "react";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import OfferDiscount from "@/components/software/OfferDiscount";
import WebTestButton from "@/components/software/WebTestButton";
import BuyButton from "@/components/software/BuyButton";
import MobileBuyHint from "@/components/software/MobileBuyHint";
import SectionStack from "@/components/instrument/SectionStack";
import ReplaceGrid, { SWAP } from "@/components/home/ReplaceGrid";
import HeroFilm from "@/components/home/HeroFilm";
import TrustBar from "@/components/trust/TrustBar";
import SaleCountdown from "@/components/offer/SaleCountdown";
import { Mail, MonitorPlay, ShieldCheck } from "lucide-react";
import { shownActivations } from "@/lib/trust-stats";
import LifetimePrice, { ActiveDiscountNote } from "@/components/software/LifetimePrice";
import TrackView from "@/components/software/TrackView";
import Reviews, { Stars } from "@/components/reviews/Reviews";
import { configured, publishedSummary, type ReviewSummary } from "@/lib/reviews";
import SectionBar from "@/components/instrument/SectionBar";
import { appsFor } from "@/lib/apps";
import { planText } from "@/lib/pricing";
import { getPrices } from "@/lib/price-store";
import { chargedIn, type PriceSettings } from "@/lib/price-settings";
import { KOJA_OFFICE_ID, ORGANIZATION_REF, SITE_URL, jsonLd } from "@/lib/site";
import { href, type Lang } from "@/lib/i18n";
import { MONTHLY, currencyFor, money, type Currency } from "@/lib/currency";
import { YEAR_PRICES } from "@/lib/subscription-prices";

const de = {
  ldDescription:
    "14 Apps für Mac und Windows: Bildbearbeitung, RAW-Fotos, Vektorgrafik, Layout, Interface-Design, Videoschnitt, Motion Graphics, Audio, Textverarbeitung, Tabellen, Präsentationen, E-Mail, PDF und CAD.",
  heroReplaces: "Koja Office ersetzt",
  heroPrice: (price: ReactNode) => <>Einmal <span className="whitespace-nowrap">{price}.</span> Kein Abo.</>,
  heroChips: ["Mac", "Windows", "Bis zu 3 Geräte", "Sofort per E-Mail"],
  heroRating: (avg: string, n: number) => `${avg} von 5 · ${n} Bewertungen`,
  heroLive: (label: string, percent: string, price: string, regular: string) => `${label} läuft · ${percent} · ${price} statt ${regular}`,
  heroTrust: ["14 Tage Widerrufsrecht", "Sichere Zahlung über Stripe", "Firma in Hamburg, Support per E-Mail und Telefon"],
  replaceLabel: "Das ersetzt du",
  replaceMeta: (n: number) => `${n} Programme · 1 Preis`,
  replaceTitle: (
    <>
      Jedes Programm hat sein <span className="text-highlight">Koja</span>-Gegenstück.
    </>
  ),
  replaceText: "Für jedes Programm ein eigenes Abo? Mach Schluss damit: Hier steckt alles in einem Paket, einmal bezahlt.",
  replaceNote: "Die Koja-Apps bieten nicht jede Funktion der genannten Programme. Adobe, Microsoft, Figma, Autodesk und die Programmnamen sind Marken ihrer Inhaber.",
  heroTitle: <><span className="whitespace-nowrap">14 Profi-Apps.</span> <span className="whitespace-nowrap">Ein Preis.</span> <span className="whitespace-nowrap">Kein Abo.</span></>,
  heroOnce: (price: ReactNode) => <>Einmal {price}. <span className="whitespace-nowrap">Für immer.</span></>,
  heroRatingLine: (avg: string, n: number) => <><b>{avg} von 5</b> · {n} Kundenbewertungen</>,
  heroSub: "14 echte Programme für Mac und Windows: Texte, Tabellen, Präsentationen, E-Mail, PDF, Fotos und Video.",
  heroTry: "Kostenlos im Browser testen",
  heroKey: ["Lizenzschlüssel sofort per E-Mail", "Schlüssel sofort per E-Mail, installieren später am Mac oder PC"],
  heroWithdraw: "14 Tage Widerrufsrecht",
  heroChecks: [["Updates inklusive", "Updates inklusive"], ["Ohne Konto, läuft offline", "Ohne Konto, offline"], ["Bis zu 3 Geräte, Mac und PC", "3 Geräte, Mac und PC"]],
  heroMaker: "Kojalytics, Firma in Hamburg",
  heroSupport: "Persönlicher Support per E-Mail und Telefon",
  heroFoot: "¹ Preise laut Hersteller-Websites, Stand November 2026, ohne Aktionsrabatte. Die Koja-Apps bieten nicht jede Funktion der genannten Programme.",
  heroBill: "Im Abo, erstes Jahr",
  heroBillSum: "Zusammen",
  heroOnceWord: "einmal",
  heroDock: "Alle 14 Apps im Paket, für Mac und Windows",
  heroFilm: "Film: Ein Laptop klappt auf, Koja Office zeigt die 14 Apps, dann Koja Write, Tables, Present, Mail und Photo.",
  heroQuote: ["„", "“"],
  heroA: "14 Apps für Mac und Windows.",
  heroB: (price: ReactNode) => <>Einmal {price},</>,
  heroC: "kein Abo.",
  heroText: "Office, PDF, Bildbearbeitung, Video, Audio und CAD: echte Desktop-Apps, die offline laufen und kein Konto brauchen.",
  heroHud: "Für macOS und Windows · Kojalytics Launcher",
  s1Label: "Koja-Apps für Mac und Windows",
  s1Title: (
    <>
      14 Apps. Ein <span className="text-highlight">Preis</span>.
    </>
  ),
  s1Text: (monthly: string, once: string) => (
    <>
      Vom schnellen PDF bis zum fertigen Film: Installiere nur die Apps, die du brauchst. Alle sind enthalten, ob für{" "}
      <span className="whitespace-nowrap">{monthly}</span> im Monat oder einmalig <span className="whitespace-nowrap">{once}</span>.
    </>
  ),
  webApps: "Apps im Browser testen",
  s1Hud: "Für macOS und Windows · Kojalytics Launcher · ohne Konto · jederzeit online kündbar",
  s1Launcher: (
    <>
      <span className="text-foreground">Empfohlen:</span> Der Kojalytics Launcher installiert jede App, die du brauchst, und hält alle aktuell.
    </>
  ),
  allApps: "Alle 14 Apps",
  onePrice: "14 Apps · 1 Preis",
  priceLine: (monthly: string, once: string) => `${monthly} / Monat · ${once} einmalig`,
  s4Label: "Die Apps",
  s4Meta: "Wähle eine App",
  more: (name: string) => `Mehr zu ${name}`,
  next: "Nächster Schritt",
  prevApp: "Vorherige App",
  nextApp: "Nächste App",
};

const en: typeof de = {
  ldDescription:
    "14 apps for Mac and Windows: photo editing, RAW photos, vector graphics, layout, interface design, video editing, motion graphics, audio, word processing, spreadsheets, presentations, email, PDF and CAD.",
  heroReplaces: "Koja Office replaces",
  heroPrice: (price: ReactNode) => <><span className="whitespace-nowrap">{price}</span> once. No subscription.</>,
  heroChips: ["Mac", "Windows", "Up to 3 devices", "Instant email delivery"],
  heroRating: (avg: string, n: number) => `${avg} out of 5 · ${n} reviews`,
  heroLive: (label: string, percent: string, price: string, regular: string) => `${label} is on · ${percent} · ${price} instead of ${regular}`,
  heroTrust: ["14-day right of withdrawal", "Secure payment through Stripe", "Company in Hamburg, support by email and phone"],
  replaceLabel: "What it replaces",
  replaceMeta: (n: number) => `${n} programs · 1 price`,
  replaceTitle: (
    <>
      Every program has its <span className="text-highlight">Koja</span> counterpart.
    </>
  ),
  replaceText: "A separate subscription for every program? Put an end to it: here everything comes in one bundle, paid once.",
  replaceNote: "The Koja apps don't offer every feature of the programs named. Adobe, Microsoft, Figma, Autodesk and the program names are trademarks of their owners.",
  heroTitle: <><span className="whitespace-nowrap">14 pro apps.</span> <span className="whitespace-nowrap">One price.</span> <span className="whitespace-nowrap">No subscription.</span></>,
  heroOnce: (price: ReactNode) => <>{price} once. <span className="whitespace-nowrap">Yours for good.</span></>,
  heroRatingLine: (avg: string, n: number) => <><b>{avg} out of 5</b> · {n} customer reviews</>,
  heroSub: "14 real programs for Mac and Windows: documents, spreadsheets, presentations, email, PDF, photos and video.",
  heroTry: "Try it free in your browser",
  heroKey: ["License key by email right away", "Key by email right away, install later on your Mac or PC"],
  heroWithdraw: "14-day right of withdrawal",
  heroChecks: [["Updates included", "Updates included"], ["No account, works offline", "No account, offline"], ["Up to 3 devices, Mac and PC", "3 devices, Mac and PC"]],
  heroMaker: "Kojalytics, a company in Hamburg",
  heroSupport: "Personal support by email and phone",
  heroFoot: "¹ Prices from the manufacturers' websites, November 2026, without promotional discounts. The Koja apps don't offer every feature of the programs named.",
  heroBill: "Subscription, first year",
  heroBillSum: "Together",
  heroOnceWord: "once",
  heroDock: "All 14 apps in the bundle, for Mac and Windows",
  heroFilm: "Film: a laptop opens, Koja Office shows its 14 apps, then Koja Write, Tables, Present, Mail and Photo.",
  heroQuote: ["“", "”"],
  heroA: "14 apps for Mac and Windows.",
  heroB: (price: ReactNode) => <>{price} once,</>,
  heroC: "no subscription.",
  heroText: "Office, PDF, photo editing, video, audio and CAD: real desktop apps that work offline and need no account.",
  heroHud: "For macOS and Windows · Kojalytics Launcher",
  s1Label: "Koja apps for Mac and Windows",
  s1Title: (
    <>
      14 apps. One <span className="text-highlight">price</span>.
    </>
  ),
  s1Text: (monthly: string, once: string) => (
    <>
      From a quick PDF to a finished film: install only the apps you need. All of them are included, whether for{" "}
      <span className="whitespace-nowrap">{monthly}</span> a month or <span className="whitespace-nowrap">{once}</span> once.
    </>
  ),
  webApps: "Try the apps in your browser",
  s1Hud: "For macOS and Windows · Kojalytics Launcher · no account · cancel online any time",
  s1Launcher: (
    <>
      <span className="text-foreground">Recommended:</span> the Kojalytics Launcher installs every app you need and keeps them all up to date.
    </>
  ),
  allApps: "All 14 apps",
  onePrice: "14 apps · 1 price",
  priceLine: (monthly: string, once: string) => `${monthly} / month · ${once} once`,
  s4Label: "The apps",
  s4Meta: "Pick an app",
  more: (name: string) => `More about ${name}`,
  next: "Next step",
  prevApp: "Previous app",
  nextApp: "Next app",
};

const T = { de, en };

/** The reviews the reviews section shows in the HTML (Reviews.tsx): the page's language first, then the first four. */
const SHOWN_REVIEWS = 4;

const productJsonLd = (lang: Lang, reviews: ReviewSummary | null, cur: Currency, prices: PriceSettings) => ({
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  // Same id and category as on /preise and /en/pricing (PricingView.tsx): one product.
  "@id": KOJA_OFFICE_ID,
  name: "Koja Office",
  alternateName: "Koja-Apps",
  applicationCategory: "BusinessApplication",
  operatingSystem: "macOS, Windows",
  inLanguage: lang,
  url: SITE_URL + href(lang, "/").replace(/^\/$/, ""),
  image: `${SITE_URL}/og/software.jpg`,
  description: T[lang].ldDescription,
  publisher: ORGANIZATION_REF,
  offers: [
    {
      "@type": "Offer",
      name: planText("monthly", lang, cur, prices).name,
      price: (MONTHLY[cur] / 100).toFixed(2),
      priceCurrency: cur,
      url: `${SITE_URL}${href(lang, "/preise")}`,
      availability: "https://schema.org/InStock",
      priceSpecification: { "@type": "UnitPriceSpecification", price: (MONTHLY[cur] / 100).toFixed(2), priceCurrency: cur, billingDuration: "P1M", unitCode: "MON" },
    },
    {
      "@type": "Offer",
      name: planText("lifetime", lang, cur, prices).name,
      // What the checkout charges today: the sale price while a sale from /admin/preise is on.
      price: (chargedIn(prices, cur) / 100).toFixed(2),
      priceCurrency: cur,
      url: `${SITE_URL}${href(lang, "/preise")}`,
      availability: "https://schema.org/InStock",
    },
  ],
  // The customer reviews (src/components/reviews), so search engines can show the stars: the rating of all of them, and
  // as single reviews only those the page shows in its HTML.
  ...(reviews && reviews.count > 0
    ? {
        aggregateRating: { "@type": "AggregateRating", ratingValue: reviews.average.toFixed(1), reviewCount: reviews.count, ratingCount: reviews.count, bestRating: "5", worstRating: "1" },
        review: [...reviews.reviews]
          .sort((a, b) => Number(b.lang === lang) - Number(a.lang === lang))
          .slice(0, SHOWN_REVIEWS)
          .map((r) => ({
            "@type": "Review",
            author: { "@type": "Person", name: r.name },
            datePublished: r.reviewed_on,
            inLanguage: r.lang,
            ...(r.title && { name: r.title }),
            reviewBody: r.body,
            reviewRating: { "@type": "Rating", ratingValue: String(r.rating), bestRating: "5", worstRating: "1" },
          })),
      }
    : {}),
});

const pad = "px-5 md:px-10";

const two = (n: number) => String(n).padStart(2, "0");
// A stray double full stop in a review ("fertig..") reads as a typo in the hero; a real ellipsis stays.
const tidy = (text: string) => text.replace(/(?<!\.)\.\.(?!\.)/g, ".");
const initials = (name: string) => name.split(/\s+/).map((w) => w[0]).join("").slice(0, 2).toUpperCase();

/** The Koja Office homepage (/ and /en). */
export default async function HomeView({ lang }: { lang: Lang }) {
  const t = T[lang];
  // The published reviews, in the HTML and the structured data (the page is rebuilt when the admin changes them).
  const reviews = configured() ? await publishedSummary().catch(() => null) : null;
  // Prices in the currency of the page's language: euros in German, US dollars in English.
  const cur = currencyFor(lang);
  const prices = await getPrices();
  const APPS = appsFor(lang, cur, prices);
  // Section numbers run on without gaps.
  const sections = ["replace", "reviews"];
  const num = (id: string) => two(sections.indexOf(id) + 1);
  // Counted from the licence database; null until there are enough to show (src/lib/trust-stats.ts).
  const activations = await shownActivations();
  const locale = lang === "de" ? "de-DE" : "en-US";
  // The hero's quote: a short five-star review in the page's language, from the published ones.
  const quote = reviews?.reviews.find((r) => r.lang === lang && r.rating === 5 && (r.title ?? "").length + r.body.length <= 150) ?? null;
  // Competitors' list prices: euros on German pages, dollars on English ones (src/lib/subscription-prices.ts).
  const listCur = cur === "USD" ? "USD" : "EUR";

  return (
    <>
      <OfferDiscount currency={cur}>
        <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(productJsonLd(lang, reviews, cur, prices))} />
        <TrackView name={lang === "de" ? "software" : "software-en"} />
        <Navigation cta="buy" />
        {/* The chapters as small piles on the right edge while scrolling: read ones on top, coming ones at the bottom */}
        <SectionStack
          items={[
            { id: "start", label: "Koja Office" },
            { id: "apps", label: t.replaceLabel },
            { id: "bewertungen", label: lang === "de" ? "Bewertungen" : "Reviews" },
          ]}
        />

        <main className="koja-office pt-12">
          {/* Hero (approved draft, December 2026): the promise and the price on the left, the home film on the right */}
          <section id="start" className="home-hero">
            <div className="hh-inner">
              <div className="hh-copy">
                {reviews && reviews.count > 0 && (
                  <a href="#bewertungen" className="hh-rating">
                    <span className="text-[#f5a524]">
                      <Stars value={reviews.average} size={15} />
                    </span>
                    <span>{t.heroRatingLine(reviews.average.toLocaleString(locale), reviews.count)}</span>
                  </a>
                )}
                {lang === "de" ? (
                  <HeroHeadline />
                ) : (
                  <h1 className="hh-title">
                    {t.heroTitle} <span className="hh-two">{t.heroOnce(<LifetimePrice />)}</span>
                  </h1>
                )}
                <p className="hh-sub">
                  {t.heroSub}
                </p>
                <div className="hh-ctas">
                  <BuyButton source="software-hero" base="hh-buy" className="cta-shine" />
                  <a href={href(lang, "/web")} className="hh-try">
                    <MonitorPlay size={18} strokeWidth={2} aria-hidden />
                    {t.heroTry}
                  </a>
                </div>
                <div className="[&_p]:!justify-start">
                  <ActiveDiscountNote />
                </div>
                <SaleCountdown className="mt-5" />
                <p className="hh-assure">
                  <span>
                    <Mail size={15} strokeWidth={2.2} aria-hidden />
                    <em className="hh-long">{t.heroKey[0]}</em>
                    <em className="hh-short">{t.heroKey[1]}</em>
                  </span>
                  <span>
                    <ShieldCheck size={15} strokeWidth={2.2} aria-hidden />
                    {t.heroWithdraw}
                  </span>
                </p>
                <ul className="hh-checks">
                  {t.heroChecks.map(([long, short]) => (
                    <li key={long}>
                      <span className="hh-long">{long}</span>
                      <span className="hh-short">{short}</span>
                    </li>
                  ))}
                </ul>
                <div className="hh-maker">
                  {/* eslint-disable-next-line @next/next/no-img-element -- a 2 KB mark at a fixed size */}
                  <img src="/office/koja-k-mark.webp" alt="" width={34} height={34} />
                  <div>
                    <b>{t.heroMaker}</b>
                    {t.heroSupport}
                  </div>
                </div>
                <p className="hh-foot">{t.heroFoot}</p>
              </div>
              <div className="hh-stage">
                <HeroFilm label={t.heroFilm} className="hh-film" />
                {quote && (
                  <figure className="hh-card hh-review">
                    <div className="hh-review-head">
                      <span className="hh-avatar" aria-hidden>
                        {initials(quote.name)}
                      </span>
                      <div>
                        <div className="hh-who">{quote.name}</div>
                        <div className="hh-when">
                          <span className="text-[#f5a524]">
                            <Stars value={quote.rating} size={13} />
                          </span>
                          {new Date(quote.reviewed_on).toLocaleDateString(locale, { day: "numeric", month: "long", year: "numeric" })}
                        </div>
                      </div>
                    </div>
                    <blockquote>
                      {t.heroQuote[0]}
                      {quote.title && <b>{/[.!?…]$/.test(quote.title) ? quote.title : `${quote.title}.`} </b>}
                      {tidy(quote.body)}
                      {t.heroQuote[1]}
                    </blockquote>
                  </figure>
                )}
                <div className="hh-card hh-bill">
                  <div className="hh-bill-h">
                    {t.heroBill}
                    <sup>1</sup>
                  </div>
                  <div className="hh-bill-l">
                    <span>Adobe CC Pro</span>
                    <span>{money(YEAR_PRICES[listCur].adobe, listCur, lang, true)}</span>
                  </div>
                  <div className="hh-bill-l">
                    <span>Microsoft 365</span>
                    <span>{money(YEAR_PRICES[listCur].ms, listCur, lang, true)}</span>
                  </div>
                  <div className="hh-bill-t">
                    <span>{t.heroBillSum}</span>
                    <s>{money(YEAR_PRICES[listCur].adobe + YEAR_PRICES[listCur].ms, listCur, lang, true)}</s>
                  </div>
                  <div className="hh-bill-k">
                    <span>
                      {/* eslint-disable-next-line @next/next/no-img-element -- a small icon at a fixed size */}
                      <img src="/office/koja-office-icon.svg" alt="" width={20} height={20} />
                      Koja Office
                    </span>
                    <b>
                      <LifetimePrice />
                      <small>{t.heroOnceWord}</small>
                    </b>
                  </div>
                </div>
                <div className="hh-dock">
                  {APPS.map((a) => (
                    <a key={a.slug} href={href(lang, `/software/${a.slug}`)} title={a.name}>
                      {/* Lazy: 36px icons are never the LCP element, and on phones they sit below the film. */}
                      {/* eslint-disable-next-line @next/next/no-img-element -- the optimiser's 96px file, as the app grid loads it */}
                      <img src={`/_next/image?url=${encodeURIComponent(`/apps/${a.slug}/icon.webp`)}&w=96&q=75`} alt={a.name} width={36} height={36} loading="lazy" decoding="async" />
                    </a>
                  ))}
                </div>
                <p className="hh-docklab">{t.heroDock}</p>
              </div>
              {/* phones only (renders nothing elsewhere): after the film, so the film follows the buttons directly */}
              <MobileBuyHint source="software-hero-phone" />
            </div>
          </section>

          {/* The offer in figures: rating, activations (live counts), withdrawal period, devices */}
          <TrustBar lang={lang} reviews={reviews} activations={activations} />

          {/* What it replaces: each Adobe / Microsoft program next to its Koja app (the core message of the ads) */}
          <section id="apps" className="rail scroll-mt-12">
            <SectionBar index={num("replace")} label={t.replaceLabel} meta={t.replaceMeta(SWAP.length)} />
            <div className={`py-14 md:py-20 ${pad}`}>
              <h2 className="display max-w-3xl text-[clamp(2rem,4.2vw,3.6rem)]">{t.replaceTitle}</h2>
              <p className="mt-5 max-w-2xl text-lg leading-relaxed text-muted">{t.replaceText}</p>
              <div className="mt-10">
                <ReplaceGrid apps={APPS.map((a) => ({ slug: a.slug, name: a.name, word: a.word, kind: a.kind }))} lang={lang} />
              </div>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <BuyButton source="software-replace" base="hh-buy" />
                <WebTestButton label={t.webApps} />
              </div>
              <p className="mt-6 text-xs leading-relaxed text-muted">{t.replaceNote}</p>
            </div>
          </section>

          {/* Customer reviews: average, the published reviews, write one (src/components/reviews) */}
          <section id="bewertungen" className="rail crosshairs scroll-mt-12">
            <SectionBar index={num("reviews")} label={lang === "de" ? "Bewertungen" : "Reviews"} meta={lang === "de" ? "Erfahrungen von Kunden" : "What customers say"} />
            <div className={`py-14 md:py-20 ${pad}`}>
              <h2 className="display max-w-3xl text-[clamp(2rem,4.2vw,3.6rem)]" data-reveal>
                {lang === "de" ? (
                  <>
                    Was Kunden über Koja Office <span className="text-highlight">sagen</span>.
                  </>
                ) : (
                  <>
                    What customers <span className="text-highlight">say</span> about Koja Office.
                  </>
                )}
              </h2>
            </div>
            <Reviews lang={lang} initial={reviews} />
          </section>



        </main>
        <Footer offer={false} lang={lang} />
      </OfferDiscount>
    </>
  );
}

// PREVIEW: three headline drafts, picked by HERO_VARIANT.
const HERO_VARIANT = "C" as "A" | "B" | "C";
function HeroHeadline() {
  if (HERO_VARIANT === "A")
    return (
      <h1 className="hh-title hv hv-a">
        <span className="hv-l hv-mark">Koja Office</span>{" "}
        <span className="hv-l hv-alt">
          Die Alternative zu <span className="whitespace-nowrap">Microsoft Office</span> <span className="whitespace-nowrap">&amp; Adobe</span>
        </span>{" "}
        <span className="hv-l hv-blue">
          <span className="whitespace-nowrap">Einmal zahlen.</span> <span className="whitespace-nowrap">Für immer nutzen.</span>
        </span>
      </h1>
    );
  if (HERO_VARIANT === "B")
    return (
      <h1 className="hh-title hv hv-b">
        <span className="hv-l">Die Alternative zu</span>{" "}
        <span className="hv-l">
          <span className="whitespace-nowrap">Microsoft Office</span> <span className="whitespace-nowrap">&amp; Adobe.</span>
        </span>{" "}
        <span className="hv-l hv-blue">
          <span className="whitespace-nowrap">Einmal <LifetimePrice /> zahlen.</span> <span className="whitespace-nowrap">Für immer nutzen.</span>
        </span>
      </h1>
    );
  return (
    <h1 className="hh-title hv hv-c">
      <span className="hv-l">
        <span className="whitespace-nowrap">Einmal zahlen.</span> <span className="whitespace-nowrap hv-blue">Für immer nutzen.</span>
      </span>{" "}
      <span className="hv-l hv-alt">
        Koja Office ist die Alternative zu <span className="whitespace-nowrap">Microsoft Office</span> <span className="whitespace-nowrap">&amp; Adobe</span>
      </span>
    </h1>
  );
}
