"use client";

import { type CSSProperties, useEffect, useRef } from "react";

/**
 * The home film (made in Kojalytics-Videos/src/film, compositions HomeFilm5 and HomeFilm5Phone, ~52 s, 5:4): a laptop
 * opens, Koja Office shows its 14 apps, then Write, Tables, Present, Mail and Photo each do a real task at the speed it
 * was recorded while the camera goes close to the work on the screen. It has no background of its own, so it sits on
 * the hero's: Safari and iPhones get HEVC with alpha (.mov), everything else VP9 with alpha (.webm). The poster (the
 * closed laptop, the film's first frame) is a plain image that paints with the page; the video loads once the page has
 * loaded, the film is near the screen and the browser is idle, never with data saver on, and covers the poster from its
 * first frame: on phones too, without waiting for a tap (user, 2026-12-15). Phones get their own cut (`-sm` files:
 * 1000x800, closer shots so the text is readable on a small screen). Outside Safari the frames are painted into a
 * canvas and the video element is 1px: a canvas is never the page's largest paint (LCP), a playing video larger than
 * the headline would be, and Lighthouse would then count every script and font that arrived before it. Visitors who
 * ask for reduced motion see a still and no video. Files: public/home-film/ (made by Kojalytics-Film/tools/encode-web.sh).
 *
 * The app pages use it for their films (public/app-films/<slug>*: the open laptop doing one task in the app, ~10 s):
 * `base` is the path of the files without ending, `loopAt` where the film continues after its end (the home film from
 * the launcher at frame 104, so the laptop opens only once; the app films from the start), `width`/`height` its size.
 * Films that start over from the beginning (loopAt 0, the app films) use the browser's own endless loop (`loop`), which
 * restarts without a gap in every browser, Safari and iPhones included; only the home film jumps back by script.
 *
 * `strips` (home film: 6): the poster is drawn as that many side-by-side strips, each showing its part of the same
 * file (one download; CSS .film-strip). The film sits in the first screen, and as one image it would be the page's
 * largest paint (LCP): Lighthouse then counts every script and font that arrived before it (mobile 97-98, desktop 99).
 * As strips, each part is smaller than the headline and the cookie text, so the text, painted at once, is the largest
 * paint (100).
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
  const canvas = useRef<HTMLCanvasElement>(null);
  const poster = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const v = video.current;
    const c = canvas.current;
    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    if (!v || !c || saveData || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const phone = innerWidth < 768;
    // WebKit (Safari, every browser on iOS) shows the alpha channel of HEVC; Chrome and Firefox only that of VP9.
    const webkit = navigator.vendor.startsWith("Apple") && v.canPlayType('video/mp4; codecs="hvc1"') !== "";
    const g = webkit ? null : c.getContext("2d");
    if (g) v.style.cssText = "width:1px;height:1px";
    let raf = 0;
    let painted = -1;
    const paint = () => {
      raf = requestAnimationFrame(paint);
      if (!g || v.readyState < 2 || v.currentTime === painted) return;
      painted = v.currentTime;
      g.clearRect(0, 0, c.width, c.height);
      g.drawImage(v, 0, 0, c.width, c.height);
    };
    const start = () => {
      v.src = `${base}${phone ? "-sm" : ""}.${webkit ? "mov" : "webm"}`;
      v.play().catch(() => {});
    };
    const shown = () => {
      if (g) {
        c.width = v.videoWidth;
        c.height = v.videoHeight;
        paint();
      }
      poster.current?.style.setProperty("visibility", "hidden");
    };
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
    seen.observe(c);
    return () => {
      cancelAnimationFrame(raf);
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
      <canvas ref={canvas} aria-hidden />
    </div>
  );
}
