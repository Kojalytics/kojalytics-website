"use client";

import { useEffect, useState } from "react";
import { isSaleOn, saleEndsMs, saleLabel } from "@/lib/price-settings";
import { usePrices } from "@/lib/use-prices";
import { useLang } from "@/lib/use-lang";

const L = {
  de: { ends: (label: string) => `${label} endet in`, units: ["Tage", "Std", "Min", "Sek"], aria: (d: number, h: number, m: number) => `noch ${d} Tage, ${h} Stunden und ${m} Minuten` },
  en: { ends: (label: string) => `${label} ends in`, units: ["days", "hrs", "min", "sec"], aria: (d: number, h: number, m: number) => `${d} days, ${h} hours and ${m} minutes left` },
};

const two = (n: number) => String(n).padStart(2, "0");

/**
 * Counts down to the real end of the running sale: the end date from /admin/preise, or CYBER_WEEK.endsAt
 * (src/lib/price-settings.ts). At that moment the site and the checkout switch to the regular price by themselves, so
 * the clock always tells the truth. A sale without an end date has no clock: this renders nothing then, and nothing
 * once the sale is over. The digits appear after hydration (the page is static, the time is not); the row keeps its
 * height before, so nothing jumps.
 */
export default function SaleCountdown({ dark = false, className = "" }: { dark?: boolean; className?: string }) {
  const prices = usePrices();
  const lang = useLang();
  const t = L[lang];
  const end = saleEndsMs(prices);
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    if (!Number.isFinite(end)) return;
    const tick = () => setNow(Date.now());
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, [end]);

  if (!Number.isFinite(end) || prices.sale === null) return null;
  if (now !== null && !isSaleOn(prices, now)) return null;

  const left = now === null ? null : Math.max(0, end - now);
  const parts = left === null ? null : [Math.floor(left / 86_400_000), Math.floor(left / 3_600_000) % 24, Math.floor(left / 60_000) % 60, Math.floor(left / 1000) % 60];
  const box = dark ? "border-white/25 bg-white/[0.07] text-white" : "border-border-strong bg-background text-foreground";
  const unit = dark ? "text-white/65" : "text-muted";

  return (
    <div className={`offer-live ${className}`}>
      <p className={`text-[15px] font-semibold ${dark ? "text-white" : "text-foreground"}`}>{t.ends(saleLabel(prices, lang))}</p>
      <div className="mt-2 flex gap-2" role="timer" aria-label={parts ? t.aria(parts[0], parts[1], parts[2]) : undefined}>
        {t.units.map((u, i) => (
          <span key={u} aria-hidden className={`grid w-[62px] place-items-center border py-2 ${box}`}>
            <span className="font-mono text-[1.35rem] font-semibold leading-none tabular-nums">{parts ? two(parts[i]) : "––"}</span>
            <span className={`mt-1.5 font-mono text-[10px] uppercase tracking-[0.14em] ${unit}`}>{u}</span>
          </span>
        ))}
      </div>
    </div>
  );
}
