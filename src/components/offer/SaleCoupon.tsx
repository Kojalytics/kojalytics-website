import type { Lang } from "@/lib/i18n";

/**
 * The words under a price while a sale from /admin/preise runs, as during Cyber Monday when the offer was a code:
 * Coupon „Cyber Monday“ aktiviert: −21 % (with `percent`), optionally followed by the sale's last day. The name is the
 * one set in the panel; there is nothing to type in, the checkout charges the sale price by itself. A sale with its own
 * Stripe code (`code`, Cyber Week: CYBERWEEK49) names the code instead: Rabattcode CYBERWEEK49 ist aktiv: −38 %.
 */
const words = {
  de: { coupon: "Coupon", open: "„", close: "“", on: "aktiviert", until: "Aktionspreis bis", code: "Rabattcode", active: "ist aktiv" },
  en: { coupon: "Coupon", open: "“", close: "”", on: "applied", until: "Sale price until", code: "Discount code", active: "is active" },
};

export default function SaleCoupon({
  lang,
  label,
  percent,
  endLong,
  code,
}: {
  lang: Lang;
  label: string;
  percent?: string;
  endLong?: string | null;
  code?: string | null;
}) {
  const w = words[lang];
  return (
    <span>
      {code ? (
        <>
          {w.code} <span className="font-mono font-semibold tracking-[0.06em]">{code}</span> {w.active}
        </>
      ) : (
        <>
          {w.coupon} {w.open}
          <span className="font-semibold">{label}</span>
          {w.close} {w.on}
        </>
      )}
      {percent && (
        <>
          : <span className="whitespace-nowrap font-semibold">{percent}</span>
        </>
      )}
      {endLong && (
        <span className="block text-muted">
          {w.until} {endLong}
        </span>
      )}
    </span>
  );
}
