"use client";

import { useEffect, useState } from "react";
import { Check, MonitorPlay, ShoppingBag, Tag, X } from "lucide-react";
import { planText, type Plan } from "@/lib/pricing";
import { applyDiscount, clearDiscount, useDiscount } from "@/lib/discount-store";
import { money, vatIncluded } from "@/lib/currency";
import { usePrices } from "@/lib/use-prices";
import { useCurrency } from "@/lib/use-currency";
import { discountLabel } from "@/lib/discount-text";
import { href } from "@/lib/i18n";
import { hasWebApp } from "@/lib/web-apps";
import { useLang } from "@/lib/use-lang";
import { track, hasTrackingConsent } from "@/lib/track";
import { isOfferRunning, isSaleDiscount, offerText, percentText } from "@/lib/offer";
import SaleCoupon from "@/components/offer/SaleCoupon";

const de = {
  included: {
    lifetime: ["Alle 14 Koja-Apps, ohne Ablaufdatum", "Updates über den Kojalytics Launcher", "Auf bis zu 3 Geräten (Mac oder Windows-PC)", "Kein Abo: einmal zahlen, keine Verlängerung"],
  } as Record<"lifetime", string[]>,
  note: (vat: boolean) => `Einmal zahlen, dauerhaft nutzen. Nichts zu kündigen.${vat ? " Inkl. MwSt." : ""}`,
  cta: (price: string) => `Für ${price} dauerhaft kaufen`,
  busy: "Sicherer Checkout öffnet sich …",
  compare: "Zum Vergleich: Adobe Creative Cloud Pro kostet 77,99 € im Monat, Microsoft 365 Single 99 € im Jahr.",
  applied: ["Rabattcode ", " angewendet:"],
  remove: " Entfernen",
  redeemLabel: " Rabattcode einlösen",
  placeholder: "Code eingeben",
  checking: "Wird geprüft …",
  redeem: "Einlösen",
  codeFailed: "Der Code konnte nicht geprüft werden.",
  codeRetry: "Der Code konnte nicht geprüft werden. Bitte versuche es gleich noch einmal.",
  checkoutFailed: "Der Bezahlvorgang konnte nicht gestartet werden. Bitte versuche es gleich noch einmal.",
  trialTitle: "Erst testen?",
  trial: "11 der 14 Apps laufen kostenlos im Browser, ohne Installation und ohne Zahlungsdaten.",
  trialApp: (name: string) => `Teste ${name} kostenlos im Browser, ohne Installation und ohne Zahlungsdaten.`,
  download: "Im Browser testen",
  tryApp: (name: string) => `${name} im Browser testen`,
  haveCode: "Rabattcode einlösen",
  included_title: "Das ist dabei",
};

const en: typeof de = {
  included: {
    lifetime: ["All 14 Koja apps, no expiry date", "Updates through the Kojalytics Launcher", "On up to 3 devices (Mac or Windows PC)", "No subscription: pay once, no renewal"],
  },
  note: (vat: boolean) => `Pay once, no expiry date. Nothing to cancel.${vat ? " Incl. VAT." : ""}`,
  cta: (price: string) => `Buy for ${price}`,
  busy: "Opening secure checkout…",
  compare: "For comparison: Adobe Creative Cloud Pro costs €77.99 a month, Microsoft 365 Single €99 a year.",
  applied: ["Discount code ", " applied:"],
  remove: " Remove",
  redeemLabel: " Redeem a discount code",
  placeholder: "Enter code",
  checking: "Checking…",
  redeem: "Redeem",
  codeFailed: "We couldn't check the code.",
  codeRetry: "We couldn't check the code. Please try again in a moment.",
  checkoutFailed: "We couldn't start the checkout. Please try again in a moment.",
  trialTitle: "Try first?",
  trial: "11 of the 14 apps run free in your browser, with no installation and no payment details.",
  trialApp: (name: string) => `Try ${name} free in your browser, with no installation and no payment details.`,
  download: "Try in your browser",
  tryApp: (name: string) => `Try ${name} in your browser`,
  haveCode: "Redeem a discount code",
  included_title: "What you get",
};

/** On an app page `app` is that app: the "Erst testen?" box then opens it right in the browser, if it has a browser version. */
export default function PricingCards({ source, app }: { source: string; app?: { slug: string; name: string } }) {
  const lang = useLang();
  const testApp = app && hasWebApp(app.slug) ? app : null;
  const cur = useCurrency();
  const vat = vatIncluded(cur);
  const t = lang === "de" ? de : en;
  const [busy, setBusy] = useState<Plan | null>(null);
  const [error, setError] = useState<{ plan: Plan; message: string } | null>(null);
  const [code, setCode] = useState("");
  const [checking, setChecking] = useState(false);
  const [codeError, setCodeError] = useState<string | null>(null);
  const [codeOpen, setCodeOpen] = useState(false);
  // Shared with the other buy buttons; an ad link (?code=X) fills it on its own.
  const discount = useDiscount();
  const prices = usePrices();
  const sale = isSaleDiscount(discount);

  // Coming back from Stripe with the Back button restores this page from the back/forward cache: unlock it again.
  useEffect(() => {
    const onShow = (e: PageTransitionEvent) => {
      if (e.persisted) setBusy(null);
    };
    window.addEventListener("pageshow", onShow);
    return () => window.removeEventListener("pageshow", onShow);
  }, []);

  async function redeem(e: React.FormEvent) {
    e.preventDefault();
    if (!code.trim()) return;
    setChecking(true);
    setCodeError(null);
    try {
      const res = await fetch("/api/license/discount", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code, lang }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setCodeError(data.error || t.codeFailed);
        return;
      }
      applyDiscount(data);
    } catch {
      setCodeError(t.codeRetry);
    } finally {
      setChecking(false);
    }
  }

  async function checkout(plan: Plan) {
    const price = discount?.prices[plan] ?? planText(plan, lang, cur, prices).cents;
    setBusy(plan);
    setError(null);
    track("InitiateCheckout", { value: price / 100, currency: cur, content_name: plan });
    try {
      const res = await fetch("/api/license/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        // The sale needs no code: the checkout charges the sale price by itself.
        body: JSON.stringify({ plan, lang, track: hasTrackingConsent(), ...(discount && !sale && discount.prices[plan] !== undefined ? { code: discount.code } : {}) }),
      });
      const data = await res.json();
      if (!res.ok || !data.url) throw new Error(data.error || "checkout failed");
      window.location.href = data.url;
    } catch (err) {
      const message = err instanceof Error && err.message !== "checkout failed" ? err.message : null;
      setError({ plan, message: message || t.checkoutFailed });
      setBusy(null);
    }
  }

  const plan: Plan = "lifetime";
  const p = planText(plan, lang, cur, prices);
  const reduced = discount?.prices[plan];

  return (
    <div className="grid gap-6">
      {/* The one-time purchase (the only plan since December 2026): price, what's in it, one buy button. */}
      <div className="grid max-w-3xl border border-border">
        <div className="flex flex-col p-5 sm:p-8">
          <p className="hud mb-3 text-foreground">{p.name}</p>
          <p className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
            {reduced !== undefined && <span className="display whitespace-nowrap text-2xl text-faint line-through decoration-2">{p.label}</span>}
            <span className="display whitespace-nowrap text-5xl sm:text-6xl">{reduced !== undefined ? money(reduced, cur, lang) : p.label}</span>
            <span className="hud">{p.per}</span>
          </p>
          <p className="mt-2 text-sm text-muted">
            {t.note(vat)}
          </p>
          {/* German list prices of Adobe and Microsoft: only next to euro prices */}
          {cur === "EUR" && (
            <p className="mt-3 border-l-2 border-buy pl-3 text-sm leading-relaxed text-foreground">
              {t.compare}
            </p>
          )}
          <p className="hud mt-6">{t.included_title}</p>
          <ul className="mb-8 mt-3 grid gap-3">
            {t.included[plan].map((item) => (
              <li key={item} className="flex gap-3 text-[15px]">
                <Check size={18} strokeWidth={2.6} className="mt-0.5 shrink-0 text-success" aria-hidden />
                {item}
              </li>
            ))}
          </ul>
          <div className="mt-auto grid gap-3">
            <button onClick={() => checkout(plan)} disabled={busy !== null} className="w-full btn-buy">
              <ShoppingBag size={15} strokeWidth={2.2} aria-hidden />
              {busy === plan ? t.busy : t.cta(reduced !== undefined ? money(reduced, cur, lang) : p.label)}
            </button>
            {error?.plan === plan && busy === null && (
              <p className="text-sm font-medium text-red-700" role="alert">
                {error.message}
              </p>
            )}

            {/* Discount code: small, for people who have one; an applied code shows its status here. Without a running
                offer the field stays hidden, so nobody leaves to hunt for a code (Stripe's page still takes one). */}
            {discount && sale ? (
              <div className="flex flex-wrap items-center gap-2 border-t border-border pt-3 text-sm" role="status">
                <Tag size={15} className="shrink-0 text-success" aria-hidden />
                <SaleCoupon lang={lang} label={offerText(lang, cur, prices).label} percent={percentText(offerText(lang, cur, prices).percent, lang)} endLong={offerText(lang, cur, prices).endLong} code={prices.saleCode} />
              </div>
            ) : discount ? (
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3 text-sm" role="status">
                <p className="flex items-center gap-2">
                  <Tag size={15} className="shrink-0 text-success" aria-hidden />
                  <span>
                    {t.applied[0]}
                    <span className="font-mono font-semibold tracking-[0.06em]">{discount.code}</span>
                    {t.applied[1]} <span className="whitespace-nowrap font-semibold">{discountLabel(discount.label, lang)}</span>
                  </span>
                </p>
                <button
                  type="button"
                  onClick={() => {
                    clearDiscount();
                    setCode("");
                  }}
                  className="hud inline-flex min-h-11 items-center gap-1.5 hover:text-foreground"
                >
                  <X size={13} aria-hidden />
                  {t.remove}
                </button>
              </div>
            ) : !isOfferRunning(prices) ? null : !codeOpen ? (
              <button type="button" onClick={() => setCodeOpen(true)} className="hud inline-flex min-h-11 items-center gap-1.5 justify-self-start hover:text-foreground">
                <Tag size={13} aria-hidden />
                {t.haveCode}
              </button>
            ) : (
              <form onSubmit={redeem} className="flex gap-2 border-t border-border pt-3">
                <label htmlFor="discount-code" className="sr-only">
                  {t.redeemLabel}
                </label>
                <input
                  id="discount-code"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  autoFocus
                  autoComplete="off"
                  autoCapitalize="characters"
                  spellCheck={false}
                  maxLength={64}
                  placeholder={t.placeholder}
                  aria-invalid={codeError ? true : undefined}
                  aria-describedby={codeError ? "discount-error" : undefined}
                  className="min-h-11 w-full min-w-0 flex-1 border border-border-strong bg-white px-3 font-mono text-sm uppercase tracking-[0.06em] text-foreground placeholder:normal-case placeholder:tracking-normal placeholder:text-muted focus:border-foreground focus:outline-none"
                />
                <button type="submit" disabled={checking || !code.trim()} className="btn-secondary !min-h-11 !px-4">
                  {checking ? t.checking : t.redeem}
                </button>
              </form>
            )}
            {codeError && !discount && (
              <p id="discount-error" className="text-sm font-medium text-red-700" role="alert">
                {codeError}
              </p>
            )}
          </div>
        </div>
      </div>


      <div className="flex flex-col items-start gap-4 border border-border p-6 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-[15px]">
          <span className="hud mr-2 text-foreground">{t.trialTitle}</span>
          <span className="text-muted">{testApp ? t.trialApp(testApp.name) : t.trial}</span>
        </p>
        <a href={href(lang, testApp ? `/web/${testApp.slug}` : "/web")} onClick={() => track("Lead", { content_name: `${source}-web` })} className="btn-secondary sm:whitespace-nowrap">
          <MonitorPlay size={15} strokeWidth={2.2} aria-hidden /> {testApp ? t.tryApp(testApp.name) : t.download}
        </a>
      </div>
    </div>
  );
}
