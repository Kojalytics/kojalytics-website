"use client";

import { useEffect, useRef } from "react";

/**
 * The only script of the show around the box (BoxBurst.tsx). It sets `.is-on` on the surrounding `.bb` the first time
 * it is on screen (the show starts) and `.is-live` while it is on screen (the orbit runs; it pauses out of sight).
 *
 * Touch screens (no hover): the first tap on an orbiting icon holds the orbit (`.is-held`) and shows the app's name
 * (`.is-sel` on that icon) instead of following the link; a second tap on the same icon follows it. A tap anywhere
 * else, or five seconds without one, lets the orbit run on. With a mouse CSS does the holding (hover) and a click
 * simply follows the link.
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

    let timer = 0;
    const release = () => {
      window.clearTimeout(timer);
      el.classList.remove("is-held");
      el.querySelector(".bb-app.is-sel")?.classList.remove("is-sel");
    };
    const onClick = (e: Event) => {
      const app = (e.target as Element).closest(".bb-app");
      if (!app || !el.contains(app)) return release();
      if (!window.matchMedia("(hover: none)").matches || app.classList.contains("is-sel")) return;
      e.preventDefault();
      release();
      app.classList.add("is-sel");
      el.classList.add("is-held");
      timer = window.setTimeout(release, 5000);
    };
    document.addEventListener("click", onClick);
    return () => {
      io.disconnect();
      document.removeEventListener("click", onClick);
      window.clearTimeout(timer);
    };
  }, []);
  return <i ref={mark} hidden />;
}
