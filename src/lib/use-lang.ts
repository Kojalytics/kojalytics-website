"use client";

import { usePathname } from "next/navigation";
import { langOf, type Lang } from "@/lib/i18n";
import { visiblePath } from "@/lib/market";

/** The language of the current page, from its path (English pages live under /en). For client components. */
export function useLang(): Lang {
  return langOf(useSitePath());
}

/**
 * The page's address as the visitor sees it. The server renders the copies for Switzerland under /ch/… (src/lib/market.ts),
 * and the prerendered homepage reports "/index" ("/en/index" in English): both become the usual address, so server and
 * browser render the same.
 */
export function useSitePath(): string {
  return visiblePath(usePathname() ?? "/").replace(/^(\/en)?\/index$/, (_, en: string | undefined) => en || "/");
}
