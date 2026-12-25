import { ArrowUpRight, Download } from "lucide-react";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import AppIcon from "@/components/ui/app-icon";
import SectionBar from "@/components/instrument/SectionBar";
import { appsFor } from "@/lib/apps";
import { hasWebApp, WEB_APPS_ORIGIN } from "@/lib/web-apps";
import { href, type Lang } from "@/lib/i18n";
import { pageCurrency } from "@/lib/page-market";
import { getPrices } from "@/lib/price-store";
import { CurrencyProvider } from "@/lib/use-currency";
import { AppName } from "@/components/ui/app-name";

const de = {
  label: "Im Browser",
  meta: "20 Minuten kostenlos · ohne Konto · ohne Installation",
  title: (
    <>
      Koja-Apps im Browser <span className="text-highlight">testen</span>.
    </>
  ),
  intro: "Öffne eine App und leg los: kostenlos, ohne Konto, ohne Installation. Deine Dateien bleiben auf deinem Gerät.",
  open: "Im Browser öffnen",
  desktop: "Nur als Desktop-App",
};

const en: typeof de = {
  label: "In your browser",
  meta: "20 minutes free · no account · no installation",
  title: (
    <>
      Try the Koja apps in your <span className="text-highlight">browser</span>.
    </>
  ),
  intro: "Open an app and get started: free, no account, no installation. Your files stay on your device.",
  open: "Open in browser",
  desktop: "Desktop app only",
};

const T = { de, en };

const pad = "px-5 md:px-10";

/**
 * The browser versions of the Koja apps (/web and /en/web). All 14 apps are listed: the ones with a browser version open
 * it, Koja Video, Koja Motion and Koja RAW (desktop only, see src/lib/web-apps.ts) lead to their page.
 */
export default async function WebView({ lang }: { lang: Lang }) {
  const t = T[lang];
  const cur = pageCurrency(lang);
  const prices = await getPrices();
  const apps = appsFor(lang, cur, prices);
  return (
    <CurrencyProvider currency={cur}>
      {/* The apps' files come from here: connected ahead, an app starts loading right on the tap. */}
      <link rel="preconnect" href={WEB_APPS_ORIGIN} crossOrigin="anonymous" />
      <Navigation />
      <main className="pt-12">
        <section className="rail">
          <SectionBar index="01" label={t.label} meta={t.meta} />
          <div className={`py-14 md:py-20 ${pad}`}>
            <h1 className="display max-w-3xl text-[clamp(2rem,4.6vw,4rem)]">{t.title}</h1>
            <p className="mt-6 max-w-2xl text-lg leading-relaxed text-muted">{t.intro}</p>

            <ul className="mt-12 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-7">
              {apps.map((app) => {
                const web = hasWebApp(app.slug);
                return (
                  <li key={app.slug}>
                    <a
                      href={href(lang, web ? `/web/${app.slug}` : `/software/${app.slug}`)}
                      className="group flex h-full flex-col gap-4 rounded-2xl border border-border bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.04)] transition hover:-translate-y-0.5 hover:border-border-strong hover:shadow-[0_12px_28px_-14px_rgba(20,20,40,0.28)] lg:p-4"
                    >
                      <AppIcon slug={app.slug} name={app.name} size={56} lang={lang} />
                      <span>
                        <span className="display block text-xl">
                          <AppName word={app.word} />
                        </span>
                        <span className="mt-1 block hyphens-auto text-sm text-muted [overflow-wrap:anywhere]">{app.kind}</span>
                      </span>
                      <span className={`hud mt-auto flex items-center gap-1 ${web ? "text-foreground" : ""}`}>
                        {web ? t.open : t.desktop}
                        {web ? (
                          <ArrowUpRight size={14} aria-hidden className="shrink-0 transition-transform group-hover:translate-x-0.5" />
                        ) : (
                          <Download size={13} aria-hidden className="shrink-0" />
                        )}
                      </span>
                    </a>
                  </li>
                );
              })}
            </ul>
          </div>
        </section>
      </main>
      <Footer lang={lang} />
    </CurrencyProvider>
  );
}
