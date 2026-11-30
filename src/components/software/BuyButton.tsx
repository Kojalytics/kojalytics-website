"use client";

import { useEffect, useState, type ReactNode } from "react";
import { ShoppingBag } from "lucide-react";
import { planText, type Plan } from "@/lib/pricing";
import { useDiscount } from "@/lib/discount-store";
import { PRICES, money } from "@/lib/currency";
import { useCurrency } from "@/lib/use-currency";
import { href } from "@/lib/i18n";
import { useLang } from "@/lib/use-lang";
import { hasTrackingConsent, track } from "@/lib/track";

const de = {
  busy: "Checkout öffnet sich …",
  label: (price: string, action: string) => `Für ${price} ${action}`,
};
const en: typeof de = {
  busy: "Opening checkout…",
  label: (price: string) => `Buy for ${price}`,
};

/**
 * Straight to Stripe Checkout for one plan (default: the one-time 79 € license). An active discount code (ad link or
 * price section) is shown in the label and attached to the checkout; otherwise Stripe's own page takes a code.
 * If the checkout can't start, the visitor lands on the price section instead. On English pages (/en …) the
 * checkout opens in English and returns to the English pages.
 */
export default function BuyButton({
  plan = "lifetime",
  label,
  caption,
  action = "kaufen",
  from,
  source,
  code,
  base = "btn-buy",
  children,
  className = "",
}: {
  plan?: Plan;
  label?: string;
  /** A short line above the label (the header's "Einmalkauf · kein Abo"). */
  caption?: string;
  /** The German verb after the price in the default label: "Für 39,50 € kaufen". English pages say "Buy for €39.50". */
  action?: string;
  /** "office": the ad landing page; Checkout then names Koja Office and its Back link returns there. */
  from?: "office";
  /** Where on the site the click happened, for the ad reports. */
  source: string;
  /** A code for the checkout when no discount is active yet (the header's offer button sends the offer code). */
  code?: string;
  /** The button's look: the green buy button, or "offer-chip" for the small offer chip in the header. */
  base?: string;
  /** Own content instead of the bag icon and the label. */
  children?: ReactNode;
  className?: string;
}) {
  const lang = useLang();
  const cur = useCurrency();
  const t = lang === "de" ? de : en;
  const [busy, setBusy] = useState(false);
  const discount = useDiscount();
  const reduced = discount?.prices[plan];
  const sendCode = discount && reduced !== undefined ? discount.code : code;

  // Coming back from Stripe with the Back button restores the page from the back/forward cache: unlock it again.
  useEffect(() => {
    const onShow = (e: PageTransitionEvent) => {
      if (e.persisted) setBusy(false);
    };
    window.addEventListener("pageshow", onShow);
    return () => window.removeEventListener("pageshow", onShow);
  }, []);

  async function buy() {
    setBusy(true);
    track("InitiateCheckout", { value: (reduced ?? PRICES[cur][plan]) / 100, currency: cur, content_name: `${plan}:${source}` });
    try {
      const start = async (withCode?: string) => {
        const res = await fetch("/api/license/checkout", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ plan, lang, track: hasTrackingConsent(), ...(from ? { from } : {}), ...(withCode ? { code: withCode } : {}) }),
        });
        const data = await res.json().catch(() => ({}));
        return res.ok && typeof data.url === "string" ? (data.url as string) : null;
      };
      // The header's offer code no longer accepted (offer just ended): still straight to Checkout, at the regular price.
      const url = (await start(sendCode)) ?? (sendCode && sendCode === code ? await start() : null);
      if (!url) throw new Error();
      window.location.href = url;
    } catch {
      setBusy(false);
      window.location.href = href(lang, "/#preise");
    }
  }

  return (
    <button type="button" onClick={buy} disabled={busy} className={`${base} ${className}`}>
      {!children && <ShoppingBag size={15} strokeWidth={2.2} aria-hidden />}
      {children && !busy ? (
        children
      ) : caption && !busy ? (
        <span className="flex flex-col items-start leading-tight">
          <span className="text-[9.5px] font-normal normal-case tracking-[0.04em] opacity-85">{caption}</span>
          <span>{label}</span>
        </span>
      ) : busy ? (
        t.busy
      ) : (
        (label ?? t.label(reduced !== undefined ? money(reduced, cur, lang) : planText(plan, lang, cur).label, action))
      )}
    </button>
  );
}
