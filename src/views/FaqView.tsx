import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import SectionBar from "@/components/instrument/SectionBar";
import Faq, { faqJsonLd, type FaqItem } from "@/components/software/Faq";
import BuyButton from "@/components/software/BuyButton";
import DownloadButton from "@/components/software/DownloadButton";
import { AppName } from "@/components/ui/app-name";
import { purchaseFaq, softwareFaq } from "@/lib/software-faq";
import { appsFor } from "@/lib/apps";
import { currencyFor } from "@/lib/currency";
import { getPrices } from "@/lib/price-store";
import { TRIAL_DAYS } from "@/lib/pricing";
import { jsonLd } from "@/lib/site";
import { href, type Lang } from "@/lib/i18n";
import { supportFaq } from "@/views/SupportView";
import { windowsFaq } from "@/views/WindowsInstallationView";

/**
 * Every question about Koja Office on one page (/fragen, /en/faq), in the main menu: buying, the apps, trial and data,
 * installation and support, then each app's own questions (the ones on its page). A table of contents jumps to each group.
 */
const T = {
  de: {
    hud: "Häufige Fragen",
    h1: (
      <>
        Alle Fragen und <span className="text-highlight">Antworten</span>.
      </>
    ),
    lead: (n: number) => `${n} Antworten zu Preis, Lizenz, Installation, Datenschutz und zu jeder der 14 Apps. Wähle ein Thema oder scroll einfach.`,
    toc: "Inhalt",
    count: (n: number) => (n === 1 ? "1 Frage" : `${n} Fragen`),
    apps: "Fragen zu den einzelnen Apps",
    appsMeta: "14 Apps",
    groups: {
      buy: "Kauf, Preis und Abo",
      apps: "Die Apps",
      trial: "Test, Konto und Daten",
      install: "Installation und Lizenz",
      windows: "Installation unter Windows",
    },
    appPage: (name: string) => `Zur Seite von ${name}`,
    top: "Zum Inhalt",
    more: "Noch eine Frage? Schreib an",
    guides: "Zu den Ratgebern",
    trial: `${TRIAL_DAYS} Tage kostenlos testen`,
  },
  en: {
    hud: "FAQ",
    h1: (
      <>
        All questions and <span className="text-highlight">answers</span>.
      </>
    ),
    lead: (n: number) => `${n} answers about price, license, installation, privacy and each of the 14 apps. Pick a topic or just scroll.`,
    toc: "Contents",
    count: (n: number) => (n === 1 ? "1 question" : `${n} questions`),
    apps: "Questions about each app",
    appsMeta: "14 apps",
    groups: {
      buy: "Buying, price and subscription",
      apps: "The apps",
      trial: "Trial, account and data",
      install: "Installation and license",
      windows: "Installing on Windows",
    },
    appPage: (name: string) => `Go to ${name}`,
    top: "Back to contents",
    more: "Another question? Write to",
    guides: "",
    trial: `Try it free for ${TRIAL_DAYS} days`,
  },
};

type Group = { id: string; label: string; items: FaqItem[]; app?: { slug: string; name: string; word: string } };

export default async function FaqView({ lang }: { lang: Lang }) {
  const t = T[lang];
  const cur = currencyFor(lang);
  const prices = await getPrices();
  // softwareFaq: 0 monthly, 1 trial, 2 cancel, 3 replaces, 4 computers, 5 updates, 6 account, 7 data, 8 language (both languages).
  const general = softwareFaq(lang, cur, prices);
  const [activate, windowsWarning, , lostKey] = supportFaq(lang); // the third ("cancel my subscription") is general[2]
  const groups: Group[] = [
    { id: "kauf", label: t.groups.buy, items: [...purchaseFaq(lang, cur, prices), general[0], general[2]] },
    { id: "apps", label: t.groups.apps, items: [general[3], general[4], general[5], general[8]] },
    { id: "test-und-daten", label: t.groups.trial, items: [general[1], general[6], general[7]] },
    { id: "installation", label: t.groups.install, items: [activate, lostKey, windowsWarning] },
    { id: "windows", label: t.groups.windows, items: windowsFaq(lang) },
  ];
  const appGroups: Group[] = appsFor(lang, cur, prices).map((a) => ({
    id: a.slug,
    label: a.name,
    items: a.faq,
    app: { slug: a.slug, name: a.name, word: a.word },
  }));
  const all = [...groups, ...appGroups].flatMap((g) => g.items);
  let index = 0;
  const num = () => String(++index).padStart(2, "0");

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(faqJsonLd(all))} />
      <Navigation cta="buy" />
      <main className="pt-12">
        <section className="rail crosshairs">
          <div className="px-5 py-16 md:px-10 md:py-24">
            <p className="hud rise-in">{t.hud}</p>
            <h1 className="display rise-in mt-5 max-w-4xl text-[clamp(2.2rem,5vw,4.2rem)] [--i:1]">{t.h1}</h1>
            <p className="rise-in mt-6 max-w-2xl text-lg leading-relaxed text-muted [--i:2]">{t.lead(all.length)}</p>
          </div>
        </section>

        {/* Table of contents: the topics, then one link per app */}
        <section id="inhalt" className="rail crosshairs scroll-mt-12" aria-labelledby="faq-toc">
          <SectionBar index="00" label={t.toc} meta={t.count(all.length)} />
          <div className="grid border-b border-border md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
            <nav aria-labelledby="faq-toc" className="border-border p-5 md:border-r md:p-8">
              <h2 id="faq-toc" className="sr-only">
                {t.toc}
              </h2>
              <ol className="space-y-1">
                {groups.map((g, i) => (
                  <li key={g.id}>
                    <a href={`#${g.id}`} className="group flex min-h-11 items-baseline gap-4 py-2 hover:text-accent">
                      <span className="hud w-6 shrink-0 text-faint">{String(i + 1).padStart(2, "0")}</span>
                      <span className="flex-1 text-[17px] font-semibold">{g.label}</span>
                      <span className="hud shrink-0 text-faint">{g.items.length}</span>
                    </a>
                  </li>
                ))}
              </ol>
            </nav>
            <div className="p-5 md:p-8">
              <p className="hud mb-4">
                {String(groups.length + 1).padStart(2, "0")} · {t.apps}
              </p>
              <ul className="grid grid-cols-2 gap-x-6 sm:grid-cols-3">
                {appGroups.map((g) => (
                  <li key={g.id}>
                    <a href={`#${g.id}`} className="flex min-h-11 items-center gap-3 py-1.5 hover:text-accent">
                      {/* eslint-disable-next-line @next/next/no-img-element -- 28px icon through the image optimizer, like the hero's dock */}
                      <img
                        src={`/_next/image?url=${encodeURIComponent(`/apps/${g.id}/icon.webp`)}&w=64&q=75`}
                        alt=""
                        width={28}
                        height={28}
                        loading="lazy"
                        decoding="async"
                        className="shrink-0"
                      />
                      <span className="text-[16px] font-medium">
                        <AppName word={g.app!.word} />
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {groups.map((g) => (
          <section key={g.id} id={g.id} className="rail crosshairs scroll-mt-12">
            <SectionBar index={num()} label={g.label} meta={t.count(g.items.length)} />
            <div className="px-5 py-10 md:px-10 md:py-12">
              <h2 className="sr-only">{g.label}</h2>
              <Faq items={g.items} />
            </div>
          </section>
        ))}

        <section className="rail crosshairs">
          <SectionBar index={num()} label={t.apps} meta={t.appsMeta} />
        </section>
        {appGroups.map((g) => (
          <section key={g.id} id={g.id} className="rail crosshairs scroll-mt-12" aria-labelledby={`${g.id}-h`}>
            <div className="px-5 pt-10 md:px-10 md:pt-12">
              <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
                <h2 id={`${g.id}-h`} className="flex items-center gap-3 text-2xl font-semibold">
                  {/* eslint-disable-next-line @next/next/no-img-element -- same icon as in the table of contents */}
                  <img src={`/_next/image?url=${encodeURIComponent(`/apps/${g.id}/icon.webp`)}&w=96&q=75`} alt="" width={36} height={36} loading="lazy" decoding="async" />
                  <AppName word={g.app!.word} />
                </h2>
                <Link href={href(lang, `/software/${g.id}`)} prefetch={false} className="link-hud">
                  {t.appPage(g.app!.name)} <ArrowUpRight size={14} aria-hidden />
                </Link>
              </div>
            </div>
            <div className="px-5 py-8 md:px-10">
              <Faq items={g.items} />
            </div>
          </section>
        ))}

        <section className="rail crosshairs">
          <div className="px-5 py-12 md:px-10 md:py-16">
            <p className="text-[15px] text-muted">
              {t.more}{" "}
              <a href="mailto:support@kojalytics.com" className="text-foreground underline underline-offset-4">
                support@kojalytics.com
              </a>
              .
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
              <BuyButton source="faq" />
              <DownloadButton source="faq" variant="secondary" label={t.trial} mobile="send" />
              <a href="#inhalt" className="link-hud sm:ml-4">
                {t.top}
              </a>
              {lang === "de" && (
                <Link href="/ratgeber" className="link-hud">
                  {t.guides} <ArrowUpRight size={14} aria-hidden />
                </Link>
              )}
            </div>
          </div>
        </section>
      </main>
      <Footer lang={lang} />
    </>
  );
}
