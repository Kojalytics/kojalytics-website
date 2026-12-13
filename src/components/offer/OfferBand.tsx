import Link from "next/link";
import { ArrowRight } from "lucide-react";
import SectionBar from "@/components/instrument/SectionBar";
import OfficeBoxStatic from "@/components/office/OfficeBoxStatic";
import DownloadButton from "@/components/software/DownloadButton";
import { TRIAL_DAYS } from "@/lib/pricing";
import { BandOfferPrice, BandRegularPrice } from "@/components/offer/BandPrice";
import { isOfferRunning, offerText, percentText } from "@/lib/offer";
import { getPrices } from "@/lib/price-store";
import SaleCoupon from "@/components/offer/SaleCoupon";
import { currencyFor } from "@/lib/currency";
import { href, type Lang } from "@/lib/i18n";

const T = {
  de: {
    meta: "Software ohne Abo",
    fig: "Abb. · Koja Office 2026",
    license: "14 Apps · 1 Lizenz",
    intro: (end: string | null, pct: string) => (end ? `${pct} bis ${end}` : `${pct} auf den Einmalkauf`),
    title: (
      <>
        14&nbsp;Apps für Mac und Windows. <span className="whitespace-nowrap">Einmal zahlen,</span>{" "}
        <span className="text-highlight">kein&nbsp;Abo</span>.
      </>
    ),
    applied: "gilt automatisch, ohne Code",
    appliedCode: "wird automatisch angewendet",
    see: "Koja Office ansehen",
    trial: `${TRIAL_DAYS} Tage kostenlos testen`,
    facts: (
      <>
        Einmalzahlung · <span className="whitespace-nowrap">auf bis zu 3 Geräten</span> ·{" "}
        <span className="whitespace-nowrap">14 Tage Widerrufsrecht</span>
      </>
    ),
  },
  en: {
    meta: "Software without a subscription",
    fig: "Fig. · Koja Office 2026",
    license: "14 apps · 1 license",
    intro: (end: string | null, pct: string) => (end ? `${pct} until ${end}` : `${pct} on the one-time purchase`),
    title: (
      <>
        14&nbsp;apps for Mac and Windows. <span className="whitespace-nowrap">Pay once,</span>{" "}
        <span className="text-highlight">no&nbsp;subscription</span>.
      </>
    ),
    applied: "no code needed",
    appliedCode: "applied automatically",
    see: "See Koja Office",
    trial: `Try it free for ${TRIAL_DAYS} days`,
    facts: (
      <>
        One-time payment · <span className="whitespace-nowrap">on up to 3 devices</span> ·{" "}
        <span className="whitespace-nowrap">14-day right of withdrawal</span>
      </>
    ),
  },
};

/**
 * The Koja Office band right above the footer of every content page (Footer.tsx, `offer`): box, one line on what it
 * is, the price (during a sale from /admin/preise the sale price, the regular one struck through) and two ways forward.
 * While a sale runs both states are in the markup (.offer-live / .offer-over, switched by the inline script in
 * layout.tsx at the end); rendered after the end, only the regular price is left.
 */
export default async function OfferBand({ lang = "de" }: { lang?: Lang }) {
  const t = T[lang];
  const prices = await getPrices();
  const offer = offerText(lang, currencyFor(lang), prices);
  const running = isOfferRunning(prices);
  const over = running ? "offer-over" : "";

  return (
    <section className="rail crosshairs" aria-labelledby="offer-band-title">
      <SectionBar index="→" label="Koja Office" meta={t.meta} />
      <div className="grid border-b border-border lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]">
        <div className="offer-band-stage border-b border-border lg:border-b-0 lg:border-r">
          <span aria-hidden className="hud absolute left-5 top-4 text-faint md:left-6">
            {t.fig}
          </span>
          <span aria-hidden className="hud absolute right-5 top-4 text-faint max-sm:hidden md:right-6">
            {t.license}
          </span>
          <OfficeBoxStatic width="clamp(150px, 40vw, 210px)" sizes="(min-width: 640px) 420px, 300px" tone="light" priority={false} lang={lang} />
        </div>

        <div className="px-5 py-10 md:px-10 md:py-14">
          {running && (
            <p className="offer-live flex flex-wrap items-center gap-x-3 gap-y-2">
              <span className="offer-tag">{offer.label}</span>
              <span className="text-[16px] text-muted">
                {t.intro(offer.endLong, percentText(offer.percent, lang))}
              </span>
            </p>
          )}
          <h2 id="offer-band-title" className="display mt-4 max-w-2xl text-balance text-[clamp(1.7rem,3.3vw,2.7rem)]">
            {t.title}
          </h2>

          {running && (
            <div className="offer-live">
              <BandOfferPrice lang={lang} />
              <p className="mt-5 text-[16px] text-muted">
                <SaleCoupon lang={lang} label={offer.label} code={prices.saleCode} /> · {prices.saleCode ? t.appliedCode : t.applied}
              </p>
            </div>
          )}
          <div className={over}>
            <BandRegularPrice lang={lang} />
          </div>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            {running && (
              <Link href={href(lang, "/")} className="btn-buy btn-lg offer-live">
                {t.see} <ArrowRight size={16} strokeWidth={2.2} aria-hidden />
              </Link>
            )}
            <Link href={href(lang, "/")} className={`btn-buy btn-lg ${over}`}>
              {t.see} <ArrowRight size={16} strokeWidth={2.2} aria-hidden />
            </Link>
            <DownloadButton
              source="offer-band"
              variant="secondary"
              label={t.trial}
              className="btn-lg"
            />
          </div>
          <p className="hud mt-5 !text-[13px] !tracking-[0.1em]">
            {t.facts}
          </p>
        </div>
      </div>
    </section>
  );
}
