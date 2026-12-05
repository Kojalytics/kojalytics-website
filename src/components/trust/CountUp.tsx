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
    let done = 0;
    const duration = 1100;
    const finish = () => {
      cancelAnimationFrame(raf);
      el.textContent = format(value);
    };
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        // The clock starts with the first frame's own timestamp (a frame's time can lie before performance.now()),
        // and progress is clamped to 0..1, so the figure never dips below zero or shoots past the value.
        let start: number | null = null;
        const step = (now: number) => {
          if (start === null) start = now;
          const p = Math.min(1, Math.max(0, (now - start) / duration));
          // Ease out: fast at first, settling on the value.
          el.textContent = format(value * (1 - Math.pow(1 - p, 3)));
          if (p < 1) raf = requestAnimationFrame(step);
        };
        raf = requestAnimationFrame(step);
        // Whatever happens to the frames (a tab in the background pauses them), the real value stands in the end.
        done = window.setTimeout(finish, duration + 400);
      },
      { threshold: 0.6 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      window.clearTimeout(done);
      finish();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value, decimals, locale]);

  return (
    <span ref={ref} className={`tabular-nums ${className}`}>
      {format(value)}
    </span>
  );
}
