"use client";

import { useEffect, useRef } from "react";

/**
 * The home film (made in Kojalytics-Videos/src/film): a laptop opens, Koja Office shows its 14 apps, the app switcher
 * steps through Write, Tables, Present, Mail and Photo. It has no background of its own, so it sits on the hero's:
 * Safari and iPhones get HEVC with alpha (.mov), everything else VP9 with alpha (.webm). The poster (the closed laptop,
 * the film's first frame) is a plain image that paints with the page; the video loads once the browser is idle, the
 * small version on phones, and covers the poster from its first frame. Visitors who ask for reduced motion see the
 * Koja Office launcher as a still and no video. Files: public/home-film/ (made by Kojalytics-Film/tools/encode-web.sh).
 *
 * The app pages use it for their films (public/app-films/<slug>*: the open laptop doing one task in the app, ~10 s):
 * `base` is the path of the files without ending, `loopAt` where the film continues after its end (the home film from
 * the launcher at frame 104, so the laptop opens only once; the app films from the start), `width`/`height` its size.
 */
export default function HeroFilm({
  label,
  className = "",
  base = "/home-film/home-film",
  loopAt = 104 / 30,
  width = 1440,
  height = 900,
  priority = true,
}: {
  label: string;
  className?: string;
  base?: string;
  loopAt?: number;
  width?: number;
  height?: number;
  priority?: boolean;
}) {
  const video = useRef<HTMLVideoElement>(null);
  const poster = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const v = video.current;
    if (!v || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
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
    v.addEventListener("ended", loop);
    const idle = "requestIdleCallback" in window;
    const id = idle ? window.requestIdleCallback(start, { timeout: 2000 }) : window.setTimeout(start, 800);
    return () => {
      v.removeEventListener("playing", shown);
      v.removeEventListener("ended", loop);
      if (idle) window.cancelIdleCallback(id);
      else window.clearTimeout(id);
    };
  }, [base, loopAt]);

  return (
    <div className={className} role="img" aria-label={label}>
      <picture>
        <source media="(prefers-reduced-motion: reduce)" srcSet={`${base}-still.webp`} />
        <img ref={poster} src={`${base}-poster.webp`} alt="" width={width} height={height} fetchPriority={priority ? "high" : undefined} />
      </picture>
      <video ref={video} width={width} height={height} muted playsInline preload="none" aria-hidden />
    </div>
  );
}
