import Link from "next/link";
import { ArrowUpRight, Mail } from "lucide-react";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import SectionBar from "@/components/instrument/SectionBar";
import OfferDiscount from "@/components/software/OfferDiscount";
import BuyButton from "@/components/software/BuyButton";
import WebTestButton from "@/components/software/WebTestButton";
import AfterPurchase from "@/components/software/AfterPurchase";
import { pageCurrency } from "@/lib/page-market";
import { href, type Lang } from "@/lib/i18n";

/** What happens after you buy (/nach-dem-kauf, /en/after-purchase): the film, the five steps and the facts that make buying safe. */
const T = {
  de: {
    hud: "Nach dem Kauf",
    h1: (
      <>
        Was nach dem Kauf <span className="text-highlight">passiert</span>.
      </>
    ),
    lead: "Kein Rätselraten: Du bekommst deinen Lizenzschlüssel sofort und richtest die Apps in wenigen Minuten ein. So läuft es ab.",
    label: "In 5 Schritten startklar",
    meta: "Lizenzschlüssel sofort per E-Mail",
    web: "Apps im Browser testen",
    faq: "Alle Fragen und Antworten",
    mail: "Koja Mail: Postfach einrichten",
    mailText: "Gmail, Outlook, GMX, WEB.DE, iCloud oder eigene Adresse: Wähle deinen Anbieter und folge den Schritten.",
    mailLink: "Zur Anleitung",
  },
  en: {
    hud: "After you buy",
    h1: (
      <>
        What happens after you <span className="text-highlight">buy</span>.
      </>
    ),
    lead: "No guesswork: you get your license key right away and set up the apps in a few minutes. Here's how it works.",
    label: "Ready in 5 steps",
    meta: "License key by email right away",
    web: "Try the apps in your browser",
    faq: "All questions and answers",
    mail: "Koja Mail: set up your mailbox",
    mailText: "Gmail, Outlook, iCloud, Yahoo, GMX or your own address: choose your provider and follow the steps.",
    mailLink: "Open the guide",
  },
};

export default function AfterPurchaseView({ lang }: { lang: Lang }) {
  const t = T[lang];
  return (
    <OfferDiscount currency={pageCurrency(lang)}>
      <Navigation cta="buy" />
      <main className="koja-office pt-12">
        <section className="rail crosshairs">
          <div className="px-5 py-16 md:px-10 md:py-24">
            <p className="hud rise-in">{t.hud}</p>
            <h1 className="display rise-in mt-5 max-w-4xl text-[clamp(2.2rem,5vw,4.2rem)] [--i:1]">{t.h1}</h1>
            <p className="rise-in mt-6 max-w-2xl text-lg leading-relaxed text-muted [--i:2]">{t.lead}</p>
          </div>
        </section>
        <section className="rail crosshairs">
          <SectionBar index="01" label={t.label} meta={t.meta} />
          <div className="px-5 py-12 md:px-10 md:py-16">
            <h2 className="sr-only">{t.label}</h2>
            <AfterPurchase lang={lang} film filmLast />
            <Link
              href={href(lang, "/support/koja-mail")}
              className="group mt-12 flex items-start gap-4 border border-border bg-surface p-5 transition-colors hover:border-foreground md:p-6"
            >
              <span className="icon-box shrink-0 bg-white">
                <Mail size={18} aria-hidden />
              </span>
              <span className="min-w-0">
                <span className="block text-lg font-semibold">{t.mail}</span>
                <span className="mt-1 block leading-relaxed text-muted">{t.mailText}</span>
                <span className="mt-2 inline-flex items-center gap-1 font-semibold text-accent group-hover:underline">
                  {t.mailLink} <ArrowUpRight size={14} aria-hidden />
                </span>
              </span>
            </Link>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
              <BuyButton source="after-purchase" base="hh-buy" />
              <WebTestButton label={t.web} />
              <Link href={href(lang, "/fragen")} className="link-hud sm:ml-4">
                {t.faq} <ArrowUpRight size={14} aria-hidden />
              </Link>
            </div>
          </div>
        </section>
      </main>
      <Footer lang={lang} offer={false} />
    </OfferDiscount>
  );
}
