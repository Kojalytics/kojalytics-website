import type { ReactNode } from "react";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import OfferDiscount from "@/components/software/OfferDiscount";
import WebTestButton from "@/components/software/WebTestButton";
import BuyButton from "@/components/software/BuyButton";
import MobileBuyHint from "@/components/software/MobileBuyHint";
import OfficeBoxStatic from "@/components/office/OfficeBoxStatic";
import BoxBurst from "@/components/office/BoxBurst";
import SectionStack from "@/components/instrument/SectionStack";
import BoxSpinner from "@/components/office/BoxSpinner";
import ReplaceGrid, { SWAP } from "@/components/home/ReplaceGrid";
import AppShowcase from "@/components/home/AppShowcase";
import TrustBar from "@/components/trust/TrustBar";
import SaleCountdown from "@/components/offer/SaleCountdown";
import Faq, { faqJsonLd } from "@/components/software/Faq";
import Link from "next/link";
import { ArrowUpRight, Lock, MapPin, ShieldCheck } from "lucide-react";
import { softwareFaq } from "@/lib/software-faq";
import { shownActivations } from "@/lib/trust-stats";
import { ARTICLES } from "@/lib/ratgeber";
import { isOfferRunning, offerText, percentText } from "@/lib/offer";
import LifetimePrice, { ActiveDiscountNote } from "@/components/software/LifetimePrice";
import PricingCards from "@/components/software/PricingCards";
import AfterPurchase from "@/components/software/AfterPurchase";
import RunNumbers from "@/components/software/RunNumbers";
import TrackView from "@/components/software/TrackView";
import Reviews, { Stars } from "@/components/reviews/Reviews";
import { configured, publishedSummary, type ReviewSummary } from "@/lib/reviews";
import SectionBar from "@/components/instrument/SectionBar";
import { appInk, appsFor } from "@/lib/apps";
import { TRIAL_DAYS, planText, textPrices } from "@/lib/pricing";
import { getPrices } from "@/lib/price-store";
import { chargedIn, type PriceSettings } from "@/lib/price-settings";
import { SITE_URL, jsonLd } from "@/lib/site";
import { href, type Lang } from "@/lib/i18n";
import { MONTHLY, currencyFor, localizeAll, type Currency } from "@/lib/currency";
import compareDe from "@/content/software-compare.json";
import compareEn from "@/content/software-compare.en.json";

const de = {
  ldDescription:
    "14 Apps für Mac und Windows: Bildbearbeitung, RAW-Fotos, Vektorgrafik, Layout, Interface-Design, Videoschnitt, Motion Graphics, Audio, Textverarbeitung, Tabellen, Präsentationen, PDF und CAD.",
  heroReplaces: "Koja Office ersetzt",
  heroPrice: (price: ReactNode) => <>Einmal <span className="whitespace-nowrap">{price}.</span> Kein Abo.</>,
  heroChips: ["Mac", "Windows", "Bis zu 3 Geräte", "Sofort per E-Mail"],
  heroRating: (avg: string, n: number) => `${avg} von 5 · ${n} Bewertungen`,
  heroLive: (label: string, percent: string, price: string, regular: string) => `${label} läuft · ${percent} · ${price} statt ${regular}`,
  heroTrust: ["14 Tage Widerrufsrecht", "Sichere Zahlung über Stripe", "Firma in Hamburg, Support per E-Mail und Telefon"],
  showLabel: "In Aktion",
  showMeta: "14 Apps · ein Showreel",
  showTitle: (
    <>
      Sieh dir die Apps <span className="text-highlight">in Aktion</span> an.
    </>
  ),
  showText: "So sehen die Koja-Apps aus: echte Bildschirmfotos der aktuellen Version, in Bewegung gesetzt. Tippe auf eine App, oder lass das Showreel einfach laufen.",
  faqLabel: "Häufige Fragen",
  faqMeta: "Kurz beantwortet",
  faqTitle: (
    <>
      Noch <span className="text-highlight">Fragen</span>?
    </>
  ),
  faqMore: "Alle Fragen und Antworten",
  altLabel: "Alternative ohne Abo",
  altMeta: "Adobe · Microsoft Office",
  altTitle: (
    <>
      Die Alternative zu Adobe und Microsoft Office, <span className="text-highlight">ohne Abo</span>.
    </>
  ),
  altText: (once: string) => (
    <>
      Koja Office ist für alle, die eine Alternative zu Adobe Creative Cloud und Microsoft Office suchen und nicht jeden Monat zahlen wollen: 14
      Desktop-Apps für Mac und Windows, die offline laufen und gängige Dateien wie .docx, .xlsx, .pptx, .psd und PDF öffnen. Einmal{" "}
      <span className="whitespace-nowrap">{once}</span> statt Abo. Nicht jede Profi-Funktion der großen Programme ist enthalten; teste die Apps
      deshalb kostenlos mit deinen eigenen Dateien.
    </>
  ),
  altGuides: "Ratgeber: Alternativen im Vergleich",
  altAll: "Alle Ratgeber",
  replaceLabel: "Das ersetzt du",
  replaceMeta: (n: number) => `${n} Programme · 1 Preis`,
  replaceTitle: (
    <>
      Jedes Programm hat sein <span className="text-highlight">Koja</span>-Gegenstück.
    </>
  ),
  replaceText: "Statt Abos bei Adobe und Microsoft: Koja-Apps für Mac und Windows, einmal bezahlt. Tippe auf eine App für Details.",
  replaceMore: "Alle 14 Apps sind im Paket, für Mac und Windows.",
  replaceNote: "Die Koja-Apps bieten nicht jede Funktion der genannten Programme. Adobe, Microsoft, Figma, Autodesk und die Programmnamen sind Marken ihrer Inhaber.",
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
  s2Label: "Preisvergleich",
  s2Meta: "Abo oder einmal zahlen · 5 Jahre",
  s2Title: (
    <>
      Rechne selbst <span className="text-highlight">nach</span>.
    </>
  ),
  billsLabel: "Folgekosten",
  billsMeta: "Nach dem Einmalkauf",
  billsTitle: (
    <>
      Und danach? <span className="text-highlight">Keine Rechnung mehr</span>.
    </>
  ),
  afterLabel: "Nach dem Kauf",
  afterMeta: "5 Schritte · Lizenzschlüssel sofort",
  afterTitle: (
    <>
      Was nach dem Kauf <span className="text-highlight">passiert</span>.
    </>
  ),
  afterText: "Kein Rätselraten: Du bekommst deinen Lizenzschlüssel sofort und richtest die Apps in wenigen Minuten ein. So läuft es ab.",
  s3Label: "Preise",
  s3Meta: "Einmal oder monatlich · Mac und Windows",
  s3Title: (
    <>
      Einmal zahlen. Dauerhaft <span className="text-highlight">nutzen</span>.
    </>
  ),
  s3Text: (once: string, monthly: string) => (
    <>
      Zahle einmal <span className="whitespace-nowrap">{once}</span> und nutze alle 14 Apps ohne Ablaufdatum. Oder bleib für{" "}
      <span className="whitespace-nowrap">{monthly}</span> im Monat und kündige, wann du willst. Erst testen? {TRIAL_DAYS} Tage kostenlos.
    </>
  ),
  s4Label: "Die Apps",
  s4Meta: "Wähle eine App",
  more: (name: string) => `Mehr zu ${name}`,
  next: "Nächster Schritt",
  tryTitle: (
    <>
      Probier es mit <span className="text-highlight">deinen</span> Dateien.
    </>
  ),
  tryText: `Alle 14 Apps ${TRIAL_DAYS} Tage kostenlos, ohne Zahlungsdaten.`,
  download: `Kostenlos laden · ${TRIAL_DAYS} Tage testen`,
  prevApp: "Vorherige App",
  nextApp: "Nächste App",
};

const en: typeof de = {
  ldDescription:
    "14 apps for Mac and Windows: photo editing, RAW photos, vector graphics, layout, interface design, video editing, motion graphics, audio, word processing, spreadsheets, presentations, PDF and CAD.",
  heroReplaces: "Koja Office replaces",
  heroPrice: (price: ReactNode) => <><span className="whitespace-nowrap">{price}</span> once. No subscription.</>,
  heroChips: ["Mac", "Windows", "Up to 3 devices", "Instant email delivery"],
  heroRating: (avg: string, n: number) => `${avg} out of 5 · ${n} reviews`,
  heroLive: (label: string, percent: string, price: string, regular: string) => `${label} is on · ${percent} · ${price} instead of ${regular}`,
  heroTrust: ["14-day right of withdrawal", "Secure payment through Stripe", "Company in Hamburg, support by email and phone"],
  showLabel: "In action",
  showMeta: "14 apps · one showreel",
  showTitle: (
    <>
      See the apps <span className="text-highlight">in action</span>.
    </>
  ),
  showText: "This is what the Koja apps look like: real screenshots of the current version, set in motion. Tap an app, or just let the showreel run.",
  faqLabel: "FAQ",
  faqMeta: "Short answers",
  faqTitle: (
    <>
      Any <span className="text-highlight">questions</span>?
    </>
  ),
  faqMore: "All questions and answers",
  altLabel: "Alternative without a subscription",
  altMeta: "Adobe · Microsoft Office",
  altTitle: (
    <>
      The alternative to Adobe and Microsoft Office, <span className="text-highlight">no subscription</span>.
    </>
  ),
  altText: (once: string) => (
    <>
      Koja Office is for everyone looking for an alternative to Adobe Creative Cloud and Microsoft Office who doesn&apos;t want to pay every month: 14
      desktop apps for Mac and Windows that work offline and open common files such as .docx, .xlsx, .pptx, .psd and PDF.{" "}
      <span className="whitespace-nowrap">{once}</span> once instead of a subscription. Not every pro feature of the big programs is included, so
      try the apps for free with your own files first.
    </>
  ),
  altGuides: "",
  altAll: "",
  replaceLabel: "What it replaces",
  replaceMeta: (n: number) => `${n} programs · 1 price`,
  replaceTitle: (
    <>
      Every program has its <span className="text-highlight">Koja</span> counterpart.
    </>
  ),
  replaceText: "Instead of Adobe and Microsoft subscriptions: Koja apps for Mac and Windows, paid once. Tap an app for details.",
  replaceMore: "All 14 apps are in the bundle, for Mac and Windows.",
  replaceNote: "The Koja apps don't offer every feature of the programs named. Adobe, Microsoft, Figma, Autodesk and the program names are trademarks of their owners.",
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
  s2Label: "Price comparison",
  s2Meta: "Subscription or pay once · 5 years",
  s2Title: (
    <>
      Run the <span className="text-highlight">numbers</span>.
    </>
  ),
  billsLabel: "Ongoing costs",
  billsMeta: "After the one-time purchase",
  billsTitle: (
    <>
      And after that? <span className="text-highlight">No more bills</span>.
    </>
  ),
  afterLabel: "After you buy",
  afterMeta: "5 steps · license key right away",
  afterTitle: (
    <>
      What happens after you <span className="text-highlight">buy</span>.
    </>
  ),
  afterText: "No guesswork: you get your license key right away and set up the apps in a few minutes. Here's how it works.",
  s3Label: "Pricing",
  s3Meta: "Once or monthly · Mac and Windows",
  s3Title: (
    <>
      Pay once. Keep <span className="text-highlight">using it</span>.
    </>
  ),
  s3Text: (once: string, monthly: string) => (
    <>
      Pay <span className="whitespace-nowrap">{once}</span> once and use all 14 apps with no expiry date. Or stay for{" "}
      <span className="whitespace-nowrap">{monthly}</span> a month and cancel whenever you like. Want to try first? {TRIAL_DAYS} days free.
    </>
  ),
  s4Label: "The apps",
  s4Meta: "Pick an app",
  more: (name: string) => `More about ${name}`,
  next: "Next step",
  tryTitle: (
    <>
      Try it with <span className="text-highlight">your</span> files.
    </>
  ),
  tryText: `All 14 apps free for ${TRIAL_DAYS} days, no payment details.`,
  download: `Free download · ${TRIAL_DAYS}-day trial`,
  prevApp: "Previous app",
  nextApp: "Next app",
};

const T = { de, en };

const productJsonLd = (lang: Lang, reviews: ReviewSummary | null, cur: Currency, prices: PriceSettings) => ({
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: "Koja Office",
  alternateName: "Koja-Apps",
  applicationCategory: "MultimediaApplication",
  operatingSystem: "macOS, Windows",
  inLanguage: lang,
  url: SITE_URL + href(lang, "/").replace(/^\/$/, ""),
  image: `${SITE_URL}/og/software.jpg`,
  description: T[lang].ldDescription,
  publisher: { "@type": "Organization", name: "Kojalytics", url: SITE_URL },
  offers: [
    {
      "@type": "Offer",
      name: planText("monthly", lang, cur, prices).name,
      price: (MONTHLY[cur] / 100).toFixed(2),
      priceCurrency: cur,
      url: `${SITE_URL}${href(lang, "/#preise")}`,
      availability: "https://schema.org/InStock",
      priceSpecification: { "@type": "UnitPriceSpecification", price: (MONTHLY[cur] / 100).toFixed(2), priceCurrency: cur, billingDuration: "P1M", unitCode: "MON" },
    },
    {
      "@type": "Offer",
      name: planText("lifetime", lang, cur, prices).name,
      // What the checkout charges today: the sale price while a sale from /admin/preise is on.
      price: (chargedIn(prices, cur) / 100).toFixed(2),
      priceCurrency: cur,
      url: `${SITE_URL}${href(lang, "/#preise")}`,
      availability: "https://schema.org/InStock",
    },
  ],
  // The customer reviews shown on the page (src/components/reviews), so search engines can show the stars.
  ...(reviews && reviews.count > 0
    ? {
        aggregateRating: { "@type": "AggregateRating", ratingValue: reviews.average.toFixed(1), reviewCount: reviews.count, ratingCount: reviews.count, bestRating: "5", worstRating: "1" },
        review: reviews.reviews.slice(0, 20).map((r) => ({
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

/** Guides linked from the homepage's "alternative" section, in this order (German only). */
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
const HERO_TRUST_ICONS = [ShieldCheck, Lock, MapPin];

const two = (n: number) => String(n).padStart(2, "0");

/** The Koja Office homepage (/ and /en). */
export default async function HomeView({ lang }: { lang: Lang }) {
  const t = T[lang];
  // The published reviews, in the HTML and the structured data (the page is rebuilt when the admin changes them).
  const reviews = configured() ? await publishedSummary().catch(() => null) : null;
  // Prices in the currency of the page's language: euros in German, US dollars in English.
  const cur = currencyFor(lang);
  const prices = await getPrices();
  const APPS = appsFor(lang, cur, prices);
  const monthly = planText("monthly", lang, cur, prices).label;
  // In running text the price a buyer pays today: the sale price while a sale is on (textPrices).
  const once = planText("lifetime", lang, cur, textPrices(prices)).label;
  // Koja's own prices in it at the prices from /admin/preise, the sale price while a sale is on.
  const compare = localizeAll(lang === "de" ? compareDe : compareEn, lang, cur, textPrices(prices));
  // The price comparison quotes the competitors' list prices in the page's currency (src/content/software-compare*.json).
  // Section numbers run on without gaps.
  const sections = ["replace", "show", "compare", "reviews", "pricing", "after", "faq", "alt"];
  const num = (id: string) => two(sections.indexOf(id) + 1);
  // Counted from the licence database; null until there are enough to show (src/lib/trust-stats.ts).
  const activations = await shownActivations();
  // The six questions buyers ask before paying, from the full list on /fragen (same order in both languages).
  const allFaq = softwareFaq(lang, cur, prices);
  const faq = [3, 1, 4, 6, 5, 7].map((i) => allFaq[i]).filter(Boolean);
  const offer = isOfferRunning(prices) ? offerText(lang, cur, prices) : null;
  // The guides that compare alternatives, most general first; a guide that doesn't exist (yet) is simply left out.
  const guides = GUIDE_SLUGS.map((slug) => ARTICLES.find((a) => a.slug === slug)).filter((a) => !!a);
  const showcase = APPS.filter((a) => a.demo).map((a) => ({
    slug: a.slug,
    name: a.name,
    word: a.word,
    kind: a.kind,
    benefit: a.benefit,
    ink: appInk(a.color),
    src: a.demo!.src,
    poster: a.demo!.poster,
    href: href(lang, `/software/${a.slug}`),
  }));

  return (
    <>
      <OfferDiscount currency={cur}>
        <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(productJsonLd(lang, reviews, cur, prices))} />
        <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(faqJsonLd(faq))} />
        <TrackView name={lang === "de" ? "software" : "software-en"} />
        <Navigation cta="buy" />
        {/* The chapters as small piles on the right edge while scrolling: read ones on top, coming ones at the bottom */}
        <SectionStack
          items={[
            { id: "start", label: "Koja Office" },
            { id: "apps", label: t.replaceLabel },
            { id: "in-aktion", label: t.showLabel },
            { id: "preisvergleich", label: t.s2Label },
            { id: "bewertungen", label: lang === "de" ? "Bewertungen" : "Reviews" },
            { id: "preise", label: t.s3Label },
            { id: "nach-dem-kauf", label: t.afterLabel },
            { id: "fragen", label: t.faqLabel },
            { id: "alternative", label: "Alternative" },
          ]}
        />

        <main className="koja-office pt-12">
          {/* Hero in the look of the ads: "Koja Office ersetzt [Adobe CC] + [Microsoft Office]", the price, the box */}
          <section id="start" className="relative overflow-hidden border-b border-border bg-[#0b0a16] text-white">
            <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(900px_650px_at_75%_60%,rgba(81,69,229,0.55),transparent_70%),radial-gradient(700px_500px_at_0%_0%,rgba(155,147,255,0.16),transparent_70%)]" />
            <div aria-hidden className="pointer-events-none absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.05)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.05)_1px,transparent_1px)] bg-[size:56px_56px] [mask-image:radial-gradient(900px_700px_at_50%_40%,#000_25%,transparent_80%)]" />
            <div className="relative mx-auto grid max-w-[1440px] items-center gap-8 px-5 pb-12 pt-8 md:px-10 lg:min-h-[calc(100svh-3rem)] lg:grid-cols-[1.25fr_0.75fr] lg:py-12">
              <div>
                {offer && (
                  <p className="offer-live rise-in mb-5 inline-flex items-center gap-2.5 border border-white/20 bg-white/[0.06] px-3 py-1.5 text-[14px] font-semibold [--i:0]">
                    <span aria-hidden className="live-dot" />
                    {t.heroLive(offer.label, percentText(offer.percent, lang), offer.price, offer.regular)}
                  </p>
                )}
                <h1 className="display rise-in text-[clamp(2.3rem,6vw,4.6rem)] leading-[0.95] [--i:1]">
                  {t.heroReplaces}
                  <span className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-3 text-[clamp(1.25rem,2.6vw,2.1rem)] leading-tight">
                    <span className="inline-flex items-center gap-3 whitespace-nowrap">
                      <img src="/brands/cc.svg" alt="" width={44} height={44} className="h-[1.35em] w-[1.35em]" />
                      Adobe Creative Cloud
                    </span>
                    <span className="text-white/50">+</span>
                    <span className="inline-flex items-center gap-3 whitespace-nowrap">
                      <span aria-hidden className="grid h-[1.15em] w-[1.15em] grid-cols-2 gap-[6%]">
                        <i className="bg-[#F25022]" />
                        <i className="bg-[#7FBA00]" />
                        <i className="bg-[#00A4EF]" />
                        <i className="bg-[#FFB900]" />
                      </span>
                      Microsoft Office
                    </span>
                  </span>
                  {/* The price in mint green (.hero-price in globals.css): on the dark stage the indigo highlight is too dim */}
                  <span className="hero-price mt-5 block text-[clamp(1.9rem,4.6vw,3.6rem)] text-[#b9b3ff]">{t.heroPrice(<LifetimePrice />)}</span>
                </h1>
                <ul className="rise-in mt-6 flex flex-wrap gap-2 [--i:2]">
                  {t.heroChips.map((c) => (
                    <li key={c} className="border border-white/20 bg-white/[0.06] px-3 py-1.5 text-[14px] font-semibold">
                      {c}
                    </li>
                  ))}
                </ul>
                <SaleCountdown dark className="rise-in mt-7 [--i:3]" />
                <div className="rise-in mt-8 flex w-full flex-col gap-3 sm:w-auto sm:flex-row [--i:3]">
                  <BuyButton source="software-hero" className="cta-shine" />
                  <WebTestButton className="!border-white/30" />
                </div>
                <div className="text-left [&_.text-muted]:!text-white/70 [&_p]:!justify-start">
                  <ActiveDiscountNote />
                </div>
                {reviews && reviews.count > 0 && (
                  <a href="#bewertungen" className="mt-5 inline-flex items-center gap-2.5 text-[15px] text-white/85 hover:text-white">
                    <span className="text-[#ffd166]">
                      <Stars value={reviews.average} size={17} />
                    </span>
                    {t.heroRating(reviews.average.toLocaleString(lang === "de" ? "de-DE" : "en-US"), reviews.count)}
                  </a>
                )}
                {/* What makes paying safe, right where the decision is made (details in "Nach dem Kauf") */}
                <ul className="rise-in mt-6 grid gap-2.5 text-[14.5px] text-white/85 sm:grid-cols-[auto_auto] sm:justify-start sm:gap-x-7 [--i:4]">
                  {t.heroTrust.map((line, i) => {
                    const Icon = HERO_TRUST_ICONS[i];
                    return (
                      <li key={line} className="flex items-center gap-2.5">
                        <Icon size={17} strokeWidth={2.2} className="shrink-0 text-[#7ee2a1]" aria-hidden />
                        {line}
                      </li>
                    );
                  })}
                </ul>
                <MobileBuyHint source="software-hero-phone" dark />
              </div>
              {/* The box as a real 3D object: sharp artwork planes, server-rendered, swaying by CSS; a drag turns it all the way round */}
              <div className="flex justify-center py-10 lg:py-0">
                <BoxBurst apps={APPS.map((a) => ({ slug: a.slug, name: a.name, word: a.word, href: href(lang, `/software/${a.slug}`) }))} width="clamp(190px, 50vw, 330px)">
                <BoxSpinner hint={lang === "de" ? "Box ziehen · App antippen" : "Drag the box · tap an app"}>
                  <OfficeBoxStatic
                    width="clamp(190px, 50vw, 330px)"
                    sizes="(min-width: 1024px) 330px, 50vw"
                    lang={lang}
                    back={{
                      title: lang === "de" ? "14 Programme inklusive" : "14 apps included",
                      apps: APPS.map((a) => ({ name: a.word, color: a.color })),
                      footer: lang === "de" ? "Einmalkauf · Kein Abo · Mac + Windows" : "One-time purchase · No subscription · Mac + Windows",
                    }}
                  />
                </BoxSpinner>
                </BoxBurst>
              </div>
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
              <p className="mt-5 text-[15px] text-muted">{t.replaceMore}</p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <BuyButton source="software-replace" />
                <WebTestButton label={t.webApps} />
              </div>
              <p className="mt-6 text-xs leading-relaxed text-muted">{t.replaceNote}</p>
            </div>
          </section>

          {/* The apps moving: the demo loops of the app pages as one showreel */}
          <section id="in-aktion" className="rail crosshairs scroll-mt-12">
            <SectionBar index={num("show")} label={t.showLabel} meta={t.showMeta} />
            <div className={`py-14 md:py-20 ${pad}`}>
              <h2 className="display max-w-3xl text-[clamp(2rem,4.2vw,3.6rem)]" data-reveal>
                {t.showTitle}
              </h2>
              <p className="mt-5 max-w-2xl text-lg leading-relaxed text-muted" data-reveal>
                {t.showText}
              </p>
            </div>
            <AppShowcase apps={showcase} lang={lang} />
            <div className={`flex flex-col gap-3 border-t border-border py-8 sm:flex-row ${pad}`}>
              <BuyButton source="software-showreel" />
              <WebTestButton label={t.webApps} />
            </div>
          </section>

          {/* Price comparison */}
          <section id="preisvergleich" className="rail crosshairs scroll-mt-12">
            <SectionBar index={num("compare")} label={t.s2Label} meta={t.s2Meta} />
            <div className={`py-14 md:py-20 ${pad}`}>
              <h2 className="display max-w-3xl text-[clamp(2rem,4.2vw,3.6rem)]" data-reveal>
                {t.s2Title}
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

          {/* Pricing */}
          <section id="preise" className="rail crosshairs scroll-mt-12">
            <SectionBar index={num("pricing")} label={t.s3Label} meta={t.s3Meta} />
            <div className={`py-14 md:py-20 ${pad}`}>
              <h2 className="display max-w-3xl text-[clamp(2rem,4.2vw,3.6rem)]" data-reveal>
                {t.s3Title}
              </h2>
              <p className="mt-5 max-w-2xl text-lg leading-relaxed text-muted" data-reveal>
                {t.s3Text(once, monthly)}
              </p>
              <div className="mt-12">
                <PricingCards source="software-pricing" />
              </div>
            </div>
          </section>

          {/* After you buy: the real steps from paying to working apps, and the facts that make buying safe */}
          <section id="nach-dem-kauf" className="rail crosshairs scroll-mt-12">
            <SectionBar index={num("after")} label={t.afterLabel} meta={t.afterMeta} />
            <div className={`py-14 md:py-20 ${pad}`}>
              <h2 className="display max-w-3xl text-[clamp(2rem,4.2vw,3.6rem)]" data-reveal>
                {t.afterTitle}
              </h2>
              <p className="mt-5 max-w-2xl text-lg leading-relaxed text-muted" data-reveal>
                {t.afterText}
              </p>
              <div className="mt-12">
                <AfterPurchase lang={lang} film />
              </div>
            </div>
          </section>

          {/* The questions buyers ask before paying; the full list lives on /fragen */}
          <section id="fragen" className="rail crosshairs scroll-mt-12">
            <SectionBar index={num("faq")} label={t.faqLabel} meta={t.faqMeta} />
            <div className={`py-14 md:py-20 ${pad}`}>
              <h2 className="display max-w-3xl text-[clamp(2rem,4.2vw,3.6rem)]" data-reveal>
                {t.faqTitle}
              </h2>
              <div className="mt-10" data-reveal>
                <Faq items={faq} />
              </div>
              <Link href={href(lang, "/fragen")} className="link-hud mt-8">
                {t.faqMore} <ArrowUpRight size={14} aria-hidden />
              </Link>
            </div>
          </section>

          {/* What people search for, said plainly, with the guides that compare the alternatives; then the last buy button */}
          <section id="alternative" className="rail crosshairs scroll-mt-12">
            <SectionBar index={num("alt")} label={t.altLabel} meta={t.altMeta} />
            <div className={`py-14 md:py-20 ${pad}`}>
              <h2 className="display max-w-4xl text-[clamp(2rem,4.2vw,3.6rem)]" data-reveal>
                {t.altTitle}
              </h2>
              <p className="mt-5 max-w-3xl text-lg leading-relaxed text-muted" data-reveal>
                {t.altText(once)}
              </p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row" data-reveal>
                <BuyButton source="software-final" />
                <WebTestButton label={t.webApps} />
              </div>
            </div>
            {lang === "de" && guides.length > 0 && (
              <>
                <p className={`hud border-t border-border py-4 ${pad}`}>{t.altGuides}</p>
                <ul className="cells grid-cols-1 border-y border-border sm:grid-cols-2 lg:grid-cols-3">
                  {guides.map((a, i) => (
                    <li key={a.slug} data-reveal style={{ ["--i" as string]: i % 3 }}>
                      <Link href={`/ratgeber/${a.slug}`} prefetch={false} className="group flex min-h-[72px] items-center justify-between gap-4 px-5 py-4 md:px-8">
                        <span className="text-[16px] font-semibold leading-snug group-hover:text-accent">{a.navTitle}</span>
                        <ArrowUpRight size={16} className="shrink-0 text-faint group-hover:text-accent" aria-hidden />
                      </Link>
                    </li>
                  ))}
                </ul>
                <div className={`py-6 ${pad}`}>
                  <Link href="/ratgeber" className="link-hud">
                    {t.altAll} <ArrowUpRight size={14} aria-hidden />
                  </Link>
                </div>
              </>
            )}
          </section>

        </main>
        <Footer offer={false} lang={lang} />
      </OfferDiscount>
    </>
  );
}
