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

/**
 * true: "Ablehnen" on the first layer rejects at once, as German courts (LG München I, 2022) and the DSK require.
 * false: it opens a second layer ("Alle zulassen" / "Anpassen" / "Nur notwendige Cookies").
 */
const REJECT_ON_FIRST_LAYER = false;

const T = {
  de: {
    title: "Hilf uns, Koja Office besser zu machen",
    text: (
      <>
        Mit deiner Zustimmung zu Cookies sehen wir, was Besuchern auf der Seite wirklich hilft, und verbessern Koja Office gezielt. Und du
        siehst Werbung, die zu dir passt, statt beliebiger Anzeigen. Dafür nutzen wir Google Ads, <span className="whitespace-nowrap">Meta-Pixel</span>,{" "}
        <span className="whitespace-nowrap">TikTok-Pixel</span> und Microsoft Clarity; dabei können Daten in die USA gehen. Deine Auswahl kannst du
        jederzeit im Footer unter „Cookie-Einstellungen“ ändern.{" "}
      </>
    ),
    privacy: "Datenschutz",
    allow: "Alle akzeptieren",
    deny: "Ablehnen",
    rejectTitle: "Möchtest du uns trotzdem unterstützen?",
    rejectText:
      "Die Seite funktioniert auch ohne optionale Cookies. Mit deiner Zustimmung sehen wir aber, was Besuchern wirklich hilft, und können Koja Office gezielt verbessern. Du kannst sie jederzeit widerrufen.",
    allowAll: "Alle zulassen",
    customize: "Anpassen",
    necessaryOnly: "Nur notwendige Cookies",
    customTitle: "Cookie-Einstellungen",
    customText: "Wähle, was wir nutzen dürfen. Am meisten hilfst du uns, wenn du alles zulässt.",
    save: "Auswahl speichern",
    always: "Immer aktiv",
    groups: {
      necessary: ["Notwendig", "Sprache, Warenkorb und deine Cookie-Auswahl. Ohne sie funktioniert die Seite nicht."],
      stats: ["Statistik", "Microsoft Clarity zeigt uns, wo Besucher hängen bleiben, damit wir die Seite verbessern können."],
      ads: ["Marketing", "Google Ads, Meta-Pixel und TikTok-Pixel: Wir sehen, welche Anzeigen funktionieren, und du siehst Werbung, die zu dir passt."],
    },
  },
  en: {
    title: "Help us make Koja Office better",
    text: (
      <>
        With your consent to cookies we see what really helps visitors on this site and improve Koja Office where it matters. And you see
        ads that fit you instead of random ones. For this we use Google Ads, <span className="whitespace-nowrap">Meta Pixel</span>,{" "}
        <span className="whitespace-nowrap">TikTok Pixel</span> and Microsoft Clarity; data may be transferred to the USA. You can change your
        choice at any time under “Cookie settings” in the footer.{" "}
      </>
    ),
    privacy: "Privacy policy",
    allow: "Accept all",
    deny: "Reject",
    rejectTitle: "Would you still like to support us?",
    rejectText:
      "The site works without optional cookies too. With your consent, though, we see what really helps visitors and can improve Koja Office where it matters. You can withdraw it at any time.",
    allowAll: "Allow all",
    customize: "Customize",
    necessaryOnly: "Necessary cookies only",
    customTitle: "Cookie settings",
    customText: "Choose what we may use. Allowing everything helps us most.",
    save: "Save my choice",
    always: "Always on",
    groups: {
      necessary: ["Necessary", "Language, cart and your cookie choice. The site doesn't work without them."],
      stats: ["Statistics", "Microsoft Clarity shows us where visitors get stuck, so we can improve the site."],
      ads: ["Marketing", "Google Ads, Meta Pixel and TikTok Pixel: we see which ads work, and you see ads that fit you."],
    },
  },
};

const STORAGE_KEY = "kj-consent-v1";
const CHANGE_EVENT = "kj:consent";
const OPEN_EVENT = "kj:open-consent";
const CLARITY_ID = "zd6llnwxwk";

/** What is stored: everything, nothing optional, or one of the two optional groups. */
type Stored = "granted" | "denied" | "statistics" | "marketing";
type Groups = { stats: boolean; ads: boolean };

const toGroups = (v: Stored | null): Groups => ({
  stats: v === "granted" || v === "statistics",
  ads: v === "granted" || v === "marketing",
});
const toStored = ({ stats, ads }: Groups): Stored => (stats && ads ? "granted" : stats ? "statistics" : ads ? "marketing" : "denied");

function readChoice(): Stored | null {
  try {
    const v = localStorage.getItem(STORAGE_KEY);
    return v === "granted" || v === "denied" || v === "statistics" || v === "marketing" ? v : null;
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

type Step = "main" | "reject" | "custom";

export default function Consent() {
  const lang = useLang();
  const t = T[lang];
  // "unknown" on the server and during hydration. The banner is then already in the HTML, so first-time
  // visitors see it with the first paint; for visitors who already chose, the inline script in the root
  // layout marks <html> and CSS hides it until hydration removes it.
  const choice = useSyncExternalStore(subscribe, readChoice, () => "unknown" as const);
  const pending = choice === "unknown";
  const [reopened, setReopened] = useState(false);
  const [step, setStep] = useState<Step>("main");
  const [draft, setDraft] = useState<Groups>({ stats: false, ads: false });

  useEffect(() => {
    // From here on React handles the banner's buttons; before, the inline script in site-root.tsx catches taps.
    document.documentElement.setAttribute("data-kj-ready", "");
    // "Ablehnen" tapped before React was there: show its second layer now.
    const early = window as Window & { __kjEarly?: string };
    if (early.__kjEarly === "reject" && !REJECT_ON_FIRST_LAYER) queueMicrotask(() => setStep("reject"));
    delete early.__kjEarly;
  }, []);

  useEffect(() => {
    // From the footer: straight to the settings, showing what is allowed now.
    const onOpen = () => {
      setDraft(toGroups(readChoice()));
      setStep("custom");
      setReopened(true);
    };
    window.addEventListener(OPEN_EVENT, onOpen);
    return () => window.removeEventListener(OPEN_EVENT, onOpen);
  }, []);

  const decide = (next: Groups) => {
    const before = toGroups(readChoice());
    try {
      localStorage.setItem(STORAGE_KEY, toStored(next));
    } catch {}
    setReopened(false);
    setStep("main");
    window.dispatchEvent(new Event(CHANGE_EVENT));
    // Scripts that already ran cannot be unloaded; a reload starts the page without them.
    if ((before.stats && !next.stats) || (before.ads && !next.ads)) window.location.reload();
  };
  const all = () => decide({ stats: true, ads: true });
  const none = () => decide({ stats: false, ads: false });

  const open = pending || choice === null || reopened;
  const dialogRef = useRef<HTMLDivElement>(null);

  // Move keyboard and screen-reader focus to the banner when it appears or changes, and back when it closes.
  useEffect(() => {
    if (!open || pending) return;
    const previous = document.activeElement as HTMLElement | null;
    dialogRef.current?.focus({ preventScroll: true });
    return () => {
      if (previous && previous !== document.body && previous.isConnected) previous.focus({ preventScroll: true });
    };
  }, [open, pending]);
  useEffect(() => {
    if (step !== "main") dialogRef.current?.focus({ preventScroll: true });
  }, [step]);

  const granted = pending || choice === null ? { stats: false, ads: false } : toGroups(choice);
  const primary =
    "min-h-11 rounded-full bg-[#2a66d8] px-4 text-[14.5px] font-semibold leading-tight text-white shadow-[0_6px_16px_-8px_rgba(42,102,216,0.9)] transition-colors hover:bg-[#1f55bd]";
  // A little smaller on phones, so "Nur notwendige Cookies" takes two lines on a 320px screen, not three.
  const plain =
    "min-h-11 rounded-full px-2 text-[13.5px] font-semibold leading-tight text-foreground transition-colors hover:bg-surface sm:px-3 sm:text-[14.5px]";
  const title = step === "main" ? t.title : step === "reject" ? t.rejectTitle : t.customTitle;

  return (
    <>
      {granted.ads && <AdTags stats={granted.stats} />}
      {granted.stats && <Clarity />}
      {/* Centred dialog over a dimmed page, on phones too. Server-rendered and without animation, so it is there
          with the first paint. data-nosnippet: search engines don't quote the cookie text as the page's description. */}
      {open && (
        <div
          data-nosnippet=""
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
            className="flex max-h-[min(40rem,calc(100dvh-2rem))] w-full max-w-[34rem] flex-col overflow-hidden rounded-2xl bg-white shadow-[0_24px_60px_-20px_rgba(14,14,16,0.45)] outline-none"
          >
            <div className="overflow-y-auto px-6 pb-5 pt-6 sm:px-7 sm:pt-7">
              {/* Not a heading: crawlers would take it for a heading of every page. The dialog is named by aria-labelledby. */}
              <div id="kj-consent-title" className="text-[1.3rem] font-bold leading-snug text-foreground sm:text-[1.45rem]">
                {title}
              </div>
              {step === "main" && (
                <p id="kj-consent-text" className="mt-3 text-[14.5px] leading-relaxed text-foreground/80">
                  {t.text}
                  <Link href={href(lang, "/datenschutz")} prefetch={false} className="font-medium text-foreground underline underline-offset-2">
                    {t.privacy}
                  </Link>
                </p>
              )}
              {step === "reject" && (
                <p id="kj-consent-text" className="mt-3 text-[14.5px] leading-relaxed text-foreground/80">
                  {t.rejectText}
                </p>
              )}
              {step === "custom" && (
                <>
                  <p id="kj-consent-text" className="mt-3 text-[14.5px] leading-relaxed text-foreground/80">
                    {t.customText}
                  </p>
                  <ul className="mt-4 divide-y divide-border border-y border-border">
                    <Group name={t.groups.necessary[0]} text={t.groups.necessary[1]} note={t.always} checked disabled />
                    <Group
                      name={t.groups.stats[0]}
                      text={t.groups.stats[1]}
                      checked={draft.stats}
                      onChange={(stats) => setDraft((d) => ({ ...d, stats }))}
                    />
                    <Group
                      name={t.groups.ads[0]}
                      text={t.groups.ads[1]}
                      checked={draft.ads}
                      onChange={(ads) => setDraft((d) => ({ ...d, ads }))}
                    />
                  </ul>
                </>
              )}
            </div>
            <div className="grid shrink-0 grid-cols-2 gap-3 border-t border-border px-4 py-3.5 sm:px-5">
              {step === "main" && (
                <>
                  <button
                    onClick={() => (REJECT_ON_FIRST_LAYER ? none() : setStep("reject"))}
                    data-kj-early={REJECT_ON_FIRST_LAYER ? undefined : "reject"}
                    className={plain}
                  >
                    {t.deny}
                  </button>
                  <button onClick={all} data-kj-early="accept" className={primary}>
                    {t.allow}
                  </button>
                </>
              )}
              {step === "reject" && (
                <>
                  <button onClick={all} className={`${primary} col-span-2`}>
                    {t.allowAll}
                  </button>
                  <button
                    onClick={() => {
                      setDraft({ stats: false, ads: false });
                      setStep("custom");
                    }}
                    className={plain}
                  >
                    {t.customize}
                  </button>
                  <button onClick={none} className={plain}>
                    {t.necessaryOnly}
                  </button>
                </>
              )}
              {step === "custom" && (
                <>
                  <button onClick={all} className={`${primary} col-span-2`}>
                    {t.allowAll}
                  </button>
                  <button onClick={() => decide(draft)} className={plain}>
                    {t.save}
                  </button>
                  <button onClick={none} className={plain}>
                    {t.necessaryOnly}
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}

/** One cookie group with a checkbox (native, so keyboards and screen readers know it). */
function Group({
  name,
  text,
  note,
  checked,
  disabled = false,
  onChange,
}: {
  name: string;
  text: string;
  note?: string;
  checked: boolean;
  disabled?: boolean;
  onChange?: (on: boolean) => void;
}) {
  return (
    <li>
      <label className={`flex items-start gap-4 py-3.5 ${disabled ? "" : "cursor-pointer"}`}>
        <span className="min-w-0 flex-1">
          <span className="block text-[15px] font-semibold text-foreground">
            {name}
            {note && <span className="ml-2 text-[12.5px] font-medium text-muted">{note}</span>}
          </span>
          <span className="mt-0.5 block text-[13.5px] leading-snug text-muted">{text}</span>
        </span>
        {/* A plain checkbox in the accent colour: next to no CSS, so the banner costs the first paint nothing. */}
        <input
          type="checkbox"
          checked={checked}
          disabled={disabled}
          onChange={(e) => onChange?.(e.target.checked)}
          className="mt-0.5 h-5 w-5 shrink-0 accent-[#2a66d8]"
        />
      </label>
    </li>
  );
}

/** Google Ads, Meta Pixel and TikTok Pixel: only with consent to marketing. */
function AdTags({ stats }: { stats: boolean }) {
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
gtag('consent','default',{ad_storage:'granted',ad_user_data:'granted',ad_personalization:'granted',analytics_storage:'${stats ? "granted" : "denied"}'});
gtag('js',new Date());gtag('config','${GOOGLE_ADS_ID}');`}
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

/** Microsoft Clarity: only with consent to statistics. */
function Clarity() {
  return (
    // Not id="clarity": an element id becomes window.clarity and the tag then never starts.
    <Script id="ms-clarity-init" strategy="lazyOnload">
      {`(function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);})(window,document,"clarity","script","${CLARITY_ID}");`}
    </Script>
  );
}
