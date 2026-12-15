"use client";

import { type CSSProperties, useEffect, useRef } from "react";

/**
 * The home film (made in Kojalytics-Videos/src/film, composition HomeFilm4, ~52 s): a laptop opens and stays in view,
 * Koja Office shows its 14 apps, then Write, Tables, Present, Mail and Photo each do a real task at the speed it was
 * recorded. It has no background of its own, so it sits on the hero's:
 * Safari and iPhones get HEVC with alpha (.mov), everything else VP9 with alpha (.webm). The poster (the closed laptop,
 * the film's first frame) is a plain image that paints with the page (a smaller file on phones); the video loads only
 * once the page has loaded, the film is on screen and the browser is idle, never with data saver on, and covers the
 * poster from its first frame. Phones get the small version, and only after the first scroll or tap: on a slow line the
 * film would otherwise compete with the page for bandwidth and count as its largest paint (LCP). Visitors who ask for reduced motion see the
 * Koja Office launcher as a still and no video. Files: public/home-film/ (made by Kojalytics-Film/tools/encode-web.sh).
 *
 * The app pages use it for their films (public/app-films/<slug>*: the open laptop doing one task in the app, ~10 s):
 * `base` is the path of the files without ending, `loopAt` where the film continues after its end (the home film from
 * the launcher at frame 104, so the laptop opens only once; the app films from the start), `width`/`height` its size.
 * Films that start over from the beginning (loopAt 0, the app films) use the browser's own endless loop (`loop`), which
 * restarts without a gap in every browser, Safari and iPhones included; only the home film jumps back by script.
 *
 * `strips` (home film: 6): on phones the poster is drawn as that many side-by-side strips, each showing its part of
 * the same file (one download; CSS .film-strip). There the film sits in the first screen, and as one image it would be
 * the page's largest paint (LCP): Lighthouse then counts every script and font that arrived before it (mobile 97-98).
 * As strips, each part is smaller than the headline and the cookie text, so the text, painted at once, is the largest
 * paint (100). From 768px the first strip shows the whole poster: there the video starts without a tap, and a poster
 * smaller than the video would make the video's first frame the largest paint.
 */
export default function HeroFilm({
  label,
  className = "",
  base = "/home-film/home-film",
  loopAt = 104 / 30,
  width = 1440,
  height = 900,
  priority = true,
  strips = 1,
}: {
  label: string;
  className?: string;
  base?: string;
  loopAt?: number;
  width?: number;
  height?: number;
  priority?: boolean;
  strips?: number;
}) {
  const video = useRef<HTMLVideoElement>(null);
  const poster = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const v = video.current;
    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    if (!v || saveData || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const size = innerWidth < 768 ? "-sm" : "";
    // WebKit (Safari, every browser on iOS) shows the alpha channel of HEVC; Chrome and Firefox only that of VP9.
    const webkit = navigator.vendor.startsWith("Apple") && v.canPlayType('video/mp4; codecs="hvc1"') !== "";
    const start = () => {
      v.src = `${base}${size}.${webkit ? "mov" : "webm"}`;
      v.play().catch(() => {});
    };
    const shown = () => poster.current?.style.setProperty("visibility", "hidden");
    const loop = () => {
      v.currentTime = loopAt;
      v.play().catch(() => {});
    };
    v.addEventListener("playing", shown, { once: true });
    if (loopAt > 0) v.addEventListener("ended", loop);
    const idle = "requestIdleCallback" in window;
    let id = 0;
    const later = () => {
      id = idle ? window.requestIdleCallback(start, { timeout: 2000 }) : window.setTimeout(start, 800);
    };
    const whenLoaded = () => {
      if (document.readyState === "complete") later();
      else window.addEventListener("load", later, { once: true });
    };
    const seen = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        seen.disconnect();
        whenLoaded();
      },
      { rootMargin: "200px" },
    );
    const firstTouch = ["scroll", "pointerdown", "keydown"] as const;
    const watch = () => {
      firstTouch.forEach((e) => window.removeEventListener(e, watch));
      seen.observe(v);
    };
    if (size) firstTouch.forEach((e) => window.addEventListener(e, watch, { once: true, passive: true }));
    else seen.observe(v);
    return () => {
      firstTouch.forEach((e) => window.removeEventListener(e, watch));
      seen.disconnect();
      window.removeEventListener("load", later);
      v.removeEventListener("playing", shown);
      v.removeEventListener("ended", loop);
      if (idle) window.cancelIdleCallback(id);
      else window.clearTimeout(id);
    };
  }, [base, loopAt]);

  const picture = (
    <picture>
      <source media="(prefers-reduced-motion: reduce)" srcSet={`${base}-still.webp`} />
      <source media="(max-width: 767px)" srcSet={`${base}-poster-sm.webp`} />
      <img src={`${base}-poster.webp`} alt="" width={width} height={height} fetchPriority={priority ? "high" : undefined} />
    </picture>
  );
  return (
    <div className={className} role="img" aria-label={label}>
      <div ref={poster} style={{ position: "absolute", inset: 0 }}>
        {strips > 1
          ? Array.from({ length: strips }, (_, i) => (
              <div key={i} className="film-strip" style={{ "--i": i, "--n": strips } as CSSProperties}>
                <div>{picture}</div>
              </div>
            ))
          : picture}
      </div>
      <video ref={video} width={width} height={height} muted playsInline loop={loopAt === 0} preload="none" aria-hidden />
    </div>
  );
}
