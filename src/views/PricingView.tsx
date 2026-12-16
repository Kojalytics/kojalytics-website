import type { ReactNode } from "react";
import { Download, FileText, Headset, Infinity as Forever, KeyRound, Laptop, LayoutGrid, Mail, RefreshCw, ShieldCheck, ShoppingBag, WifiOff } from "lucide-react";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import SectionBar from "@/components/instrument/SectionBar";
import OfferDiscount from "@/components/software/OfferDiscount";
import BuyButton from "@/components/software/BuyButton";
import WebTestButton from "@/components/software/WebTestButton";
import TrialLink from "@/components/software/TrialLink";
import LifetimePrice from "@/components/software/LifetimePrice";
import TrackView from "@/components/software/TrackView";
import Faq, { faqJsonLd } from "@/components/software/Faq";
import PlanPrice, { LifetimeNow, PlanCta, Saved } from "@/components/pricing/PlanPrice";
import AppIcon from "@/components/ui/app-icon";
import OfficeBoxStatic from "@/components/office/OfficeBoxStatic";
import { Stars } from "@/components/reviews/Reviews";
import { configured, publishedSummary } from "@/lib/reviews";
import { AppName } from "@/components/ui/app-name";
import { appsFor } from "@/lib/apps";
import { planText } from "@/lib/pricing";
import { getPrices } from "@/lib/price-store";
import { chargedIn } from "@/lib/price-settings";
import { softwareFaq } from "@/lib/software-faq";
import { currencyFor, money } from "@/lib/currency";
import { YEAR_PRICES } from "@/lib/subscription-prices";
import { KOJA_OFFICE_ID, ORGANIZATION_REF, SITE_URL, jsonLd } from "@/lib/site";
import { href, type Lang } from "@/lib/i18n";
import "@/components/pricing/pricing.css";

const YEARS = [1, 2, 3, 4, 5];

const de = {
  pill: "Kein Abo · 14 Apps · Mac und Windows",
  title: "Ein Kauf.",
  titleHl: "Kein Abo.",
  sub: "Alle 14 Koja-Apps für Mac und Windows, auf bis zu 3 Geräten.",
  plans: {
    lifetime: { name: "Koja Office 2027 · Einmalkauf", items: ["Alle 14 Apps: Office, PDF, Foto, Video, Audio und CAD", "Für immer deins, ohne Ablaufdatum", "Updates kostenlos über den Kojalytics Launcher", "Bis zu 3 Geräte, Mac und Windows gemischt", "Kein Abo: nichts verlängert sich, nichts zu kündigen"] },
  },
  key: "Lizenzschlüssel sofort per E-Mail",
  withdraw: "14 Tage Widerrufsrecht",
  rating: (avg: string, n: number): ReactNode => <><b>{avg} von 5</b> · {n} Kundenbewertungen</>,
  stepsLabel: "So einfach geht's",
  stepsMeta: "In 3 Minuten startklar",
  stepsTitle: (
    <>
      Kaufen, Schlüssel bekommen, <span className="text-highlight">loslegen</span>.
    </>
  ),
  steps: [
    { icon: "buy", title: "Einmal bezahlen", text: "Sicher über Stripe mit Karte, PayPal oder Klarna. Kein Konto nötig." },
    { icon: "key", title: "Schlüssel sofort da", text: "Dein Lizenzschlüssel steht direkt auf der Danke-Seite und kommt per E-Mail." },
    { icon: "download", title: "Installieren und loslegen", text: "Kojalytics Launcher laden, Schlüssel einfügen, die Apps installieren, die du brauchst." },
  ],
  promise: "Nicht zufrieden? Du hast 14 Tage Widerrufsrecht.",
  pay: "Bezahlen mit",
  payWith: ["Karte", "PayPal", "Klarna"],
  tryFirst: "Erst testen?",
  saveLabel: "Was du sparst",
  saveMeta: "Adobe und Microsoft im Vergleich",
  saveTitle: (both: string): ReactNode => (
    <>
      Adobe und Microsoft zusammen: <span className="text-highlight whitespace-nowrap">{both}</span> im Jahr.
    </>
  ),
  saveText: (koja: ReactNode): ReactNode => <>Koja Office kostet einmal {koja}. Danach zahlst du nichts mehr.</>,
  savedYear: "gespart im ersten Jahr",
  savedFive: "gespart in 5 Jahren",
  bill: "Im Abo, pro Jahr",
  together: "Zusammen",
  once: "einmal",
  stamp: "Du sparst",
  chart: "Kosten über 5 Jahre",
  year: (n: number) => `Jahr ${n}`,
  whyLabel: "Vorteile",
  whyMeta: "Was Koja Office ausmacht",
  whyTitle: (
    <>
      Alles drin. <span className="text-highlight">Nichts</span> extra.
    </>
  ),
  why: [
    { icon: "forever", title: "Kein Abo", text: "Einmal zahlen, keine Verlängerung." },
    { icon: "apps", title: "14 Apps", text: "Büro, PDF, Foto, Video, Audio und CAD." },
    { icon: "laptop", title: "Mac und Windows", text: "Bis zu 3 Geräte, gemischt." },
    { icon: "offline", title: "Läuft offline", text: "Ohne Konto, ohne Cloud-Zwang." },
    { icon: "files", title: "Öffnet deine Dateien", text: ".docx · .xlsx · .pptx · .psd · .pdf" },
    { icon: "updates", title: "Updates inklusive", text: "Kostenlos über den Launcher." },
    { icon: "mail", title: "Sofort startklar", text: "Lizenzschlüssel sofort per E-Mail." },
    { icon: "support", title: "Support aus Hamburg", text: "Persönlich per E-Mail und Telefon." },
  ],
  appsLabel: "Im Paket",
  appsMeta: "14 Apps · 1 Preis",
  appsTitle: (
    <>
      14 Apps. Ein <span className="text-highlight">Preis</span>.
    </>
  ),
  faqLabel: "Fragen",
  faqMeta: "Zu Preisen und Test",
  faqTitle: (
    <>
      Häufige <span className="text-highlight">Fragen</span>
    </>
  ),
  finalTitle: (price: ReactNode): ReactNode => <>Alle 14 Apps. Einmal {price}.</>,
  finalText: "Kein Abo, keine Verlängerung. Mac und Windows.",
  offerOnce: "Dauerhaft, alle 14 Koja-Apps",
};

const en: typeof de = {
  pill: "No subscription · 14 apps · Mac and Windows",
  title: "One purchase.",
  titleHl: "No subscription.",
  sub: "All 14 Koja apps for Mac and Windows, on up to 3 devices.",
  plans: {
    lifetime: { name: "Koja Office 2027 · One-time purchase", items: ["All 14 apps: office, PDF, photo, video, audio and CAD", "Yours for good, no expiry date", "Free updates through the Kojalytics Launcher", "Up to 3 devices, any mix of Mac and Windows", "No subscription: nothing renews, nothing to cancel"] },
  },
  key: "License key by email right away",
  withdraw: "14-day right of withdrawal",
  rating: (avg: string, n: number): ReactNode => <><b>{avg} out of 5</b> · {n} customer reviews</>,
  stepsLabel: "How it works",
  stepsMeta: "Ready in 3 minutes",
  stepsTitle: (
    <>
      Buy, get your key, <span className="text-highlight">get going</span>.
    </>
  ),
  steps: [
    { icon: "buy", title: "Pay once", text: "Securely through Stripe with card, PayPal or Klarna. No account needed." },
    { icon: "key", title: "Your key right away", text: "Your license key appears on the thank-you page and arrives by email." },
    { icon: "download", title: "Install and start", text: "Get the Kojalytics Launcher, paste your key, install the apps you need." },
  ],
  promise: "Not happy? You have a 14-day right of withdrawal.",
  pay: "Pay with",
  payWith: ["Card", "PayPal", "Klarna"],
  tryFirst: "Try first?",
  saveLabel: "What you save",
  saveMeta: "Adobe and Microsoft compared",
  saveTitle: (both: string): ReactNode => (
    <>
      Adobe and Microsoft together: <span className="text-highlight whitespace-nowrap">{both}</span> a year.
    </>
  ),
  saveText: (koja: ReactNode): ReactNode => <>Koja Office costs {koja} once. After that you pay nothing.</>,
  savedYear: "saved in the first year",
  savedFive: "saved over 5 years",
  bill: "Subscription, per year",
  together: "Together",
  once: "once",
  stamp: "You save",
  chart: "Cost over 5 years",
  year: (n: number) => `Year ${n}`,
  whyLabel: "Benefits",
  whyMeta: "What makes Koja Office",
  whyTitle: (
    <>
      Everything in. <span className="text-highlight">Nothing</span> extra.
    </>
  ),
  why: [
    { icon: "forever", title: "No subscription", text: "Pay once, no renewal." },
    { icon: "apps", title: "14 apps", text: "Office, PDF, photo, video, audio and CAD." },
    { icon: "laptop", title: "Mac and Windows", text: "Up to 3 devices, mixed." },
    { icon: "offline", title: "Works offline", text: "No account, no cloud lock-in." },
    { icon: "files", title: "Opens your files", text: ".docx · .xlsx · .pptx · .psd · .pdf" },
    { icon: "updates", title: "Updates included", text: "Free through the launcher." },
    { icon: "mail", title: "Ready right away", text: "License key by email right away." },
    { icon: "support", title: "Support from Hamburg", text: "Personal, by email and phone." },
  ],
  appsLabel: "In the bundle",
  appsMeta: "14 apps · 1 price",
  appsTitle: (
    <>
      14 apps. One <span className="text-highlight">price</span>.
    </>
  ),
  faqLabel: "Questions",
  faqMeta: "About pricing and testing",
  faqTitle: (
    <>
      Frequently asked <span className="text-highlight">questions</span>
    </>
  ),
  finalTitle: (price: ReactNode): ReactNode => <>All 14 apps. {price} once.</>,
  finalText: "No subscription, no renewal. Mac and Windows.",
  offerOnce: "One-time purchase, all 14 Koja apps",
};

const T = { de, en };

const ICONS: Record<string, ReactNode> = {
  forever: <Forever size={22} strokeWidth={2} aria-hidden />,
  apps: <LayoutGrid size={20} strokeWidth={2} aria-hidden />,
  laptop: <Laptop size={21} strokeWidth={2} aria-hidden />,
  offline: <WifiOff size={20} strokeWidth={2} aria-hidden />,
  files: <FileText size={20} strokeWidth={2} aria-hidden />,
  updates: <RefreshCw size={20} strokeWidth={2} aria-hidden />,
  mail: <Mail size={20} strokeWidth={2} aria-hidden />,
  support: <Headset size={20} strokeWidth={2} aria-hidden />,
  buy: <ShoppingBag size={20} strokeWidth={2} aria-hidden />,
  key: <KeyRound size={20} strokeWidth={2} aria-hidden />,
  download: <Download size={20} strokeWidth={2} aria-hidden />,
};

const pad = "px-5 md:px-10";

/**
 * The pricing page (/preise, /en/pricing) in the look of the Koja Office hero: the one-time purchase as a card (since December 2026 the only plan), what Adobe and
 * Microsoft cost together against the one-time price (the bill of the hero, bigger, and five years as bars), the
 * benefits, the 14 apps, the pricing questions. Prices follow /admin/preise and an active discount code or sale.
 */
export default async function PricingView({ lang }: { lang: Lang }) {
  const t = T[lang];
  const cur = currencyFor(lang);
  const prices = await getPrices();
  const reviews = configured() ? await publishedSummary().catch(() => null) : null;
  const apps = appsFor(lang, cur, prices);
  // Competitors' list prices: euros on German pages, dollars on English ones (src/lib/subscription-prices.ts).
  const list = YEAR_PRICES[cur === "USD" ? "USD" : "EUR"];
  const both = list.adobe + list.ms;
  const lifetime = planText("lifetime", lang, cur, prices).cents;
  const faq = (() => {
    const all = softwareFaq(lang, cur, prices);
    return [all[0], all[1], all[2], all[5], all[4]];
  })();
  const url = `${SITE_URL}${href(lang, "/preise")}`;
  const offersJsonLd = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    // Same id and category as on / and /en (HomeView.tsx): one product.
    "@id": KOJA_OFFICE_ID,
    name: "Koja Office",
    applicationCategory: "BusinessApplication",
    operatingSystem: "macOS, Windows",
    inLanguage: lang,
    url,
    publisher: ORGANIZATION_REF,
    offers: [
      { "@type": "Offer", name: t.offerOnce, price: (chargedIn(prices, cur) / 100).toFixed(2), priceCurrency: cur, url, availability: "https://schema.org/InStock" },
    ],
  };

  return (
    <OfferDiscount currency={cur}>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(offersJsonLd)} />
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(faqJsonLd(faq))} />
      <TrackView name={lang === "de" ? "preise" : "pricing-en"} />
      <Navigation cta="buy" />
      <main className="koja-office pt-12">
        {/* Hero: the promise, the one-time purchase, what comes with every purchase */}
        <section className="pr-hero">
          <div className="pr-wrap">
            {reviews && reviews.count > 0 ? (
              <a href={href(lang, "/") + "#bewertungen"} className="pr-pill pr-rating rise-in">
                <span className="text-[#f5a524]">
                  <Stars value={reviews.average} size={15} />
                </span>
                <span>{t.rating(reviews.average.toLocaleString(lang === "de" ? "de-DE" : "en-US"), reviews.count)}</span>
              </a>
            ) : (
              <p className="pr-pill rise-in">{t.pill}</p>
            )}
            <h1 className="pr-title rise-in [--i:1]">
              {t.title} <span>{t.titleHl}</span>
            </h1>
            <p className="pr-sub rise-in [--i:2]">{t.sub}</p>

            <div className="pr-offer rise-in [--i:3]">
              <div className="pr-box">
                <OfficeBoxStatic width="clamp(200px, 24vw, 300px)" sizes="(min-width: 1024px) 300px, 220px" tone="light" lang={lang} />
              </div>
              <article className="pr-card pr-best">
                <h2 className="pr-plan">{t.plans.lifetime.name}</h2>
                <PlanPrice plan="lifetime" />
                <ul className="pr-list">
                  {t.plans.lifetime.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
                <BuyButton plan="lifetime" source="pricing-lifetime" base="hh-buy" className="w-full">
                  <ShoppingBag size={18} strokeWidth={2.2} aria-hidden />
                  <PlanCta plan="lifetime" />
                </BuyButton>
                <p className="pr-promise">
                  <ShieldCheck size={15} strokeWidth={2.2} aria-hidden />
                  {t.promise}
                </p>
              </article>
            </div>

            <div className="pr-trust rise-in [--i:4]">
              <p className="hh-assure">
                <span>
                  <Mail size={15} strokeWidth={2.2} aria-hidden />
                  {t.key}
                </span>
                <span>
                  <ShieldCheck size={15} strokeWidth={2.2} aria-hidden />
                  {t.withdraw}
                </span>
              </p>
              <p className="hh-pay">
                {t.pay}
                {t.payWith.map((m) => (
                  <i key={m}>{m}</i>
                ))}
              </p>
            </div>

            <div className="pr-try rise-in [--i:5]">
              <span>{t.tryFirst}</span>
              <WebTestButton />
            </div>
            <TrialLink source="pricing" className="text-center" />
          </div>
        </section>

        {/* 01 How buying works: three steps */}
        <section className="rail crosshairs">
          <SectionBar index="01" label={t.stepsLabel} meta={t.stepsMeta} />
          <div className={`py-14 md:py-20 ${pad}`}>
            <h2 className="display max-w-3xl text-[clamp(2rem,4.2vw,3.6rem)]" data-reveal>
              {t.stepsTitle}
            </h2>
            <ol className="pr-steps">
              {t.steps.map((st, i) => (
                <li key={st.title} data-reveal style={{ ["--i" as string]: i }}>
                  <span className="pr-step-n">{String(i + 1).padStart(2, "0")}</span>
                  <span className="pr-why-icon">{ICONS[st.icon]}</span>
                  <h3>{st.title}</h3>
                  <p>{st.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* 02 What Adobe and Microsoft cost together against the one-time price */}
        <section className="rail crosshairs">
          <SectionBar index="02" label={t.saveLabel} meta={t.saveMeta} />
          <div className={`py-14 md:py-20 ${pad}`}>
            <div className="pr-save">
              <div>
                <h2 className="display max-w-xl text-[clamp(1.9rem,3vw,2.7rem)]" data-reveal>
                  {t.saveTitle(money(both, cur, lang, true))}
                </h2>
                <p className="mt-5 max-w-lg text-lg leading-relaxed text-muted" data-reveal>
                  {t.saveText(<LifetimeNow />)}
                </p>
                <div className="pr-stats" data-reveal>
                  <div>
                    <b>
                      <Saved yearly={both} years={1} />
                    </b>
                    <span>{t.savedYear}</span>
                  </div>
                  <div>
                    <b>
                      <Saved yearly={both} years={5} />
                    </b>
                    <span>{t.savedFive}</span>
                  </div>
                </div>
              </div>

              <div className="pr-bill" data-reveal>
                <div className="pr-bill-h">
                  {t.bill}
                </div>
                <div className="pr-bill-l">
                  <span>
                    {/* eslint-disable-next-line @next/next/no-img-element -- a brand mark at a fixed size */}
                    <img src="/brands/cc.svg" alt="" width={26} height={26} />
                    Adobe Creative Cloud Pro
                  </span>
                  <span>{money(list.adobe, cur, lang, true)}</span>
                </div>
                <div className="pr-bill-l">
                  <span>
                    <span className="pr-ms" aria-hidden>
                      {["word", "excel", "ppt", "outlook"].map((b) => (
                        // eslint-disable-next-line @next/next/no-img-element -- brand marks at a fixed size
                        <img key={b} src={`/brands/${b}.svg`} alt="" width={16} height={16} />
                      ))}
                    </span>
                    Microsoft 365
                  </span>
                  <span>{money(list.ms, cur, lang, true)}</span>
                </div>
                <div className="pr-bill-t">
                  <span>{t.together}</span>
                  <s>{money(both, cur, lang, true)}</s>
                </div>
                <div className="pr-bill-k">
                  <span>
                    {/* eslint-disable-next-line @next/next/no-img-element -- a small icon at a fixed size */}
                    <img src="/office/koja-office-icon.svg" alt="" width={28} height={28} />
                    Koja Office
                  </span>
                  <b>
                    <LifetimePrice />
                    <small>{t.once}</small>
                  </b>
                </div>
                <p className="pr-stamp" aria-hidden>
                  <small>{t.stamp}</small>
                  <Saved yearly={both} years={1} />
                </p>
              </div>
            </div>

            {/* Five years as bars: the subscriptions climb every year, the one-time price stays */}
            <figure className="pr-chart" data-reveal>
              <figcaption>
                <b>{t.chart}</b>
                <span className="pr-legend">
                  <i className="pr-k-adobe">Adobe CC Pro</i>
                  <i className="pr-k-ms">Microsoft 365</i>
                  <i className="pr-k-koja">Koja Office</i>
                </span>
              </figcaption>
              <ol className="pr-bars">
                {YEARS.map((y, i) => (
                  <li key={y} style={{ ["--i" as string]: i }}>
                    <div className="pr-pair">
                      <div className="pr-sub-bar" style={{ ["--h" as string]: `${(y * both * 100) / (5 * both)}%` }}>
                        <em>{money(Math.round((y * both) / 100) * 100, cur, lang)}</em>
                        <span className="pr-seg-ms" style={{ flexGrow: list.ms }} />
                        <span className="pr-seg-adobe" style={{ flexGrow: list.adobe }} />
                      </div>
                      <div className="pr-koja-bar" style={{ ["--h" as string]: `${Math.max((lifetime * 100) / (5 * both), 1.2)}%` }}>
                        <em>
                          <LifetimeNow />
                        </em>
                      </div>
                    </div>
                    <span className="pr-year">{t.year(y)}</span>
                  </li>
                ))}
              </ol>
            </figure>
          </div>
        </section>

        {/* 03 Benefits */}
        <section className="rail crosshairs">
          <SectionBar index="03" label={t.whyLabel} meta={t.whyMeta} />
          <div className={`py-14 md:py-20 ${pad}`}>
            <h2 className="display max-w-3xl text-[clamp(2rem,4.2vw,3.6rem)]" data-reveal>
              {t.whyTitle}
            </h2>
            <ul className="pr-why">
              {t.why.map((w, i) => (
                <li key={w.title} data-reveal style={{ ["--i" as string]: i % 4 }}>
                  <span className="pr-why-icon">{ICONS[w.icon]}</span>
                  <h3>{w.title}</h3>
                  <p>{w.text}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* 04 The 14 apps */}
        <section className="rail crosshairs">
          <SectionBar index="04" label={t.appsLabel} meta={t.appsMeta} />
          <div className={`py-14 md:py-20 ${pad}`}>
            <h2 className="display max-w-3xl text-[clamp(2rem,4.2vw,3.6rem)]" data-reveal>
              {t.appsTitle}
            </h2>
            <ul className="pr-apps" data-reveal>
              {apps.map((a) => (
                <li key={a.slug}>
                  <a href={href(lang, `/software/${a.slug}`)} title={a.name}>
                    <AppIcon slug={a.slug} name={a.name} size={56} lang={lang} />
                    <span>
                      <AppName word={a.word} />
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* 05 Questions about pricing and testing */}
        <section className="rail crosshairs">
          <SectionBar index="05" label={t.faqLabel} meta={t.faqMeta} />
          <div className={`py-14 md:py-20 ${pad}`}>
            <h2 className="display max-w-3xl text-[clamp(2rem,4.2vw,3.6rem)]" data-reveal>
              {t.faqTitle}
            </h2>
            <div className="mt-10">
              <Faq items={faq} />
            </div>
          </div>
        </section>

        {/* Last word: dark band with both buttons */}
        <section className="rail">
          <div className={`py-14 md:py-20 ${pad}`}>
            <div className="pr-final" data-reveal>
              <h2>{t.finalTitle(<LifetimePrice />)}</h2>
              <p>{t.finalText}</p>
              <div className="hh-ctas flex-wrap justify-center">
                <BuyButton source="pricing-final" base="hh-buy" />
                <WebTestButton />
              </div>
              <TrialLink source="pricing-final" className="on-dark" />
            </div>
          </div>
        </section>
      </main>
      <Footer offer={false} lang={lang} />
    </OfferDiscount>
  );
}
