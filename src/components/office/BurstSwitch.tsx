"use client";

import { useEffect, useRef } from "react";

/**
 * The only script of the show around the box (BoxBurst.tsx): sets `.is-on` on the surrounding `.bb` the first time it
 * is on screen (the show starts) and `.is-live` while it is on screen (the orbit runs; it pauses out of sight).
 */
export default function BurstSwitch() {
  const mark = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = mark.current?.closest(".bb");
    if (!el || !("IntersectionObserver" in window)) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) el.classList.add("is-on");
        el.classList.toggle("is-live", e.isIntersecting);
      },
      { threshold: 0.3 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return <i ref={mark} hidden />;
}
