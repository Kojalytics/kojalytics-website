"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { WindowFrame } from "@/components/ui/mac-window";
import type { Lang } from "@/lib/i18n";
import { AppName } from "@/components/ui/app-name";

export type ShowcaseApp = {
  slug: string;
  name: string;
  /** The plain word of the name ("Write"), set after the K mark. */
  word: string;
  kind: string;
  /** The app colour darkened for text (appInk). */
  ink: string;
  /** One sentence on what the app is good for (app.benefit). */
  benefit: string;
  src: string;
  poster: string;
  href: string;
};

const L = {
  de: {
    tabs: "App wählen",
    more: (n: string) => `Mehr zu ${n}`,
    note: "Animation aus Bildschirmfotos der aktuellen Version, ohne Ton. Läuft automatisch weiter zur nächsten App.",
    video: (n: string, k: string) => `${n} in Aktion: ${k}`,
  },
  en: {
    tabs: "Pick an app",
    more: (n: string) => `More about ${n}`,
    note: "Animation of screenshots of the current version, without sound. Moves on to the next app by itself.",
    video: (n: string, k: string) => `${n} in action: ${k}`,
  },
};

/**
 * The showreel on the homepage: the silent demo loops of the app pages (scripts/app-demos), one after the other. A tap
 * on an app's tab shows its loop; when a loop ends the next app follows, and the thin line under the tab shows how far
 * the running loop is. Nothing loads until the section is close to the screen (no poster, no video bytes), only the
 * selected app's file is ever fetched, and it plays only while it is on screen. With reduced motion or data saver
 * nothing starts by itself: people get the poster and the player controls.
 */
export default function AppShowcase({ apps, lang }: { apps: ShowcaseApp[]; lang: Lang }) {
  const t = L[lang];
  const [active, setActive] = useState(0);
  const [near, setNear] = useState(false);
  const video = useRef<HTMLVideoElement>(null);
  const bar = useRef<HTMLSpanElement>(null);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const visible = useRef(false);
  const calm = useRef(false);
  const app = apps[active];

  useEffect(() => {
    const v = video.current;
    if (!v) return;
    const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    calm.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches || !!conn?.saveData;
    v.controls = calm.current;
    const nearIo = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setNear(true);
          nearIo.disconnect();
        }
      },
      { rootMargin: "500px 0px" },
    );
    nearIo.observe(v);
    const playIo = new IntersectionObserver(
      ([e]) => {
        visible.current = e.isIntersecting;
        if (calm.current) return;
        if (e.isIntersecting) v.play().catch(() => {});
        else v.pause();
      },
      { threshold: 0.35 },
    );
    playIo.observe(v);
    let raf = 0;
    const tick = () => {
      if (bar.current && v.duration) bar.current.style.transform = `scaleX(${Math.min(1, v.currentTime / v.duration)})`;
      if (!v.paused) raf = requestAnimationFrame(tick);
    };
    const onPlay = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(tick);
    };
    v.addEventListener("play", onPlay);
    return () => {
      nearIo.disconnect();
      playIo.disconnect();
      cancelAnimationFrame(raf);
      v.removeEventListener("play", onPlay);
    };
  }, []);

  // A new app: load its loop and start it if the player is on screen.
  useEffect(() => {
    const v = video.current;
    if (!v || !near) return;
    if (bar.current) bar.current.style.transform = "scaleX(0)";
    v.load();
    if (visible.current && !calm.current) v.play().catch(() => {});
  }, [active, near]);

  const show = useCallback(
    (i: number, scrollTab: boolean) => {
      setActive(i);
      // Keep the active tab in sight in the sideways row (phones), without moving the page.
      const tab = tabs.current[i];
      const row = tab?.parentElement;
      if (scrollTab && tab && row) row.scrollTo({ left: tab.offsetLeft - row.clientWidth / 2 + tab.clientWidth / 2, behavior: "smooth" });
    },
    [],
  );

  return (
    <div>
      <div
        role="tablist"
        aria-label={t.tabs}
        style={{ "--tabs": apps.length } as React.CSSProperties}
        className="relative flex overflow-x-auto overscroll-x-contain border-y border-border [scrollbar-width:none] lg:grid lg:grid-cols-[repeat(var(--tabs),minmax(0,1fr))] lg:overflow-visible"
      >
        {apps.map((a, i) => (
          <button
            key={a.slug}
            ref={(el) => {
              tabs.current[i] = el;
            }}
            type="button"
            role="tab"
            id={`show-tab-${a.slug}`}
            aria-selected={i === active}
            aria-controls="show-panel"
            onClick={() => show(i, false)}
            className={`relative flex min-h-[76px] shrink-0 flex-col items-center justify-center gap-1.5 border-r border-border px-3.5 py-3 transition-colors last:border-r-0 lg:px-1 ${
              i === active ? "bg-background" : "bg-surface/60 hover:bg-background"
            }`}
          >
            <Image src={`/apps/${a.slug}/icon.webp`} alt="" width={32} height={32} className={`rounded-[22%] transition-opacity ${i === active ? "" : "opacity-60"}`} />
            <span className={`whitespace-nowrap font-mono text-[10px] font-semibold uppercase tracking-[0.1em] ${i === active ? "text-foreground" : "text-muted"}`}>{a.word}</span>
            {i === active && <span ref={bar} aria-hidden className="absolute inset-x-0 bottom-0 h-0.5 origin-left scale-x-0" style={{ background: a.ink }} />}
          </button>
        ))}
      </div>

      <div id="show-panel" role="tabpanel" aria-labelledby={`show-tab-${app.slug}`} className="grid gap-8 px-5 py-10 md:px-10 lg:grid-cols-[1.5fr_0.5fr] lg:items-center lg:gap-12 lg:py-14">
        <figure className="m-0 min-w-0">
          <WindowFrame label={app.name}>
            <video
              ref={video}
              className="block aspect-[16/10] h-auto w-full bg-white"
              width={1280}
              height={800}
              poster={near ? app.poster : undefined}
              muted
              playsInline
              preload="none"
              aria-label={t.video(app.name, app.kind)}
              onEnded={() => show((active + 1) % apps.length, true)}
              src={near ? app.src : undefined}
            />
          </WindowFrame>
          <figcaption className="mt-3 text-sm leading-relaxed text-muted">{t.note}</figcaption>
        </figure>
        <div className="min-w-0" aria-live="polite">
          <p className="hud" style={{ color: app.ink }}>
            {String(active + 1).padStart(2, "0")} / {apps.length}
          </p>
          <h3 className="display mt-3 text-[clamp(1.8rem,3.4vw,2.6rem)] leading-none">
            <AppName word={app.word} />
          </h3>
          <p className="mt-3 text-lg leading-snug text-foreground">{app.kind}</p>
          <p className="mt-2 max-w-md text-[15px] leading-relaxed text-muted">{app.benefit}</p>
          <Link href={app.href} prefetch={false} className="link-hud mt-6 inline-flex items-center gap-1.5">
            {t.more(app.name)} <ArrowUpRight size={14} aria-hidden />
          </Link>
        </div>
      </div>
    </div>
  );
}
