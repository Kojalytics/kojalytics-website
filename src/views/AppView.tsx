import type { ReactNode } from "react";
import { existsSync } from "node:fs";
import path from "node:path";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowUpRight, Check, Info, Mail, Minus, ShieldCheck } from "lucide-react";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import OfferDiscount from "@/components/software/OfferDiscount";
import RichText from "@/components/RichText";
import MacWindow from "@/components/ui/mac-window";
import AppIcon from "@/components/ui/app-icon";
import BuyButton from "@/components/software/BuyButton";
import WebTestButton from "@/components/software/WebTestButton";
import AppDemo from "@/components/software/AppDemo";
import HeroFilm from "@/components/home/HeroFilm";
import PricingCards from "@/components/software/PricingCards";
import TrackView from "@/components/software/TrackView";
import Faq, { faqJsonLd } from "@/components/software/Faq";
import SectionBar from "@/components/instrument/SectionBar";
import { appInk, appsFor, shotFor } from "@/lib/apps";
import { hasWebApp } from "@/lib/web-apps";
import { ARTICLES } from "@/lib/ratgeber";
import { planText } from "@/lib/pricing";
import { getPrices } from "@/lib/price-store";
import { chargedIn } from "@/lib/price-settings";
import { softwareFaq } from "@/lib/software-faq";
import { ORGANIZATION_REF, SITE_URL, jsonLd } from "@/lib/site";
import { href, type Lang } from "@/lib/i18n";
import { MONTHLY, currencyFor } from "@/lib/currency";
import { AppName } from "@/components/ui/app-name";

const de = {
  offerMonthly: "Monatlich, alle 14 Koja-Apps",
  offerOnce: "Dauerhaft, alle 14 Koja-Apps",
  crumbs: "Brotkrumen",
  film: (name: string) => `Film: ${name} auf einem Laptop, bei einer echten Aufgabe`,
  tryApp: (name: string) => `${name} sofort im Browser testen`,
  heroKey: "Lizenzschlüssel sofort per E-Mail",
  heroWithdraw: "14 Tage Widerrufsrecht",
  keyPoints: "Das Wichtigste",
  demoLabel: "In Aktion",
  demoMeta: (name: string, seconds: number) => `${name} · ${seconds} Sekunden`,
  demoTitle: (name: string): ReactNode => (
    <>
      So arbeitest du mit <span className="text-highlight">{name}</span>
    </>
  ),
  demoText: (n: number, seconds: number) => `${n} Funktionen in ${seconds} Sekunden. Wähle eine Funktion, um direkt dorthin zu springen.`,
  featLabel: "Funktionen",
  featMeta: (n: number) => `${n} Funktionen im Überblick`,
  featTitle: (name: string): ReactNode => (
    <>
      Was du mit {name} <span className="text-highlight">machen</span> kannst
    </>
  ),
  galLabel: "Bildschirmfotos",
  galMeta: "Aktuelle Version",
  galTitle: (name: string): ReactNode => (
    <>
      So sieht <span className="text-highlight">{name}</span> aus
    </>
  ),
  swLabel: "Umstieg",
  swMeta: (from: string, to: string) => `Von ${from} zu ${to}`,
  cmpTitle: (name: string, other: string) => `${name} und ${other} im Vergleich`,
  fitLabel: "Für wen",
  fitMeta: "Ehrlich vorab",
  fitYes: "Passt zu dir, wenn …",
  fitNo: "Eher nicht, wenn …",
  formats: "Dateiformate",
  pkgLabel: "Im Paket",
  pkgMeta: "14 Apps · 1 Preis",
  pkgTitle: (
    <>
      Plus 12 weitere Apps <span className="text-highlight">ohne</span> Aufpreis
    </>
  ),
  allApps: "Alle Apps ansehen",
  priceLabel: "Preise",
  priceMeta: "Einmal oder monatlich · Mac und Windows",
  priceTitle: (name: string): ReactNode => (
    <>
      {name} und 12 weitere Apps. Ein <span className="text-highlight">Preis</span>.
    </>
  ),
  priceText: (once: string, monthly: string, web: boolean): ReactNode => (
    <>
      Einmalig <span className="whitespace-nowrap">{once}</span> für alle 14 Apps, ohne Abo. Oder{" "}
      <span className="whitespace-nowrap">{monthly}</span> im Monat, jederzeit online kündbar.{" "}
      {web ? "Vorher kostenlos im Browser testen." : "14 Tage Widerrufsrecht."}
    </>
  ),
  faqLabel: "Fragen",
  faqMeta: (name: string) => `Zu ${name}`,
  faqTitle: (name: string): ReactNode => (
    <>
      Häufige <span className="text-highlight">Fragen</span> zu {name}
    </>
  ),
  finalTitle: (name: string, web: boolean): ReactNode =>
    web ? (
      <>
        {name} <span className="text-highlight">kostenlos</span> im Browser testen
      </>
    ) : (
      <>
        {name} einmal kaufen. <span className="text-highlight">Für immer.</span>
      </>
    ),
  finalText: (monthly: string, once: string, web: boolean): ReactNode =>
    web ? (
      <>
        Ohne Installation und ohne Konto, mit deinen eigenen Dateien. Passt es, kaufst du alle 14 Apps einmalig für{" "}
        <span className="whitespace-nowrap">{once}</span> oder nimmst sie für <span className="whitespace-nowrap">{monthly}</span> im Monat.
      </>
    ) : (
      <>
        Für Mac und Windows, offline und ohne Konto. Alle 14 Apps einmalig für <span className="whitespace-nowrap">{once}</span> oder für{" "}
        <span className="whitespace-nowrap">{monthly}</span> im Monat, mit 14 Tagen Widerrufsrecht.
      </>
    ),
  otherApps: "Weitere Koja-Apps im Browser testen",
  bundleTitle: "Alle 14 Apps in einem Kauf",
  bundleText: (name: string, named: string[], more: number) =>
    `Der Preis gilt für das ganze Paket: ${name} plus ${named.join(", ")} und ${more} weitere Apps, für Mac und Windows.`,
  trademark: (product: string, owner: string, name: string) =>
    `${product} ist eine Marke von ${owner}${owner.endsWith(".") ? "" : "."} ${name} steht in keiner Verbindung zu ${owner} und wird von ${owner} weder unterstützt noch empfohlen.`,
};

const en: typeof de = {
  offerMonthly: "Monthly, all 14 Koja apps",
  offerOnce: "One-time purchase, all 14 Koja apps",
  crumbs: "Breadcrumb",
  film: (name: string) => `Film: ${name} on a laptop, doing a real task`,
  tryApp: (name: string) => `Try ${name} in your browser`,
  heroKey: "License key by email right away",
  heroWithdraw: "14-day right of withdrawal",
  keyPoints: "Key points",
  demoLabel: "In action",
  demoMeta: (name: string, seconds: number) => `${name} · ${seconds} seconds`,
  demoTitle: (name: string): ReactNode => (
    <>
      How you work with <span className="text-highlight">{name}</span>
    </>
  ),
  demoText: (n: number, seconds: number) => `${n} features in ${seconds} seconds. Pick a feature to jump straight to it.`,
  featLabel: "Features",
  featMeta: (n: number) => `${n} features at a glance`,
  featTitle: (name: string): ReactNode => (
    <>
      What you can <span className="text-highlight">do</span> with {name}
    </>
  ),
  galLabel: "Screenshots",
  galMeta: "Current version",
  galTitle: (name: string): ReactNode => (
    <>
      What <span className="text-highlight">{name}</span> looks like
    </>
  ),
  swLabel: "Switching",
  swMeta: (from: string, to: string) => `From ${from} to ${to}`,
  cmpTitle: (name: string, other: string) => `${name} and ${other} compared`,
  fitLabel: "Who it's for",
  fitMeta: "Honest upfront",
  fitYes: "A good fit if …",
  fitNo: "Probably not if …",
  formats: "File formats",
  pkgLabel: "In the bundle",
  pkgMeta: "14 apps · 1 price",
  pkgTitle: (
    <>
      Plus 12 more apps at <span className="text-highlight">no</span> extra cost
    </>
  ),
  allApps: "See all apps",
  priceLabel: "Pricing",
  priceMeta: "Once or monthly · Mac and Windows",
  priceTitle: (name: string): ReactNode => (
    <>
      {name} and 12 more apps. One <span className="text-highlight">price</span>.
    </>
  ),
  priceText: (once: string, monthly: string, web: boolean): ReactNode => (
    <>
      <span className="whitespace-nowrap">{once}</span> once for all 14 apps, no subscription. Or{" "}
      <span className="whitespace-nowrap">{monthly}</span> a month, cancel online any time.{" "}
      {web ? "Try it free in your browser first." : "14-day right of withdrawal."}
    </>
  ),
  faqLabel: "Questions",
  faqMeta: (name: string) => `About ${name}`,
  faqTitle: (name: string): ReactNode => (
    <>
      Frequently asked <span className="text-highlight">questions</span> about {name}
    </>
  ),
  finalTitle: (name: string, web: boolean): ReactNode =>
    web ? (
      <>
        Try {name} <span className="text-highlight">free</span> in your browser
      </>
    ) : (
      <>
        Buy {name} once. <span className="text-highlight">Keep it for good.</span>
      </>
    ),
  finalText: (monthly: string, once: string, web: boolean): ReactNode =>
    web ? (
      <>
        No installation and no account, with your own files. If it fits, buy all 14 apps for{" "}
        <span className="whitespace-nowrap">{once}</span> once or take them for <span className="whitespace-nowrap">{monthly}</span> a month.
      </>
    ) : (
      <>
        For Mac and Windows, offline and without an account. All 14 apps for <span className="whitespace-nowrap">{once}</span> once or{" "}
        <span className="whitespace-nowrap">{monthly}</span> a month, with a 14-day right of withdrawal.
      </>
    ),
  otherApps: "Try other Koja apps in your browser",
  bundleTitle: "All 14 apps in one purchase",
  bundleText: (name: string, named: string[], more: number) =>
    `The price covers the whole bundle: ${name} plus ${named.join(", ")} and ${more} more apps, for Mac and Windows.`,
  trademark: (product: string, owner: string, name: string) =>
    `${product} is a trademark of ${owner}${owner.endsWith(".") ? "" : "."} ${name} is not affiliated with ${owner} and is not endorsed or sponsored by ${owner}${owner.endsWith(".") ? "" : "."}`,
};

const T = { de, en };

/**
 * Under the buy button: what the price buys. Visitors on an app page easily think they buy that one app; the line says
 * it is all 14, with the next apps' icons as a stack. No price in it, so it never disagrees with the button.
 */
function BundleNote({
  app,
  others,
  lang,
  center = false,
}: {
  app: { name: string };
  others: { slug: string; name: string; word: string }[];
  lang: "de" | "en";
  center?: boolean;
}) {
  const t = T[lang];
  const shown = others.slice(0, 4);
  return (
    <div className={`bundle-note ${center ? "bundle-note-center" : ""}`}>
      <span className="bundle-stack" aria-hidden>
        {shown.map((a) => (
          <AppIcon key={a.slug} slug={a.slug} name={a.name} size={30} lang={lang} />
        ))}
        <span className="bundle-more">+{others.length - shown.length}</span>
      </span>
      <p>
        <strong>{t.bundleTitle}</strong>
        <span>{t.bundleText(app.name, shown.map((a) => a.word), others.length - shown.length)}</span>
      </p>
    </div>
  );
}

const pad = "px-5 md:px-10";
const two = (n: number) => String(n).padStart(2, "0");

/** Short hyphenated words ("RAW-Fotos") stay on one line, so a headline never breaks after "RAW-". */
function keepShortCompounds(text: string) {
  return text.split(/(\S+-\S+)/).map((part, i) =>
    i % 2 && part.length <= 10 ? (
      <span key={i} className="whitespace-nowrap">
        {part}
      </span>
    ) : (
      part
    ),
  );
}

/** Headlines from the content files: the first occurrence of `word` becomes the one highlighted word, the text stays as written. */
function Highlight({ text, word }: { text: string; word: string }) {
  const i = text.indexOf(word);
  if (i < 0) return <>{keepShortCompounds(text)}</>;
  return (
    <>
      {keepShortCompounds(text.slice(0, i))}
      <span className="text-highlight">{word}</span>
      {keepShortCompounds(text.slice(i + word.length))}
    </>
  );
}

/** The hook from the content files ("PDFs bearbeiten wie in Acrobat. Ohne Abo."): the part after the first sentence is highlighted. */
function Hook({ text }: { text: string }) {
  const i = text.indexOf(". ");
  if (i < 0) return <>{keepShortCompounds(text)}</>;
  return (
    <>
      {keepShortCompounds(text.slice(0, i + 1))} <span className="text-highlight">{keepShortCompounds(text.slice(i + 2))}</span>
    </>
  );
}

/** The page of one Koja app (/software/<slug> and /en/software/<slug>). */
export default async function AppView({ slug, lang }: { slug: string; lang: Lang }) {
  const t = T[lang];
  // Prices in the currency of the page's language: euros in German, US dollars in English.
  const cur = currencyFor(lang);
  const prices = await getPrices();
  const APPS = appsFor(lang, cur, prices);
  const app = APPS.find((a) => a.slug === slug);
  if (!app) notFound();
  const monthly = planText("monthly", lang, cur, prices).label;
  // Running text names the regular price, like the FAQ and the app copy: it stays right when a sale ends before the page
  // is built again. The sale price shows only where the page can hide it at the sale's end (data-offer-over).
  const once = planText("lifetime", lang, cur, prices).label;

  const hero = app.shots[0];
  // The film of the app at work (public/app-films, made in Kojalytics-Film), where there is one; otherwise the screenshot.
  const film = existsSync(path.join(process.cwd(), "public", "app-films", `${app.slug}-poster.webp`));
  // Screenshots not already shown next to a feature.
  const used = new Set(app.features.map((f) => f.screenshot).filter(Boolean));
  const gallery = app.shots.slice(1).filter((s) => !used.has(s.src.split("/").pop()));
  const others = APPS.filter((a) => a.slug !== app.slug);
  const general = softwareFaq(lang, cur, prices);
  const faq = [...app.faq, general[1], general[2]];
  const featureRows = app.features.filter((f) => f.screenshot);
  const featureCards = app.features.filter((f) => !f.screenshot);
  // The guides are German only.
  const guides = lang === "de" ? ARTICLES.filter((a) => a.apps.includes(app.slug)).slice(0, 3) : [];
  const ink = appInk(app.color);

  // Section numbers run 01, 02, … down the page; the gallery only exists with two or more extra screenshots.
  const showGallery = gallery.length >= 2;
  const sections = ["hero", ...(app.demo ? ["demo"] : []), "features", ...(showGallery ? ["gallery"] : []), "switching", "fit", "apps", "pricing", "faq"];
  const demoSeconds = app.demo ? Math.round(app.demo.duration) : 0;
  const num = (id: string) => two(sections.indexOf(id) + 1);
  // The last feature card fills the rest of its row, so the hairline grid never shows an empty cell.
  const n = featureCards.length;
  const lastCardSpan = `${n % 2 ? "sm:col-span-2" : ""} ${["lg:col-span-1", "lg:col-span-3", "lg:col-span-2"][n % 3]}`;

  const appJsonLd = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: app.name,
    applicationCategory: app.slug === "cad-koja" ? "DesignApplication" : app.group === "Büro & Technik" ? "BusinessApplication" : "MultimediaApplication",
    operatingSystem: "macOS, Windows",
    inLanguage: lang,
    url: `${SITE_URL}${href(lang, `/software/${app.slug}`)}`,
    image: `${SITE_URL}/apps/${app.slug}/icon.webp`,
    screenshot: app.shots.map((s) => `${SITE_URL}${s.src}`),
    description: app.metaDescription,
    publisher: ORGANIZATION_REF,
    offers: [
      { "@type": "Offer", name: t.offerMonthly, price: (MONTHLY[cur] / 100).toFixed(2), priceCurrency: cur, url: `${SITE_URL}${href(lang, `/software/${app.slug}`)}#preise`, availability: "https://schema.org/InStock" },
      { "@type": "Offer", name: t.offerOnce, price: (chargedIn(prices, cur) / 100).toFixed(2), priceCurrency: cur, url: `${SITE_URL}${href(lang, `/software/${app.slug}`)}#preise`, availability: "https://schema.org/InStock" },
    ],
  };
  const breadcrumb = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Koja Office", item: lang === "de" ? SITE_URL : `${SITE_URL}${href(lang, "/")}` },
      { "@type": "ListItem", position: 2, name: app.name, item: `${SITE_URL}${href(lang, `/software/${app.slug}`)}` },
    ],
  };

  return (
    <>
      <OfferDiscount currency={cur}>
        <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(appJsonLd)} />
        <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(faqJsonLd(faq))} />
        <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(breadcrumb)} />
        <TrackView name={lang === "de" ? app.slug : `${app.slug}-en`} />
        <Navigation cta="buy" />

        <main className="koja-office pt-12" style={{ ["--app" as string]: app.color }}>
          {/* 01 Hero: name, headline and download left, the app's main screenshot right */}
          <section className="rail">
            <SectionBar index={num("hero")} label={app.kind} meta={`${app.name} · macOS · Windows`} />
            <div className={`grid gap-12 py-14 md:py-20 lg:grid-cols-[0.95fr_1.05fr] lg:items-center ${pad}`}>
              {/* On phones the button comes straight after the h1, so it shows on the first screen. */}
              <div className="flex min-w-0 flex-col">
                <nav aria-label={t.crumbs} className="hud rise-in flex items-center gap-2">
                  <Link href={href(lang, "/")} className="-my-3.5 inline-flex min-h-11 items-center hover:text-foreground">
                    Software
                  </Link>
                  <span aria-hidden className="text-faint">
                    /
                  </span>
                  <span className="text-foreground">{app.name}</span>
                </nav>
                <div className="rise-in mt-7 flex items-center gap-4 [--i:1]">
                  <AppIcon slug={app.slug} name={app.name} size={56} priority lang={lang} />
                  <div className="min-w-0">
                    <p className="display text-[1.55rem]">
                      <AppName word={app.word} />
                    </p>
                    <div className="mt-1.5 flex flex-wrap items-center gap-2">
                      {/* What people search for ("Word-Alternative für Mac und Windows"): the start of the SEO headline in the content file */}
                      <span className="hud">{app.h1.split(/[:,–]/)[0].trim()}</span>
                    </div>
                  </div>
                </div>
                <h1 className="display rise-in mt-8 text-[clamp(2rem,5.4vw,3.15rem)] [--i:2] lg:text-[clamp(2rem,3.6vw,3.15rem)]">
                  <Hook text={app.hook} />
                </h1>
                <p className="rise-in mt-6 max-w-xl text-lg leading-relaxed text-muted [--i:3] max-sm:order-1">{app.lead}</p>
                {/* The buttons of the Koja Office hero: buy, and try the app in the browser (the other apps, for a desktop-only app) */}
                <div className="hh-ctas rise-in flex-wrap [--i:4]">
                  <BuyButton source={`app-${app.slug}`} base="hh-buy" />
                  {hasWebApp(app.slug) ? (
                    <WebTestButton app={app.slug} label={t.tryApp(app.name)} />
                  ) : (
                    <WebTestButton label={t.otherApps} />
                  )}
                </div>
                <div className="rise-in [--i:5]">
                  <BundleNote app={app} others={others} lang={lang} />
                </div>
                <p className="hh-assure rise-in [--i:5]">
                  <span>
                    <Mail size={15} strokeWidth={2.2} aria-hidden />
                    {t.heroKey}
                  </span>
                  <span>
                    <ShieldCheck size={15} strokeWidth={2.2} aria-hidden />
                    {t.heroWithdraw}
                  </span>
                </p>
                {app.status && (
                  <p className="rise-in mt-5 flex max-w-xl gap-2.5 rounded-xl border border-[#cfd9f3] bg-[#f3f6fd] px-4 py-3 text-[15px] leading-relaxed text-foreground [--i:5]">
                    <Info size={18} strokeWidth={2.2} className="mt-0.5 flex-none text-[#2a66d8]" aria-hidden />
                    <span>{app.status}</span>
                  </p>
                )}
                <ul className="rise-in mt-6 flex flex-wrap gap-2 [--i:6] max-sm:order-2" aria-label={t.keyPoints}>
                  {app.highlights.map((h) => (
                    <li key={h} className="tag whitespace-normal text-foreground">
                      {h}
                    </li>
                  ))}
                </ul>
              </div>
              {film ? (
                <figure className="rise-in m-0 min-w-0 [--i:3]">
                  <HeroFilm className="app-film" base={`/app-films/${app.slug}`} loopAt={0} width={1200} height={960} label={t.film(app.name)} />
                </figure>
              ) : hero && (
                <figure className="rise-in m-0 min-w-0 [--i:3]">
                  <MacWindow src={hero.src} alt={hero.alt} width={hero.width} height={hero.height} priority sizes="(max-width: 1024px) 100vw, 55vw" label={app.name} />
                </figure>
              )}
            </div>
          </section>

          {/* 02 In Aktion: a short silent demo loop next to the three features it shows */}
          {app.demo && (
            <section className="rail crosshairs" aria-labelledby="in-aktion">
              <SectionBar index={num("demo")} label={t.demoLabel} meta={t.demoMeta(app.name, demoSeconds)} />
              <div className={`py-14 md:py-20 ${pad}`}>
                <AppDemo name={app.name} src={app.demo.src} poster={app.demo.poster} duration={app.demo.duration} travel={app.demo.travel} steps={app.demo.steps} ink={ink}>
                  <h2 id="in-aktion" className="display text-[clamp(1.8rem,3.4vw,2.8rem)]">
                    {t.demoTitle(app.name)}
                  </h2>
                  <p className="mt-5 max-w-xl text-lg leading-relaxed text-muted">
                    {t.demoText(app.demo.steps.length, demoSeconds)}
                  </p>
                </AppDemo>
              </div>
            </section>
          )}

          {/* Features: rows with screenshots, then the rest as a hairline grid */}
          <section className="rail crosshairs">
            <SectionBar index={num("features")} label={t.featLabel} meta={t.featMeta(app.features.length)} />
            <div className={`py-14 md:py-20 ${pad}`}>
              <h2 className="display max-w-3xl text-[clamp(2rem,4.2vw,3.6rem)]" data-reveal>
                {t.featTitle(app.name)}
              </h2>
            </div>
            {featureRows.length > 0 && (
              <div className="cells border-y border-border">
                {featureRows.map((f, i) => {
                  const shot = shotFor(app, f.screenshot);
                  return (
                    <div key={f.title} className={`grid gap-10 py-14 md:py-20 lg:grid-cols-2 lg:items-center ${pad}`} data-reveal>
                      <div className={`min-w-0 max-w-2xl ${i % 2 ? "lg:order-2" : ""}`}>
                        <p className="hud">
                          <span className="text-faint">{two(i + 1)}</span>
                          <span className="mx-2 text-faint">/</span>
                          {app.name}
                        </p>
                        <h3 className="display mt-4 break-words text-[clamp(1.5rem,3vw,2.5rem)]">{f.title}</h3>
                        <p className="mt-5 text-lg leading-relaxed text-muted">
                          <RichText text={f.text} />
                        </p>
                      </div>
                      {shot && (
                        <figure className={`m-0 min-w-0 ${i % 2 ? "lg:order-1" : ""}`}>
                          <MacWindow src={shot.src} alt={shot.alt} width={shot.width} height={shot.height} sizes="(max-width: 1024px) 100vw, 50vw" label={app.name} />
                        </figure>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
            {featureCards.length > 0 && (
              <div className={`cells border-border sm:grid-cols-2 lg:grid-cols-3 ${featureRows.length > 0 ? "border-b" : "border-y"}`}>
                {featureCards.map((f, i) => (
                  <div key={f.title} className={`p-6 md:p-8 ${i === n - 1 ? lastCardSpan : ""}`} data-reveal style={{ ["--i" as string]: i % 3 }}>
                    <span className="icon-box font-mono text-xs font-semibold" style={{ color: ink }}>
                      {two(featureRows.length + i + 1)}
                    </span>
                    <h3 className="display mt-6 text-[1.35rem]">{f.title}</h3>
                    <p className="mt-3 max-w-2xl leading-relaxed text-muted">
                      <RichText text={f.text} />
                    </p>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* 03 More screenshots */}
          {showGallery && (
            <section className="rail crosshairs" aria-labelledby="galerie">
              <SectionBar index={num("gallery")} label={t.galLabel} meta={t.galMeta} />
              <div className={`py-14 md:py-20 ${pad}`}>
                <h2 id="galerie" className="display max-w-3xl text-[clamp(2rem,4.2vw,3.6rem)]" data-reveal>
                  {t.galTitle(app.name)}
                </h2>
              </div>
              <div className={`cells border-y border-border ${gallery.length === 3 ? "md:grid-cols-3" : "md:grid-cols-2"}`}>
                {gallery.map((s, i) => (
                  <figure
                    key={s.src}
                    className={`m-0 min-w-0 p-5 md:p-8 ${gallery.length % 2 && gallery.length !== 3 && i === gallery.length - 1 ? "md:col-span-2" : ""}`}
                    data-reveal
                    style={{ ["--i" as string]: i % 3 }}
                  >
                    <MacWindow src={s.src} alt={s.alt} width={s.width} height={s.height} sizes={gallery.length === 3 ? "(max-width: 768px) 100vw, 33vw" : "(max-width: 768px) 100vw, 50vw"} label={app.name} />
                  </figure>
                ))}
              </div>
            </section>
          )}

          {/* 04 Switching + comparison */}
          <section className="rail crosshairs">
            <SectionBar index={num("switching")} label={t.swLabel} meta={t.swMeta(app.familiar.product, app.name)} />
            <div className={`grid gap-14 py-14 md:py-20 lg:grid-cols-2 ${pad}`}>
              <div className="min-w-0 max-w-2xl" data-reveal>
                <h2 className="display text-[clamp(1.8rem,3.4vw,2.8rem)]">
                  <Highlight text={app.switching.title} word={app.name} />
                </h2>
                <div className="prose-de mt-6">
                  {app.switching.paragraphs.map((p) => (
                    <p key={p}>
                      <RichText text={p} />
                    </p>
                  ))}
                </div>
              </div>
              <div className="min-w-0" data-reveal>
                <h2 className="display text-[clamp(1.5rem,2.4vw,2rem)]">
                  {t.cmpTitle(app.name, app.familiar.product)}
                </h2>
                <div className="mt-6 grid gap-3 sm:hidden">
                  {app.comparison.rows.map((r) => (
                    <div key={r.label} className="border border-border p-4">
                      <p className="hud">{r.label}</p>
                      <dl className="mt-3 grid gap-2 text-[15px]">
                        <div>
                          <dt className="font-semibold text-accent">
                            <AppName word={app.word} />
                          </dt>
                          <dd className="font-semibold">{r.koja}</dd>
                        </div>
                        <div>
                          <dt className="font-semibold">{app.familiar.product}</dt>
                          <dd>{r.other}</dd>
                        </div>
                      </dl>
                    </div>
                  ))}
                </div>
                <div className="mt-6 hidden overflow-x-auto border border-border sm:block">
                  <table className="w-full text-left text-[15px]">
                    <thead>
                      <tr className="border-b border-border">
                        <th scope="col" className="p-4"></th>
                        <th scope="col" className="hud border-l border-border p-4 !text-accent">
                          {app.name}
                        </th>
                        <th scope="col" className="hud border-l border-border p-4 !text-foreground">
                          {app.familiar.product}
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {app.comparison.rows.map((r) => (
                        <tr key={r.label} className="border-t border-border align-top first:border-t-0">
                          <th scope="row" className="p-4 font-medium text-muted">
                            {r.label}
                          </th>
                          <td className="border-l border-border bg-[#f4f7fd] p-4 font-semibold">{r.koja}</td>
                          <td className="border-l border-border p-4">{r.other}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <p className="mt-3 text-xs leading-relaxed text-muted">{app.comparison.note}</p>
              </div>
            </div>
          </section>

          {/* 05 Fit */}
          <section className="rail crosshairs">
            <SectionBar index={num("fit")} label={t.fitLabel} meta={t.fitMeta} />
            <div className="cells border-b border-border md:grid-cols-2">
              <div className="p-6 md:p-8" data-reveal>
                <p className="hud">
                  <span className="text-faint">01</span>
                </p>
                <h2 className="display mt-5 text-[1.35rem]">{t.fitYes}</h2>
                <ul className="mt-6 grid gap-3">
                  {app.forWho.map((w) => (
                    <li key={w} className="flex gap-3 leading-relaxed">
                      <Check size={18} strokeWidth={2.4} className="mt-1 shrink-0 text-success" aria-hidden />
                      {w}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="p-6 md:p-8" data-reveal style={{ ["--i" as string]: 1 }}>
                <p className="hud">
                  <span className="text-faint">02</span>
                </p>
                <h2 className="display mt-5 text-[1.35rem]">{t.fitNo}</h2>
                <ul className="mt-6 grid gap-3">
                  {app.notFor.map((w) => (
                    <li key={w} className="flex gap-3 leading-relaxed text-muted">
                      <Minus size={18} strokeWidth={2.4} className="mt-1 shrink-0" aria-hidden />
                      {w}
                    </li>
                  ))}
                </ul>
              </div>
              {app.formats.length > 0 && (
                <div className="p-6 md:col-span-2 md:p-8" data-reveal>
                  <p className="hud">
                    <span className="text-faint">03</span>
                  </p>
                  <h2 className="display mt-5 text-[1.35rem]">{t.formats}</h2>
                  <ul className="mt-6 flex flex-wrap gap-2">
                    {app.formats.map((f) => (
                      <li key={f} className="tag whitespace-normal text-[12.5px] normal-case tracking-[0.02em] text-foreground">
                        {f}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </section>

          {/* 06 The other 12 apps */}
          <section className="rail crosshairs">
            <SectionBar index={num("apps")} label={t.pkgLabel} meta={t.pkgMeta} />
            <div className={`flex flex-col justify-between gap-6 py-14 md:flex-row md:items-end md:py-20 ${pad}`}>
              <h2 className="display max-w-3xl text-[clamp(2rem,4.2vw,3.6rem)]" data-reveal>
                {t.pkgTitle}
              </h2>
              <Link href={href(lang, "/#apps")} className="link-hud -my-3.5 min-h-11 shrink-0">
                {t.allApps} <ArrowUpRight size={14} aria-hidden />
              </Link>
            </div>
            <ul className="cells border-y border-border grid-cols-2 sm:grid-cols-3 lg:grid-cols-4">
              {others.map((o, i) => (
                <li key={o.slug} data-reveal style={{ ["--i" as string]: i % 4 }}>
                  <Link
                    href={href(lang, `/software/${o.slug}`)}
                    prefetch={false}
                    className="group flex h-full flex-col items-start gap-3 p-4 transition-colors hover:bg-surface md:flex-row md:items-center md:p-5"
                  >
                    <span className="transition-transform group-hover:-translate-y-0.5">
                      <AppIcon slug={o.slug} name={o.name} size={40} lang={lang} />
                    </span>
                    <span className="min-w-0">
                      <span className="block font-semibold">
                        <AppName word={o.word} />
                      </span>
                      <span className="mt-0.5 block text-[13px] leading-snug text-muted hyphens-auto">{o.kind}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>

          {/* 07 Pricing */}
          <section id="preise" className="rail crosshairs scroll-mt-12">
            <SectionBar index={num("pricing")} label={t.priceLabel} meta={t.priceMeta} />
            <div className={`py-14 md:py-20 ${pad}`}>
              <h2 className="display max-w-4xl text-[clamp(2rem,4.2vw,3.6rem)]" data-reveal>
                {t.priceTitle(app.name)}
              </h2>
              <p className="mt-5 max-w-2xl text-lg leading-relaxed text-muted" data-reveal>
                {t.priceText(once, monthly, hasWebApp(app.slug))}
              </p>
              <div className="mt-12">
                <PricingCards source={`app-${app.slug}-pricing`} app={{ slug: app.slug, name: app.name }} />
              </div>
            </div>
          </section>

          {/* 08 FAQ */}
          <section className="rail crosshairs">
            <SectionBar index={num("faq")} label={t.faqLabel} meta={t.faqMeta(app.name)} />
            <div className={`grid gap-10 py-14 md:py-20 lg:grid-cols-[0.8fr_1.2fr] ${pad}`}>
              <h2 className="display text-[clamp(2rem,4.2vw,3.6rem)]" data-reveal>
                {t.faqTitle(app.name)}
              </h2>
              <div className="min-w-0">
                <Faq items={faq} />
                {guides.length > 0 && (
                  <div className="mt-12" data-reveal>
                    <p className="hud">Passende Ratgeber</p>
                    <ul className="mt-4 divide-y divide-border border-y border-border">
                      {guides.map((g) => (
                        <li key={g.slug}>
                          <Link href={`/ratgeber/${g.slug}`} className="group flex items-start justify-between gap-4 py-4 font-semibold leading-snug hover:text-accent">
                            {g.h1}
                            <ArrowUpRight size={16} className="mt-0.5 shrink-0 text-muted group-hover:text-accent" aria-hidden />
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>
          </section>

          {/* Final CTA + trademark note */}
          <section className="rail crosshairs border-t border-border">
            <div className={`flex flex-col items-center py-20 text-center md:py-28 ${pad}`}>
              <p className="hud">
                {app.kind} · macOS · Windows
              </p>
              <div className="mt-8">
                <AppIcon slug={app.slug} name={app.name} size={64} lang={lang} />
              </div>
              <h2 className="display mt-8 max-w-4xl text-[clamp(2.2rem,5vw,4.4rem)]" data-reveal>
                {t.finalTitle(app.name, hasWebApp(app.slug))}
              </h2>
              <p className="mt-5 max-w-xl text-lg leading-relaxed text-muted">
                {t.finalText(monthly, once, hasWebApp(app.slug))}
              </p>
              <div className="hh-ctas flex-wrap justify-center">
                <BuyButton source={`app-${app.slug}-final`} base="hh-buy" />
                {hasWebApp(app.slug) ? <WebTestButton app={app.slug} label={t.tryApp(app.name)} /> : <WebTestButton label={t.otherApps} />}
              </div>
              <BundleNote app={app} others={others} lang={lang} center />
            </div>
            <div className={`border-t border-border py-8 ${pad}`}>
              <p className="max-w-4xl text-xs leading-relaxed text-muted">
                {t.trademark(app.familiar.product, app.familiar.owner, app.name)}
              </p>
            </div>
          </section>
        </main>
        <Footer offer={false} lang={lang} />
      </OfferDiscount>
    </>
  );
}
