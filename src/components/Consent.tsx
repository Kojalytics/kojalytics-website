"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import Script from "next/script";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { GOOGLE_ADS_ID } from "@/lib/gtag";
import { META_PIXEL_ID } from "@/lib/meta-pixel";
import { TIKTOK_PIXEL_ID } from "@/lib/tiktok-pixel";
import { href } from "@/lib/i18n";
import { useLang } from "@/lib/use-lang";

const T = {
  de: {
    title: "Cookies von Kojalytics in diesem Browser erlauben?",
    text: (
      <>
        Mit deiner Zustimmung nutzen wir optionale Cookies für Statistik und Werbung (Google Ads,{" "}
        <span className="whitespace-nowrap">Meta-Pixel</span>, <span className="whitespace-nowrap">TikTok-Pixel</span>, Microsoft Clarity). Dabei können Daten in die USA gehen.
        Deine Auswahl kannst du jederzeit im Footer unter „Cookie-Einstellungen“ ändern.{" "}
      </>
    ),
    privacy: "Datenschutz",
    deny: "Optionale Cookies ablehnen",
    allow: "Alle Cookies erlauben",
  },
  en: {
    title: "Allow cookies from Kojalytics in this browser?",
    text: (
      <>
        With your consent we use optional cookies for statistics and advertising (Google Ads,{" "}
        <span className="whitespace-nowrap">Meta Pixel</span>, <span className="whitespace-nowrap">TikTok Pixel</span>, Microsoft Clarity). Data may be transferred to the USA. You can
        change your choice at any time under “Cookie settings” in the footer.{" "}
      </>
    ),
    privacy: "Privacy policy",
    deny: "Reject optional cookies",
    allow: "Allow all cookies",
  },
};

const STORAGE_KEY = "kj-consent-v1";
const CHANGE_EVENT = "kj:consent";
const OPEN_EVENT = "kj:open-consent";
const CLARITY_ID = "zd6llnwxwk";

type Choice = "granted" | "denied";

function readChoice(): Choice | null {
  try {
    const v = localStorage.getItem(STORAGE_KEY);
    return v === "granted" || v === "denied" ? v : null;
  } catch {
    return null;
  }
}

function subscribe(onChange: () => void) {
  window.addEventListener(CHANGE_EVENT, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(CHANGE_EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}

/** Reopens the banner, e.g. from the footer's "Cookie settings". */
export function openConsent() {
  window.dispatchEvent(new Event(OPEN_EVENT));
}

export default function Consent() {
  const lang = useLang();
  const t = T[lang];
  // "unknown" on the server and during hydration. The banner is then already in the HTML, so first-time
  // visitors see it with the first paint; for visitors who already chose, the inline script in the root
  // layout marks <html> and CSS hides it until hydration removes it.
  const choice = useSyncExternalStore(subscribe, readChoice, () => "unknown" as const);
  const pending = choice === "unknown";
  const [reopened, setReopened] = useState(false);

  useEffect(() => {
    const onOpen = () => setReopened(true);
    window.addEventListener(OPEN_EVENT, onOpen);
    return () => window.removeEventListener(OPEN_EVENT, onOpen);
  }, []);

  const decide = (next: Choice) => {
    const before = readChoice();
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {}
    setReopened(false);
    window.dispatchEvent(new Event(CHANGE_EVENT));
    // Scripts that already ran cannot be unloaded; a reload starts the page without them.
    if (before === "granted" && next === "denied") window.location.reload();
  };

  const open = pending || choice === null || reopened;
  const dialogRef = useRef<HTMLDivElement>(null);

  // Move keyboard and screen-reader focus to the banner when it appears, and back when it closes.
  useEffect(() => {
    if (!open || pending) return;
    const previous = document.activeElement as HTMLElement | null;
    dialogRef.current?.focus({ preventScroll: true });
    return () => {
      if (previous && previous !== document.body && previous.isConnected) previous.focus({ preventScroll: true });
    };
  }, [open, pending]);

  return (
    <>
      {choice === "granted" && <TrackingScripts />}
      {/* Centred dialog over a dimmed page, on phones too. Server-rendered and without animation, so it is there
          with the first paint. */}
      {open && (
        <div
          className={`kj-consent fixed inset-0 z-[60] flex items-center justify-center bg-[rgba(14,14,16,0.55)] p-4 ${
            pending ? "kj-consent-pending" : ""
          }`}
        >
          <div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="kj-consent-title"
            aria-describedby="kj-consent-text"
            tabIndex={-1}
            className="flex max-h-[min(36rem,calc(100dvh-2rem))] w-full max-w-[34rem] flex-col overflow-hidden rounded-2xl bg-white shadow-[0_24px_60px_-20px_rgba(14,14,16,0.45)] outline-none"
          >
            <div className="overflow-y-auto px-6 pb-5 pt-6 sm:px-7 sm:pt-7">
              <h2 id="kj-consent-title" className="text-[1.3rem] font-bold leading-snug text-foreground sm:text-[1.45rem]">
                {t.title}
              </h2>
              <p id="kj-consent-text" className="mt-3 text-[14.5px] leading-relaxed text-foreground/80">
                {t.text}
                <Link href={href(lang, "/datenschutz")} className="font-medium text-foreground underline underline-offset-2">
                  {t.privacy}
                </Link>
              </p>
            </div>
            <div className="grid shrink-0 grid-cols-2 gap-3 border-t border-border px-4 py-3.5 sm:px-5">
              <button
                onClick={() => decide("denied")}
                className="min-h-11 rounded-full px-3 text-[14.5px] font-semibold leading-tight text-foreground transition-colors hover:bg-surface"
              >
                {t.deny}
              </button>
              <button
                onClick={() => decide("granted")}
                className="min-h-11 rounded-full bg-foreground px-3 text-[14.5px] font-semibold leading-tight text-white transition-colors hover:bg-[#2a2a2e]"
              >
                {t.allow}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

function TrackingScripts() {
  const pathname = usePathname();
  const first = useRef(true);

  // Client-side navigation: report each new page once the tags are loaded.
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    window.fbq?.("track", "PageView");
    window.ttq?.page();
    window.gtag?.("event", "page_view", { page_path: pathname });
  }, [pathname]);

  return (
    <>
      <Script src={`https://www.googletagmanager.com/gtag/js?id=${GOOGLE_ADS_ID}`} strategy="afterInteractive" />
      <Script id="gtag-init" strategy="afterInteractive">
        {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}window.gtag=gtag;
gtag('consent','default',{ad_storage:'granted',ad_user_data:'granted',ad_personalization:'granted',analytics_storage:'granted'});
gtag('js',new Date());gtag('config','${GOOGLE_ADS_ID}');`}
      </Script>
      {/* Not id="clarity": an element id becomes window.clarity and the tag then never starts. */}
      <Script id="ms-clarity-init" strategy="lazyOnload">
        {`(function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);})(window,document,"clarity","script","${CLARITY_ID}");`}
      </Script>
      {META_PIXEL_ID && (
        <Script id="meta-pixel" strategy="afterInteractive">
          {`!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');
fbq('init','${META_PIXEL_ID}');fbq('track','PageView');`}
        </Script>
      )}
      {TIKTOK_PIXEL_ID && (
        <Script id="tiktok-pixel" strategy="afterInteractive">
          {`!function(w,d,t){w.TiktokAnalyticsObject=t;var ttq=w[t]=w[t]||[];ttq.methods=["page","track","identify","instances","debug","on","off","once","ready","alias","group","enableCookie","disableCookie","holdConsent","revokeConsent","grantConsent"],ttq.setAndDefer=function(t,e){t[e]=function(){t.push([e].concat(Array.prototype.slice.call(arguments,0)))}};for(var i=0;i<ttq.methods.length;i++)ttq.setAndDefer(ttq,ttq.methods[i]);ttq.instance=function(t){for(var e=ttq._i[t]||[],n=0;n<ttq.methods.length;n++)ttq.setAndDefer(e,ttq.methods[n]);return e},ttq.load=function(e,n){var r="https://analytics.tiktok.com/i18n/pixel/events.js";ttq._i=ttq._i||{},ttq._i[e]=[],ttq._i[e]._u=r,ttq._t=ttq._t||{},ttq._t[e]=+new Date,ttq._o=ttq._o||{},ttq._o[e]=n||{};var o=d.createElement("script");o.type="text/javascript",o.async=!0,o.src=r+"?sdkid="+e+"&lib="+t;var a=d.getElementsByTagName("script")[0];a.parentNode.insertBefore(o,a)};
ttq.load('${TIKTOK_PIXEL_ID}');ttq.page();}(window,document,'ttq');`}
        </Script>
      )}
    </>
  );
}
