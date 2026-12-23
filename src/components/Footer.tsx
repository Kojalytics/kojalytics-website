import Link from "next/link";
import { Facebook, Instagram, Youtube } from "lucide-react";
import { appsFor } from "@/lib/apps";
import CookieSettingsButton from "@/components/CookieSettingsButton";
import LanguageSwitch from "@/components/LanguageSwitch";
import SectionBar from "@/components/instrument/SectionBar";
import { Logo } from "@/components/Navigation";
import OfferBand from "@/components/offer/OfferBand";
import { href, type Lang } from "@/lib/i18n";
import { SOCIAL, type SocialId } from "@/lib/site";
import { AppName } from "@/components/ui/app-name";

// The channels' marks in the site's line-icon style, 18px in a 44px square link. lucide has no TikTok mark: its
// note shape is drawn here with the same stroke.
const TikTok = () => (
  <svg viewBox="0 0 24 24" width={18} height={18} fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d="M14 4v10.5a3.5 3.5 0 1 1-3.5-3.5" />
    <path d="M14 4c.3 2.6 1.9 4.2 4.5 4.5" />
  </svg>
);
const SOCIAL_ICON: Record<SocialId, React.ReactNode> = {
  facebook: <Facebook size={18} aria-hidden />,
  instagram: <Instagram size={18} aria-hidden />,
  tiktok: <TikTok />,
  youtube: <Youtube size={18} aria-hidden />,
};

// Links by their German address; href() turns them into the English ones.
const T = {
  de: {
    office: [
      { href: "/web", label: "Im Browser testen" },
      { href: "/preise", label: "Preise" },
      { href: "/warum-koja", label: "Warum Koja Office" },
      // The guides are German only: one link to their overview page, not every article (the list keeps growing)
      { href: "/ratgeber", label: "Ratgeber" },
      { href: "/fragen", label: "Häufige Fragen" },
      { href: "/kontakt", label: "Kontakt" },
    ],
    help: [
      { href: "/support", label: "Hilfe & Support" },
      { href: "/agb", label: "AGB" },
      { href: "/impressum", label: "Impressum" },
      { href: "/datenschutz", label: "Datenschutz" },
    ],
    by: "von Kojalytics aus Hamburg",
    tagline: "Koja Office: 14 Apps für Mac und Windows. Einmal zahlen, kein Abo, läuft offline.",
    apps: "Koja-Apps für Mac und Windows",
    helpTitle: "Hilfe & Recht",
    note: "Koja Office ist ein Angebot von Kojalytics. Genannte Produktnamen anderer Unternehmen sind Marken ihrer Inhaber.",
    language: "Sprache",
    follow: "Kojalytics auf",
    pay: "Sichere Zahlung über Stripe: Karte, PayPal oder Klarna.",
    withdrawTitle: "14 Tage Widerrufsrecht",
    withdrawText: "Einmal gekauft, kein Abo. Nicht zufrieden? Widerrufe innerhalb von 14 Tagen und bekomm dein Geld zurück.",
    withdraw: "Kauf widerrufen (14 Tage)",
  },
  en: {
    office: [
      { href: "/web", label: "Try in your browser" },
      { href: "/preise", label: "Pricing" },
      { href: "/warum-koja", label: "Why Koja Office" },
      { href: "/fragen", label: "FAQ" },
      { href: "/kontakt", label: "Contact" },
    ],
    help: [
      { href: "/support", label: "Help & support" },
      { href: "/agb", label: "Terms" },
      { href: "/impressum", label: "Imprint" },
      { href: "/datenschutz", label: "Privacy" },
    ],
    by: "by Kojalytics, Hamburg, Germany",
    tagline: "Koja Office: 14 apps for Mac and Windows. Pay once, no subscription, works offline.",
    apps: "Koja apps for Mac and Windows",
    helpTitle: "Help & legal",
    note: "Koja Office is offered by Kojalytics. Product names of other companies are trademarks of their owners.",
    language: "Language",
    follow: "Kojalytics on",
    pay: "Secure payment through Stripe: card, PayPal or Klarna.",
    withdrawTitle: "14-day right of withdrawal",
    withdrawText: "One purchase, no subscription. Not happy? Withdraw within 14 days and get your money back.",
    withdraw: "Withdraw from purchase (14 days)",
  },
};

const linkCls = "text-sm text-muted transition-colors hover:text-foreground";

/**
 * `legalOnly` (the Digistore24 partner page, /office): only contact and legal links, no links to the shop pages.
 * `offer`: the Koja Office band above the footer (OfferBand), on by default; off on the pages that sell already
 * (/software and below, /office) and on legal and privacy pages.
 */
export default function Footer({ legalOnly = false, offer = true, lang = "de" }: { legalOnly?: boolean; offer?: boolean; lang?: Lang }) {
  const t = T[lang];
  return (
    <>
      {offer && !legalOnly && <OfferBand lang={lang} />}
      <footer>
        <div className="rail crosshairs">
          <SectionBar index="—" label="Koja Office" meta={t.by} />
          <div className="cells grid-cols-2 border-b border-border md:grid-cols-12">
            <div className="col-span-2 p-6 md:col-span-3 md:p-8">
              <Logo lang={lang} />
              <p className="mt-5 max-w-xs text-sm leading-relaxed text-muted">{t.tagline}</p>
              <a href="mailto:support@kojalytics.com" className="hud mt-6 block hover:text-foreground">
                support@kojalytics.com
              </a>
              {/* The official channels (src/lib/site.ts); new tab, so the shop stays open */}
              {SOCIAL.length > 0 && (
                <ul className="mt-6 flex flex-wrap gap-2">
                  {SOCIAL.map((c) => (
                    <li key={c.id}>
                      <a
                        href={c.url}
                        target="_blank"
                        rel="noopener me"
                        aria-label={`${t.follow} ${c.label}`}
                        title={`${t.follow} ${c.label}`}
                        className="grid h-11 w-11 place-items-center rounded-full border border-border-strong text-foreground transition-colors hover:border-foreground hover:bg-foreground hover:text-background"
                      >
                        {SOCIAL_ICON[c.id]}
                      </a>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {!legalOnly && (
              <>
                <div className="col-span-2 p-6 md:col-span-7 md:p-8">
                  <p className="hud mb-5">{t.apps}</p>
                  <ul className="grid grid-cols-2 gap-x-8 gap-y-2.5 lg:grid-cols-3">
                    {appsFor(lang).map((app) => (
                      <li key={app.slug}>
                        <Link href={href(lang, `/software/${app.slug}`)} prefetch={false} className={linkCls}>
                          <AppName word={app.word} />
                          <span className="sr-only"> – {app.kind}</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>

              </>
            )}

            {/* On phones the full width, the two lists side by side; from md on one narrow column, one list under the other */}
            <div
              className={`col-span-2 grid grid-cols-2 gap-x-6 p-6 md:block md:p-8 ${legalOnly ? "md:col-span-9" : "md:col-span-2"}`}
            >
              {!legalOnly && (
                <div>
                  <p className="hud mb-5">Koja Office</p>
                  <ul className="space-y-2.5 md:mb-9">
                    {t.office.map((l) => (
                      <li key={l.href}>
                        <Link href={href(lang, l.href)} className={linkCls}>
                          {l.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              <div>
              <p className="hud mb-5">{t.helpTitle}</p>
              <ul className="space-y-2.5">
                {t.help.map((l) => (
                  <li key={l.href}>
                    <Link href={href(lang, l.href)} className={linkCls}>
                      {l.label}
                    </Link>
                  </li>
                ))}
                <li>
                  <CookieSettingsButton />
                </li>
              </ul>
              </div>
            </div>
          </div>

          {/* The withdrawal function (§ 356a BGB) must be on every page, highlighted and apart from the legal links, and
              labelled "Vertrag widerrufen" or with an equivalent, unambiguous wording. "Kauf widerrufen", because
              "Vertrag" makes visitors think of a subscription; the word "widerrufen" has to stay. */}
          <div className="flex flex-col gap-4 border-b border-border px-5 py-6 sm:flex-row sm:items-center sm:justify-between md:px-10">
            <p className="max-w-2xl text-sm leading-relaxed text-muted">
              <strong className="block text-[15px] font-semibold text-foreground">{t.withdrawTitle}</strong>
              {t.withdrawText}
            </p>
            <Link href={href(lang, "/widerrufen")} className="btn-secondary w-full shrink-0 sm:w-auto">
              {t.withdraw}
            </Link>
          </div>

          <div className="flex flex-col gap-3 px-5 py-6 text-xs leading-relaxed text-muted md:flex-row md:justify-between md:px-10">
            <div className="flex flex-wrap items-center gap-x-8 gap-y-3">
              <p className="hud">&copy; {new Date().getFullYear()} Kojalytics</p>
              {!legalOnly && <LanguageSwitch lang={lang} label={t.language} />}
            </div>
            <p className="max-w-2xl md:text-right">
              {!legalOnly && <>{t.pay} </>}
              {t.note}
            </p>
          </div>
        </div>
      </footer>
    </>
  );
}
