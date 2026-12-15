"use client";

import { Tag } from "lucide-react";
import { useCurrency } from "@/lib/use-currency";
import { money } from "@/lib/currency";
import { planText } from "@/lib/pricing";
import { useDiscount } from "@/lib/discount-store";
import { discountLabel } from "@/lib/discount-text";
import { useLang } from "@/lib/use-lang";
import { isSaleDiscount, offerText, percentText } from "@/lib/offer";
import { usePrices } from "@/lib/use-prices";
import SaleCoupon from "@/components/offer/SaleCoupon";

const de = { active: ["Rabattcode ", " ist aktiv:"] };
const en: typeof de = { active: ["Discount code ", " is active:"] };

/** The one-time price in a headline: with an active discount code the reduced price, the normal one struck through. */
export default function LifetimePrice() {
  const lang = useLang();
  const cur = useCurrency();
  const prices = usePrices();
  const reduced = useDiscount()?.prices.lifetime;
  const full = planText("lifetime", lang, cur, prices).label;
  if (reduced === undefined) return <span className="text-highlight">{full}</span>;
  return (
    <>
      <s className="text-[0.7em] text-faint decoration-2 whitespace-nowrap">{full}</s>{" "}
      <span className="text-highlight whitespace-nowrap">{money(reduced, cur, lang)}</span>
    </>
  );
}

/** One line under the hero buttons while a discount code or a sale is active. */
export function ActiveDiscountNote() {
  const lang = useLang();
  const cur = useCurrency();
  const prices = usePrices();
  const t = lang === "de" ? de : en;
  const discount = useDiscount();
  if (discount?.prices.lifetime === undefined) return null;
  if (isSaleDiscount(discount)) {
    const offer = offerText(lang, cur, prices);
    return (
      <p className="rise-in mt-4 flex items-center justify-center gap-2 text-[15px] [--i:2]" role="status">
        <Tag size={15} className="shrink-0 text-success" aria-hidden />
        <SaleCoupon lang={lang} label={offer.label} percent={percentText(offer.percent, lang)} code={prices.saleCode} />
      </p>
    );
  }
  return (
    <p className="rise-in mt-4 flex items-center justify-center gap-2 text-[15px] [--i:2]" role="status">
      <Tag size={15} className="shrink-0 text-success" aria-hidden />
      <span>
        {t.active[0]}<span className="font-mono font-semibold tracking-[0.06em]">{discount.code}</span>{t.active[1]}{" "}
        <span className="whitespace-nowrap font-semibold">{discountLabel(discount.label, lang)}</span>
      </span>
    </p>
  );
}
