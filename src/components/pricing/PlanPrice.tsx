"use client";

import { MONTHLY, money, vatIncluded } from "@/lib/currency";
import { planText, type Plan } from "@/lib/pricing";
import { useDiscount } from "@/lib/discount-store";
import { usePrices } from "@/lib/use-prices";
import { useCurrency } from "@/lib/use-currency";
import { useLang } from "@/lib/use-lang";

const de = {
  first: "im ersten Monat",
  vat: " · inkl. MwSt.",
  pays: (n: number) => `Lohnt sich ab dem ${n}. Monat`,
};
const en: typeof de = {
  first: "for the first month",
  vat: " · incl. VAT",
  pays: (n: number) => `Pays for itself from month ${n}`,
};

/** What the one-time license costs today: the price of an active discount code or sale, otherwise the regular one. */
function useLifetimeNow() {
  const lang = useLang();
  const cur = useCurrency();
  const prices = usePrices();
  const reduced = useDiscount()?.prices.lifetime;
  return reduced ?? planText("lifetime", lang, cur, prices).cents;
}

/** A plan's price on the pricing page (/preise): with a discount the reduced price, the regular one struck through. */
export default function PlanPrice({ plan }: { plan: Plan }) {
  const lang = useLang();
  const cur = useCurrency();
  const prices = usePrices();
  const discount = useDiscount();
  const t = lang === "de" ? de : en;
  const p = planText(plan, lang, cur, prices);
  const reduced = discount?.prices[plan];
  const firstMonth = plan === "monthly" && reduced !== undefined && discount?.duration !== "forever";
  return (
    <>
      <p className="pr-price">
        {reduced !== undefined && <s>{p.label}</s>}
        <span>{reduced !== undefined ? money(reduced, cur, lang) : p.label}</span>
      </p>
      <p className="pr-per">
        {firstMonth ? t.first : p.per}
        {vatIncluded(cur) ? t.vat : ""}
      </p>
      {plan === "lifetime" && <p className="pr-pays">{t.pays(Math.ceil((reduced ?? p.cents) / MONTHLY[cur]))}</p>}
    </>
  );
}

/** The one-time price as it is charged today, plain ("49 €"). */
export function LifetimeNow() {
  const lang = useLang();
  const cur = useCurrency();
  return <>{money(useLifetimeNow(), cur, lang)}</>;
}

/** What `years` of the subscriptions (`yearly` cents a year) cost more than Koja Office today, rounded to whole units. */
export function Saved({ yearly, years }: { yearly: number; years: number }) {
  const lang = useLang();
  const cur = useCurrency();
  const saved = years * yearly - useLifetimeNow();
  return <>{money(Math.round(saved / 100) * 100, cur, lang)}</>;
}

/** The label of a plan's buy button on the pricing page: "Für 49 € kaufen", "Für 19,99 € im Monat abonnieren". */
export function PlanCta({ plan }: { plan: Plan }) {
  const lang = useLang();
  const cur = useCurrency();
  const prices = usePrices();
  const reduced = useDiscount()?.prices[plan];
  const price = reduced !== undefined ? money(reduced, cur, lang) : planText(plan, lang, cur, prices).label;
  if (plan === "lifetime") return <>{lang === "de" ? `Für ${price} kaufen` : `Buy for ${price}`}</>;
  if (reduced !== undefined) return <>{lang === "de" ? `Für ${price} abonnieren` : `Subscribe for ${price}`}</>;
  return <>{lang === "de" ? `Für ${price} im Monat abonnieren` : `Subscribe for ${price} a month`}</>;
}
