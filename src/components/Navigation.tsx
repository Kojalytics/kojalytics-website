"use client";

import { useEffect, useRef, useState } from "react";
import { useCurrency } from "@/lib/use-currency";
import { money } from "@/lib/currency";
import { ArrowRight, Menu, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import DownloadButton from "@/components/software/DownloadButton";
import BuyButton from "@/components/software/BuyButton";
import DigistoreBuyButton from "@/components/software/DigistoreBuyButton";
import RevealManager from "@/components/instrument/RevealManager";
import ScrollRuler from "@/components/instrument/ScrollRuler";
import { useDiscount } from "@/lib/discount-store";
import { planText } from "@/lib/pricing";
import { isOfferRunning, isSaleDiscount, offerText, percentText } from "@/lib/offer";
import { roundedPercent } from "@/lib/price-settings";
import { usePrices } from "@/lib/use-prices";
import { href, switchPath, type Lang } from "@/lib/i18n";
import { useLang } from "@/lib/use-lang";

// Links by their German address; href() turns them into the English ones. The guides are German only.
const T = {
  de: {
    links: [
      { href: "/", label: "Koja Office" },
      { href: "/#apps", label: "Apps" },
      { href: "/web", label: "Im Browser testen" },
      { href: "/#preise", label: "Preise" },
      { href: "/ratgeber", label: "Ratgeber" },
      { href: "/support", label: "Support" },
    ],
    home: "Koja Office Startseite",
    buy: "Kaufen",
    offerCaption: (label: string, end: string | null) => (end ? `${label} · bis ${end}` : `${label} · Rabattaktion`),
    buyHead: "Einmalkauf · kein Abo",
    buyLong: (price: string) => `Koja Office kaufen · ${price}`,
    menuPlain: (price: string) => `13 Apps für Mac und Windows, einmal ${price}, kein Abo.`,
    seeFull: "Koja Office ansehen",
    intro: (end: string | null) => (end ? `Aktionspreis bis ${end}` : "Aktionspreis"),
    menuOffer: "13 Apps für Mac und Windows, einmal",
    instead: "statt",
    prices: "Preise",
    nav: "Hauptnavigation",
    close: "Menü schließen",
    open: "Menü öffnen",
    other: { short: "EN", long: "English", title: "This page in English" },
  },
  en: {
    links: [
      { href: "/", label: "Koja Office" },
      { href: "/#apps", label: "Apps" },
      { href: "/web", label: "Try in browser" },
      { href: "/#preise", label: "Pricing" },
      { href: "/support", label: "Support" },
    ],
    home: "Koja Office home",
    buy: "Buy",
    offerCaption: (label: string, end: string | null) => (end ? `${label} · until ${end}` : `${label} · Sale`),
    buyHead: "One-time purchase · no subscription",
    buyLong: (price: string) => `Buy Koja Office · ${price}`,
    menuPlain: (price: string) => `13 apps for Mac and Windows, ${price} once, no subscription.`,
    seeFull: "See Koja Office",
    intro: (end: string | null) => (end ? `Sale price until ${end}` : "Sale price"),
    menuOffer: "13 apps for Mac and Windows, once",
    instead: "instead of",
    prices: "Pricing",
    nav: "Main navigation",
    close: "Close menu",
    open: "Open menu",
    other: { short: "DE", long: "Deutsch", title: "Diese Seite auf Deutsch" },
  },
};

/** `header`: in the header the word gets smaller below 380px and gives way below 360px, so the offer button fits beside it. */
export function Logo({ header = false, lang = "de" }: { header?: boolean; lang?: Lang }) {
  return (
    <Link href={href(lang, "/")} className="flex items-center gap-2.5" title={T[lang].home}>
      {/* The Koja Office mark as printed on the box (public/office/koja-k.webp); on the dark phone header it sits on a white tile */}
      <span aria-hidden className={`grid h-7 w-7 shrink-0 place-items-center ${header ? "max-lg:bg-white" : ""}`}>
        {/* eslint-disable-next-line @next/next/no-img-element -- a 2 KB mark at a fixed size */}
        <img src="/office/koja-k.webp" alt="" width={28} height={28} className={header ? "max-lg:h-6 max-lg:w-6" : ""} />
      </span>
      <span className={`display text-[17px] tracking-[-0.01em] ${header ? "max-[379px]:text-[14px] max-[359px]:hidden" : ""}`}>
        Koja Office
      </span>
    </Link>
  );
}

/**
 * While a sale from /admin/preise runs: a small line with its name (and last day) above the yellow percentage (rounded
 * up), the sale price and the struck regular price, black, white and yellow, on phones and desktops. A click opens
 * Stripe Checkout straight away at the sale price (or with an active discount code). After the end the inline script
 * in layout.tsx hides it (.offer-live) and the regular buy button (.offer-over) shows, so cached pages switch over too.
 */
function OfferCheckout() {
  const lang = useLang();
  const cur = useCurrency();
  const prices = usePrices();
  const t = T[lang];
  const offer = offerText(lang, cur, prices);
  const discount = useDiscount();
  // A discount code on top of the sale shows its own price (Stripe takes it off the sale price).
  const code = discount && !isSaleDiscount(discount) ? discount.prices.lifetime : undefined;
  const cents = code ?? offer.cents;
  const pct = code !== undefined ? roundedPercent(planText("lifetime", lang, cur, prices).cents, cents) : offer.percent;
  return (
    <div className="grid max-[359px]:flex-1 [&>*]:[grid-area:1/1]">
      <div className="offer-live flex items-center px-2.5 sm:px-4">
        <BuyButton source="nav-offer" base="offer-chip" className="max-[359px]:w-full">
          <span className="offer-chip-cap">
            <span className="lg:hidden">{offer.label}</span>
            <span className="max-lg:hidden">{t.offerCaption(offer.label, offer.endShort)}</span>
          </span>
          <span className="offer-chip-row">
            <span className="offer-chip-pct">{percentText(pct, lang)}</span>
            <span>{money(cents, cur, lang)}</span>
            <s className="offer-chip-was max-sm:hidden">{offer.regular}</s>
          </span>
        </BuyButton>
      </div>
      <div className="offer-over flex">
        <HeaderBuy />
      </div>
    </div>
  );
}

/**
 * The right side of the header while no offer runs: straight to checkout for the one-time licence. Phones and tablets:
 * "79 € · Kaufen"; from lg a small heading line ("Einmalkauf · kein Abo") above "Koja Office kaufen · 79 €".
 * An active discount code shows its price.
 */
function HeaderBuy() {
  const lang = useLang();
  const cur = useCurrency();
  const t = T[lang];
  const prices = usePrices();
  const reduced = useDiscount()?.prices.lifetime;
  const price = reduced !== undefined ? money(reduced, cur, lang) : planText("lifetime", lang, cur, prices).label;
  return (
    <div className="flex max-[359px]:flex-1">
      <BuyButton
        source="nav"
        label={`${price} · ${t.buy}`}
        className="!min-h-full !gap-2 !whitespace-nowrap !border-0 !px-3.5 !text-[11px] !tracking-[0.08em] max-[359px]:flex-1 lg:!hidden"
      />
      <BuyButton
        source="nav"
        label={t.buyLong(price)}
        caption={t.buyHead}
        className="hidden !min-h-full !gap-2.5 !whitespace-nowrap !border-0 !px-6 !text-[11.5px] lg:!inline-flex"
      />
    </div>
  );
}

/** First row of the phone menu: the offer, large. Rendered only when the menu opens, so it can read the clock. */
function MenuOffer({ onClose }: { onClose: () => void }) {
  const lang = useLang();
  const cur = useCurrency();
  const t = T[lang];
  const prices = usePrices();
  const offer = offerText(lang, cur, prices);
  const regular = planText("lifetime", lang, cur, prices).label;
  if (!isOfferRunning(prices)) {
    return (
      <Link href={href(lang, "/")} onClick={onClose} className="nav-offer-row">
        <span className="display block text-[1.7rem]">Koja Office</span>
        <span className="mt-2 block text-[16px] leading-snug text-[#d6d6dc]">{t.menuPlain(regular)}</span>
        <span className="link-hud mt-5 !text-white">
          {t.seeFull} <ArrowRight size={14} aria-hidden />
        </span>
      </Link>
    );
  }
  return (
    <Link href={href(lang, "/")} onClick={onClose} className="nav-offer-row">
      <span className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <span className="offer-tag">{offer.label}</span>
        <span className="text-[16px] leading-snug text-[#d6d6dc]">
          {percentText(offer.percent, lang)} · {t.intro(offer.endLong)}
        </span>
      </span>
      <span className="display mt-4 block text-[1.7rem]">Koja Office</span>
      <span className="mt-2 block text-[16px] leading-snug text-[#d6d6dc]">
        {t.menuOffer}{" "}
        <span className="whitespace-nowrap">
          <b className="font-semibold text-white">{offer.price}</b> {t.instead} <s>{regular}</s>
        </span>
      </span>
      <span className="mt-5 flex justify-end">
        <span className="link-hud !text-white">
          {t.seeFull} <ArrowRight size={14} aria-hidden />
        </span>
      </span>
    </Link>
  );
}

/**
 * Phones and tablets: the header is dark and its two-tone gradient slowly shifts from ink through indigo and violet to
 * navy as the page scrolls. The same colour goes into the phone theme colour, so the status bar above the page (the
 * clock on an iPhone) matches the header. Wide screens keep the white header.
 */
const TINTS: [number, string, string][] = [
  [0, "#0e0e10", "#1a1538"],
  [0.35, "#141233", "#2b1b5f"],
  [0.7, "#0f1b3c", "#1d3678"],
  [1, "#121018", "#2a1d4a"],
];
const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const mix = (a: string, b: string, f: number) => {
  const [x, y] = [rgb(a), rgb(b)];
  return `#${x.map((v, i) => Math.round(v + (y[i] - v) * f).toString(16).padStart(2, "0")).join("")}`;
};
function tintAt(p: number): [string, string] {
  const i = Math.max(0, TINTS.findIndex(([at]) => at >= p) - 1);
  const [a, b] = [TINTS[i], TINTS[Math.min(i + 1, TINTS.length - 1)]];
  const f = b[0] > a[0] ? (p - a[0]) / (b[0] - a[0]) : 0;
  return [mix(a[1], b[1], f), mix(a[2], b[2], f)];
}

function useHeaderTint(header: React.RefObject<HTMLElement | null>) {
  useEffect(() => {
    const phone = window.matchMedia("(max-width: 1023px)");
    const meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"][media*="max-width"]');
    let frame = 0;
    const update = () => {
      frame = 0;
      if (!phone.matches || !header.current) return;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const [from, to] = tintAt(max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0);
      header.current.style.setProperty("--hdr-a", from);
      header.current.style.setProperty("--hdr-b", to);
      meta?.setAttribute("content", from);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    phone.addEventListener("change", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      phone.removeEventListener("change", onScroll);
      cancelAnimationFrame(frame);
    };
  }, [header]);
}

/**
 * `cta`: the right side of the header. "download" (default), "contact" and "buy" all show the black offer button while the
 * offer runs (src/lib/offer.ts), straight to checkout, otherwise the buy button. "buy-ds24" (the Digistore24 partner page) keeps its own setup: "Preise" to the price section of that page, the
 * Digistore24 buy button, the trial button on phones and no site links, so partner buyers stay on that page.
 */
export default function Navigation({ cta = "download" }: { cta?: "download" | "contact" | "buy" | "buy-ds24" }) {
  const pathname = usePathname();
  const lang = useLang();
  const t = T[lang];
  const prices = usePrices();
  const ds24 = cta === "buy-ds24";
  const navLinks = t.links.map((l) => ({ href: href(lang, l.href), label: l.label }));
  const links = ds24 ? [] : navLinks;
  // The phone menu opens with the Koja Office row (MenuOffer), so its plain item would be a second "Koja Office".
  const menuLinks = ds24 ? [{ href: "#preise", label: t.prices }] : navLinks.slice(1);
  // The same page in the other language; none on the partner page and on German-only pages (guides).
  const otherHref = switchPath(pathname ?? "/", lang === "de" ? "en" : "de");
  const other = ds24 || otherHref === pathname ? null : { href: otherHref, hrefLang: lang === "de" ? "en" : "de" };
  const home = href(lang, "/");
  const [openFor, setOpenFor] = useState<string | null>(null);
  const headerRef = useRef<HTMLElement>(null);
  useHeaderTint(headerRef);
  // The menu closes on its own when the route changes.
  const mobileOpen = openFor === pathname;

  const isActive = (link: string) => !link.includes("#") && (pathname === link || (link !== home && pathname.startsWith(`${link}/`)));

  return (
    <>
      <RevealManager />
      <ScrollRuler />
      <header ref={headerRef} className="site-header fixed inset-x-0 top-0 z-50 h-12 border-b border-border bg-white/95 backdrop-blur-md">
        <nav className="flex h-full items-stretch" aria-label={t.nav}>
          <div className={`flex items-center border-r border-border md:px-5 ${ds24 ? "px-4" : "px-3 min-[400px]:px-4"}`}>
            <Logo header={!ds24} lang={lang} />
          </div>

          <ul className="hidden items-stretch lg:flex">
            {links.map((link) => (
              <li key={link.href} className="flex items-center px-1 first:pl-3 xl:px-1.5">
                <Link
                  href={link.href}
                  aria-current={isActive(link.href) ? "page" : undefined}
                  className={`px-2 py-1 font-mono text-[11.5px] font-medium uppercase tracking-[0.14em] transition-colors ${
                    isActive(link.href) ? "bg-foreground text-white" : "text-muted hover:text-foreground"
                  }`}
                >
                  {link.label}
                </Link>
              </li>
            ))}
            {other && (
              <li className="flex items-center px-1 xl:px-1.5">
                <Link
                  href={other.href}
                  hrefLang={other.hrefLang}
                  title={t.other.title}
                  className="px-2 py-1 font-mono text-[11.5px] font-medium uppercase tracking-[0.14em] text-muted transition-colors hover:text-foreground"
                >
                  {t.other.short}
                </Link>
              </li>
            )}
          </ul>

          {/* Below 360px the logo is the K alone and the offer fills the space up to the menu button. */}
          <div className={`ml-auto flex items-stretch ${ds24 ? "" : "max-[359px]:flex-1"}`}>
            {ds24 ? (
              <>
                <Link
                  href="#preise"
                  className="hidden items-center border-l border-border px-5 font-mono text-[11.5px] font-medium uppercase tracking-[0.14em] text-muted transition-colors hover:text-foreground xl:flex"
                >
                  {t.prices}
                </Link>
                <DigistoreBuyButton source="nav" className="hidden !min-h-full !border-0 !px-5 !text-[11.5px] lg:inline-flex" />
                <DownloadButton
                  source="nav-mobile"
                  label="Testen"
                  webLabel="Testen"
                  className="!min-h-full !gap-2 !border-0 !px-4 !text-[11px] lg:!hidden"
                />
              </>
            ) : !isOfferRunning(prices) ? (
              <HeaderBuy />
            ) : (
              <OfferCheckout />
            )}
            <button
              onClick={() => setOpenFor(mobileOpen ? null : pathname)}
              className="grid w-12 place-items-center border-l border-border text-foreground max-lg:text-white lg:hidden"
              aria-label={mobileOpen ? t.close : t.open}
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </nav>
      </header>

      {mobileOpen && (
        <div className="fixed inset-0 top-12 z-40 overflow-y-auto bg-white lg:hidden">
          {!ds24 && <MenuOffer onClose={() => setOpenFor(null)} />}
          <ul className="border-b border-border">
            {menuLinks.map((link, i) => (
              <li key={link.href} className="border-t border-border first:border-t-0">
                <Link href={link.href} onClick={() => setOpenFor(null)} className="flex items-center justify-between px-5 py-5">
                  <span className="display text-2xl">{link.label}</span>
                  <span className="hud text-faint">{String(i + 1).padStart(2, "0")}</span>
                </Link>
              </li>
            ))}
            {other && (
              <li className="border-t border-border">
                <Link href={other.href} hrefLang={other.hrefLang} onClick={() => setOpenFor(null)} className="flex items-center justify-between px-5 py-5">
                  <span className="display text-2xl">{t.other.long}</span>
                  <span className="hud text-faint">{t.other.short}</span>
                </Link>
              </li>
            )}
          </ul>
        </div>
      )}
    </>
  );
}
