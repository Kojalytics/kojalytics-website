import type { Lang } from "@/lib/i18n";

/**
 * The words under a price while a sale from /admin/preise runs, as during Cyber Monday when the offer was a code:
 * Coupon „Cyber Monday“ aktiviert: −21 % (with `percent`), optionally followed by the sale's last day. The name is the
 * one set in the panel; there is nothing to type in, the checkout charges the sale price by itself.
 */
const words = {
  de: { coupon: "Coupon", open: "„", close: "“", on: "aktiviert", until: "Aktionspreis bis" },
  en: { coupon: "Coupon", open: "“", close: "”", on: "applied", until: "Sale price until" },
};

export default function SaleCoupon({
  lang,
  label,
  percent,
  endLong,
}: {
  lang: Lang;
  label: string;
  percent?: string;
  endLong?: string | null;
}) {
  const w = words[lang];
  return (
    <span>
      {w.coupon} {w.open}
      <span className="font-semibold">{label}</span>
      {w.close} {w.on}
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
