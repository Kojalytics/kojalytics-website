"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { ArrowRight, Download, Monitor } from "lucide-react";
import { BASE } from "@/lib/app-base";
import { hasWebApp } from "@/lib/web-apps";
import { href } from "@/lib/i18n";
import { useLang } from "@/lib/use-lang";
import { AppName } from "@/components/ui/app-name";

const de = {
  open: "Koja-Apps öffnen",
  close: "Koja-Apps schließen",
  title: "Koja-Apps im Browser",
  phone: "Am besten am Computer öffnen: Dort hast du Platz und Tastatur.",
  desktop: "Sofort loslegen, ohne Installation. Kostenlos.",
  desktopOnly: "Desktop-App",
  all: "Alle Apps im Überblick",
};
const en: typeof de = {
  open: "Open the Koja apps",
  close: "Close the Koja apps",
  title: "Koja apps in your browser",
  phone: "Best opened on a computer: more room and a keyboard.",
  desktop: "Start right away, no installation. Free.",
  desktopOnly: "Desktop app",
  all: "All apps at a glance",
};

/** Four dots in a square: the app switcher, as Adobe and Google show it. */
function Dots() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden>
      <circle cx="4.5" cy="4.5" r="2.4" fill="currentColor" />
      <circle cx="13.5" cy="4.5" r="2.4" fill="currentColor" />
      <circle cx="4.5" cy="13.5" r="2.4" fill="currentColor" />
      <circle cx="13.5" cy="13.5" r="2.4" fill="currentColor" />
    </svg>
  );
}

/**
 * The app launcher in the header: four dots open a panel with the 14 app icons. A tap opens the app's browser version
 * (/web/<slug>); Koja Video, Koja Motion and Koja RAW have none and open their page. The icons
 * load only when the panel opens.
 */
export default function AppLauncher() {
  const lang = useLang();
  const t = lang === "de" ? de : en;
  const pathname = usePathname();
  const [openFor, setOpenFor] = useState<string | null>(null);
  const open = openFor === pathname;
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpenFor(null);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpenFor(null);
        button.current?.focus();
      }
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={root} className="relative flex">
      <button
        ref={button}
        type="button"
        onClick={() => setOpenFor(open ? null : pathname)}
        aria-label={open ? t.close : t.open}
        aria-expanded={open}
        aria-controls="koja-app-launcher"
        className={`grid w-12 place-items-center border-l border-border transition-colors max-lg:text-white lg:my-auto lg:mr-4 lg:h-9 lg:w-9 lg:rounded-full lg:border-0 ${open ? "bg-surface text-foreground max-lg:bg-white/10 lg:bg-[#eef3fd] lg:text-[#2a66d8]" : "text-muted hover:text-foreground lg:hover:bg-[#f2f2f0]"}`}
      >
        <Dots />
      </button>
      {open && (
        <div id="koja-app-launcher" className="launcher" role="dialog" aria-label={t.title}>
          <div className="launcher-head">
            <p className="launcher-title">{t.title}</p>
            <p className="launcher-note">
              <Monitor size={14} strokeWidth={2.2} aria-hidden />
              <span className="lg:hidden">{t.phone}</span>
              <span className="max-lg:hidden">{t.desktop}</span>
            </p>
          </div>
          <ul className="launcher-grid">
            {BASE.map((app) => {
              const web = hasWebApp(app.slug);
              return (
                <li key={app.slug}>
                  <a href={href(lang, web ? `/web/${app.slug}` : `/software/${app.slug}`)} title={web ? app.name : `${app.name} · ${t.desktopOnly}`} onClick={() => setOpenFor(null)}>
                    <span className="launcher-icon">
                      {/* eslint-disable-next-line @next/next/no-img-element -- the optimiser's 96px file, loaded only when the panel opens */}
                      <img src={`/_next/image?url=${encodeURIComponent(`/apps/${app.slug}/icon.webp`)}&w=96&q=75`} alt="" width={44} height={44} decoding="async" />
                      {!web && (
                        <i aria-hidden>
                          <Download size={10} strokeWidth={2.8} />
                        </i>
                      )}
                    </span>
                    <AppName word={app.word} />
                  </a>
                </li>
              );
            })}
          </ul>
          <a href={href(lang, "/web")} className="launcher-all" onClick={() => setOpenFor(null)}>
            {t.all}
            <ArrowRight size={15} aria-hidden />
          </a>
        </div>
      )}
    </div>
  );
}
