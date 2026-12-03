"use client";

import { useMemo } from "react";
import { InitialDiscount, seedDiscount } from "@/lib/discount-store";
import { isOfferRunning, offerDiscount } from "@/lib/offer";
import { usePrices } from "@/lib/use-prices";
import type { Currency } from "@/lib/currency";
import { CurrencyProvider } from "@/lib/use-currency";

/**
 * The Koja pages (home, app pages): while a sale from /admin/preise runs, every price and buy button below shows the
 * sale price from the first paint, the regular one struck through. A code from a link or the price section still
 * replaces it. A page built before the end drops the sale in the browser right after hydration (seedDiscount checks
 * the clock again). `currency`: the visitor's, decided on the server; it also goes to every price below.
 */
export default function OfferDiscount({ currency, children }: { currency: Currency; children: React.ReactNode }) {
  const prices = usePrices();
  const running = isOfferRunning(prices);
  // One object per currency and prices: the discount store compares them.
  const offer = useMemo(() => offerDiscount(currency, prices), [currency, prices]);
  if (running && typeof window !== "undefined") seedDiscount(offer);
  return (
    <CurrencyProvider currency={currency}>
      <InitialDiscount.Provider value={running ? offer : null}>{children}</InitialDiscount.Provider>
    </CurrencyProvider>
  );
}
