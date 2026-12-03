"use client";

import { createContext, useContext, type ReactNode } from "react";
import { DEFAULT_PRICES, type PriceSettings } from "@/lib/price-settings";

/**
 * The prices from /admin/preise on the client. The root layout reads them on the server (src/lib/price-store.ts) and
 * hands them down here, so the first paint and hydration show the same price.
 */
const PricesContext = createContext<PriceSettings>(DEFAULT_PRICES);

// For code outside React (the discount store): the prices of this page, set before anything below renders.
let current: PriceSettings = DEFAULT_PRICES;
export const clientPrices = () => current;
function remember(prices: PriceSettings) {
  if (typeof window !== "undefined") current = prices;
}

export function PricesProvider({ prices, children }: { prices: PriceSettings; children: ReactNode }) {
  remember(prices);
  return <PricesContext.Provider value={prices}>{children}</PricesContext.Provider>;
}

export const usePrices = () => useContext(PricesContext);
