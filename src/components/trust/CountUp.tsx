"use client";

import { useEffect, useRef } from "react";

/**
 * A figure that counts up from zero the first time it scrolls into view. The server renders the final value (search
 * engines, no JavaScript, reduced motion: the number is simply there); the animation only rewrites the text of this one
 * element, without re-rendering React. Tabular digits keep the width steady while it runs.
 */
export default function CountUp({ value, decimals = 0, locale, className = "" }: { value: number; decimals?: number; locale: string; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const format = (n: number) => n.toLocaleString(locale, { minimumFractionDigits: decimals, maximumFractionDigits: decimals });

  useEffect(() => {
    const el = ref.current;
    if (!el || !("IntersectionObserver" in window) || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        const start = performance.now();
        const duration = 1100;
        const step = (now: number) => {
          const p = Math.min(1, (now - start) / duration);
          // Ease out: fast at first, settling on the value.
          el.textContent = format(value * (1 - Math.pow(1 - p, 3)));
          if (p < 1) raf = requestAnimationFrame(step);
        };
        raf = requestAnimationFrame(step);
      },
      { threshold: 0.6 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
      el.textContent = format(value);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value, decimals, locale]);

  return (
    <span ref={ref} className={`tabular-nums ${className}`}>
      {format(value)}
    </span>
  );
}
