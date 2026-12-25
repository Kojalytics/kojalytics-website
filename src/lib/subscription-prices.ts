import type { Currency } from "@/lib/currency";

// One year of each subscription in cents: Germany incl. VAT, USA and Canada before sales tax (manufacturers' sites,
// November 2026; Canada December 2026).
// Used by the homepage hero's bill and by "Rechne selbst nach" (src/components/software/RunNumbers.tsx).
export const YEAR_PRICES = {
  EUR: { adobe: 93588, ms: 9900 }, // 12 × 77,99 € (Creative Cloud Pro, annual plan billed monthly); Microsoft 365 Single, paid yearly
  USD: { adobe: 83988, ms: 9999 }, // 12 × $69.99; Microsoft 365 Personal, paid yearly
  CAD: { adobe: 110388, ms: 11500 }, // 12 × CA$91.99; Microsoft 365 Personal, paid yearly (regular prices, no first-year offers)
};

/** The currency of the list prices shown on a page in `cur`. */
export const listCurrency = (cur: Currency): keyof typeof YEAR_PRICES => (cur === "USD" || cur === "CAD" ? cur : "EUR");
