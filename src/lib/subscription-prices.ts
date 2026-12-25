import type { Currency } from "@/lib/currency";

// One year of each subscription in cents: Germany and Switzerland incl. VAT, USA before sales tax (manufacturers' sites,
// November 2026; Switzerland December 2026).
// Used by the homepage hero's bill and by "Rechne selbst nach" (src/components/software/RunNumbers.tsx).
export const YEAR_PRICES = {
  EUR: { adobe: 93588, ms: 9900 }, // 12 × 77,99 € (Creative Cloud Pro, annual plan billed monthly); Microsoft 365 Single, paid yearly
  USD: { adobe: 83988, ms: 9999 }, // 12 × $69.99; Microsoft 365 Personal, paid yearly
  CHF: { adobe: 92100, ms: 9995 }, // 12 × CHF 76.75; Microsoft 365 Single, paid yearly (regular prices incl. VAT, no first-months offers)
};

/** The currency of the list prices shown on a page in `cur`. */
export const listCurrency = (cur: Currency): keyof typeof YEAR_PRICES => (cur === "USD" || cur === "CHF" ? cur : "EUR");
