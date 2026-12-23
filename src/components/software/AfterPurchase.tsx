import Link from "next/link";
import { ArrowRight, Building2, Headset, Receipt, RefreshCw, Undo2 } from "lucide-react";
import { SUPPORT_EMAIL, SUPPORT_PHONE, SUPPORT_PHONE_HREF } from "@/lib/checkout-help";
import { LICENSE_DEVICES } from "@/lib/license-sales";
import { href, type Lang } from "@/lib/i18n";
import "./after-purchase.css";

/*
 * "Was nach dem Kauf passiert": the real way from paying to working apps, as five short steps next to the film, plus
 * the facts that make buying safe. On the home page, near the prices. The facts come from
 * the thank-you page (src/views/ThanksView.tsx), the license email (src/lib/license-email.ts) and the AGB. The small
 * pictures are drawn in HTML, decoration only: nothing in them looks like a control you could tap.
 * It can show the short film above the steps, in the page's language (public/office/after-purchase-de.mp4, -en-2.mp4).
 */

const FILM: Record<Lang, string> = { de: "after-purchase-de", en: "after-purchase-en-2" };

const de = {
  steps: [
    {
      title: "Sicher bezahlen über Stripe",
      text: "Mit Karte, PayPal oder Klarna auf der Bezahlseite von Stripe. Deine Zahlungsdaten gibst du nur dort ein.",
    },
    {
      title: "Dein Lizenzschlüssel ist da",
      text: "Direkt nach dem Bezahlen zeigt dir die Danke-Seite deinen Schlüssel. Zusätzlich kommt er per E‑Mail, mit Anleitung und deiner Bestellung.",
    },
    {
      title: "Kojalytics Launcher laden",
      text: "Für Mac (Apple-Chip und Intel) und Windows 10 und 11. Über den Launcher installierst und aktualisierst du alle Koja-Apps.",
    },
    {
      title: "Schlüssel einfügen",
      text: "Im Launcher oben rechts auf das Zahnrad klicken (Einstellungen › Lizenz), den Schlüssel einfügen und auf „Aktivieren“ klicken.",
    },
    {
      title: "Apps installieren, loslegen",
      text: `Wähle die Apps, die du brauchst. Sie laufen offline auf deinem Computer, auf bis zu ${LICENSE_DEVICES} Geräten, Mac und Windows-PC gemischt.`,
    },
  ],
  trustHud: "Sicher kaufen",
  trust: [
    { title: "14 Tage Widerrufsrecht", text: "Ohne Begründung, online erklärt. Du bekommst dein Geld zurück.", link: "Vertrag widerrufen", path: "/widerrufen" },
    { title: "Echtes Unternehmen aus Hamburg", text: "Kojalytics, Am Diggen 40i, 21077 Hamburg.", link: "Impressum", path: "/impressum" },
    { title: "Persönlicher Support", text: "Per E-Mail und Telefon, wir antworten selbst." },
    { title: "Keine versteckten Kosten", text: "Der angezeigte Preis ist der Endpreis. Der Einmalkauf ist kein Abo, es verlängert sich nichts." },
    { title: "Kostenlose Updates", text: "Updates und neue Funktionen kommen automatisch über den Launcher, ohne Aufpreis." },
  ],
  film: "Film ansehen: Was nach dem Kauf passiert",
};

const en: typeof de = {
  steps: [
    {
      title: "Pay securely via Stripe",
      text: "With card, PayPal or Klarna on Stripe's payment page. You only enter your payment details there.",
    },
    {
      title: "Your license key is here",
      text: "Right after you pay, the thank-you page shows your key. It also arrives by email, with the setup steps and your order.",
    },
    {
      title: "Download the Kojalytics Launcher",
      text: "For Mac (Apple silicon and Intel) and Windows 10 and 11. The launcher installs and updates all Koja apps.",
    },
    {
      title: "Paste in your key",
      text: "In the launcher, click the gear at the top right (Settings › License), paste your key and click “Activate”.",
    },
    {
      title: "Install the apps, get started",
      text: `Choose the apps you need. They run offline on your computer, on up to ${LICENSE_DEVICES} devices, Mac and Windows PCs mixed.`,
    },
  ],
  trustHud: "Buy with confidence",
  trust: [
    { title: "14-day right of withdrawal", text: "No reason needed, declared online. You get your money back.", link: "Withdraw from a contract", path: "/widerrufen" },
    { title: "A real company in Hamburg", text: "Kojalytics, Am Diggen 40i, 21077 Hamburg, Germany.", link: "Imprint", path: "/impressum" },
    { title: "Personal support", text: "By email and phone. We answer ourselves." },
    { title: "No hidden costs", text: "The price you see is the final price. The one-time purchase is no subscription, nothing renews." },
    { title: "Free updates", text: "Updates and new features arrive automatically through the launcher, at no extra cost." },
  ],
  film: "Watch: what happens after you buy",
};

const TRUST_ICONS = [Undo2, Building2, Headset, Receipt, RefreshCw];
const two = (n: number) => String(n).padStart(2, "0");

/**
 * `filmLast`: the steps first, the film below them (/nach-dem-kauf, where the section opens the page: a video poster as
 * the first big picture is scored as a slow page by Lighthouse).
 */
export default function AfterPurchase({ lang, film = false, filmLast = false }: { lang: Lang; film?: boolean; filmLast?: boolean }) {
  const t = lang === "de" ? de : en;
  const filmEl = film && (
    <figure className="ap-film" data-reveal>
      <video
        controls
        playsInline
        preload="none"
        poster={`/office/${FILM[lang]}-poster.webp`}
        width={1920}
        height={1080}
        aria-label={t.film}
      >
        <source src={`/office/${FILM[lang]}.mp4`} type="video/mp4" />
      </video>
      <figcaption>{t.film}</figcaption>
    </figure>
  );
  return (
    <div className="ap">
      <div className="ap-main">
        {!filmLast && filmEl}

        <ol className="ap-steps">
          {t.steps.map((s, i) => (
            <li key={s.title} className="ap-step" data-reveal style={{ ["--i" as string]: i }}>
              <span className="ap-n">{two(i + 1)}</span>
              <div>
                <h3 className="ap-title">{s.title}</h3>
                <p className="ap-text">{s.text}</p>
              </div>
            </li>
          ))}
        </ol>

        {filmLast && filmEl}
      </div>

      <div className="ap-trust" data-reveal>
        <p className="ap-trust-hud">{t.trustHud}</p>
        <ul>
          {t.trust.map((item, i) => {
            const Icon = TRUST_ICONS[i];
            return (
              <li key={item.title}>
                <Icon size={22} strokeWidth={2.2} aria-hidden />
                <div>
                  <b>{item.title}</b>
                  <p>{item.text}</p>
                  {i === 2 && (
                    <p className="ap-contact">
                      <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>
                      <a href={SUPPORT_PHONE_HREF} className="whitespace-nowrap">
                        {SUPPORT_PHONE}
                      </a>
                    </p>
                  )}
                  {item.link && item.path && (
                    <Link href={href(lang, item.path)} prefetch={false} className="ap-link">
                      {item.link}
                      <ArrowRight size={15} aria-hidden />
                    </Link>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
