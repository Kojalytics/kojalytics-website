import Link from "next/link";
import { ArrowDown } from "lucide-react";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import SectionBar from "@/components/instrument/SectionBar";
import type { Metadata } from "next";
import { alternates } from "@/lib/i18n";
import { localizePrices } from "@/lib/currency";
import { legalCurrency } from "@/lib/page-market";
import { DEFAULT_PRICES as PRICE } from "@/lib/price-settings";

export const metadata: Metadata = {
  title: "Datenschutzerklärung",
  description:
    "Datenschutzerklärung von Kojalytics: welche Daten die Website, die Koja-Apps und AI Headshot verarbeiten, welche Dienste wir nutzen und welche Rechte du hast.",
  alternates: alternates("de", "/datenschutz"),
};

const USA_TRANSFER =
  "Grundlage für eine Übermittlung in die USA ist der Angemessenheitsbeschluss der EU-Kommission zum EU-US Data Privacy Framework (Art. 45 DSGVO), soweit der Empfänger danach zertifiziert ist, im Übrigen die Standardvertragsklauseln der EU-Kommission (Art. 46 Abs. 2 lit. c DSGVO).";

const pad = "px-5 md:px-10";

export default function DatenschutzPage() {
  return (
    <>
      <Navigation />
      <main className="pt-12">
        {/* 01 Title and contents */}
        <section className="rail">
          <SectionBar index="01" label="Rechtliches" meta="DSGVO · Teil A und Teil B" />
          <div className={`py-14 md:py-20 ${pad}`}>
            <h1 className="display rise-in hyphens-auto break-words text-[clamp(2rem,4vw,3.2rem)]">
              Datenschutzerklärung
            </h1>
            <p className="hud rise-in mt-5 [--i:1]">Stand: 12. Dezember 2026</p>
            <p className="rise-in mt-6 max-w-3xl text-lg leading-relaxed text-muted [--i:2]">
              Hier erfährst du, welche personenbezogenen Daten wir verarbeiten,
              wenn du kojalytics.com besuchst, die Koja-Apps kaufst und nutzt oder
              die iOS-App AI Headshot verwendest. Teil A gilt für die Website und
              die Koja-Apps, Teil B für AI Headshot.
            </p>
            <nav aria-label="Inhalt" className="rise-in mt-10 max-w-3xl border border-border [--i:3]">
              <ul className="cells sm:grid-cols-2">
                <li>
                  <a href="#website" className="group flex min-h-14 items-center justify-between gap-4 p-5 font-medium hover:text-accent">
                    <span>Teil A: Website kojalytics.com und Koja-Apps</span>
                    <ArrowDown size={16} className="shrink-0 text-faint group-hover:text-accent" aria-hidden />
                  </a>
                </li>
                <li>
                  <a href="#ai-headshot" className="group flex min-h-14 items-center justify-between gap-4 p-5 font-medium hover:text-accent">
                    <span>Teil B: AI Headshot (iOS-App)</span>
                    <ArrowDown size={16} className="shrink-0 text-faint group-hover:text-accent" aria-hidden />
                  </a>
                </li>
              </ul>
            </nav>
          </div>
        </section>

        {/* 02 Part A */}
        <section id="website" className="rail crosshairs scroll-mt-12">
          <SectionBar index="02" label="Teil A" meta="Website und Koja-Apps · Abschnitte 1–13" />
          <div className={`py-14 md:py-20 ${pad}`}>
            <h2 className="display max-w-4xl text-[clamp(1.8rem,3.4vw,2.8rem)]" data-reveal>
              Teil <span className="text-highlight">A</span>: Website kojalytics.com und Koja-Apps
            </h2>
          </div>
          <div className="divide-y divide-border border-t border-border">

            <Section title="1. Verantwortlicher">
              <P>
                Verantwortlich für die Datenverarbeitung im Sinne der
                Datenschutz-Grundverordnung (DSGVO) ist:
              </P>
              <P>
                Kojalytics (Einzelunternehmen)
                <br />
                Am Diggen 40i
                <br />
                21077 Hamburg
                <br />
                Deutschland
                <br />
                E-Mail: <SupportMail />
              </P>
            </Section>

            <Section title="2. Hosting und Server-Logfiles">
              <P>
                Unsere Website wird bei Vercel Inc. (USA) gehostet. Bei jedem
                Seitenaufruf verarbeitet Vercel automatisch Daten, die dein
                Browser übermittelt (Server-Logfiles):
              </P>
              <List>
                <li>IP-Adresse</li>
                <li>Datum und Uhrzeit des Zugriffs</li>
                <li>aufgerufene Seite oder Datei und HTTP-Statuscode</li>
                <li>Referrer-URL (die zuvor besuchte Seite), soweit übermittelt</li>
                <li>Browser, Betriebssystem und Gerätetyp (User-Agent)</li>
              </List>
              <P>
                Wir brauchen diese Daten, um die Website auszuliefern, ihre
                Sicherheit und Stabilität zu gewährleisten und Angriffe
                abzuwehren. Rechtsgrundlage ist unser berechtigtes Interesse an
                einem sicheren und fehlerfreien Betrieb (Art. 6 Abs. 1 lit. f
                DSGVO); der Zugriff auf dein Endgerät ist dafür technisch
                erforderlich (§ 25 Abs. 2 Nr. 2 TDDDG).
              </P>
              <P>
                Vercel verarbeitet die Daten in unserem Auftrag (Art. 28 DSGVO)
                und betreibt ein weltweites Servernetz, sodass Daten auch in den
                USA verarbeitet werden können. {USA_TRANSFER} Wir speichern die
                Logdaten nicht dauerhaft; Vercel löscht sie nach seinen eigenen
                Fristen. Wir werten sie nur aus, wenn das zur Fehlersuche oder
                zur Abwehr von Angriffen nötig ist.
              </P>
              <P>
                Schriftarten und Bilder laden wir von unserem eigenen Server. Es
                wird dafür keine Verbindung zu Google Fonts oder anderen
                Drittanbietern aufgebaut. Die Verbindung zu unserer Website ist
                per TLS (HTTPS) verschlüsselt.
              </P>
            </Section>

            <Section title="3. Einwilligung und Speicherung deiner Auswahl">
              <P>
                Beim ersten Besuch fragen wir dich in einem Banner, ob du Google
                Ads, das Meta-Pixel, das TikTok-Pixel und Microsoft Clarity
                erlaubst (Abschnitte 4 bis 6). Unter „Anpassen“ kannst du Statistik (Microsoft Clarity) und
                Marketing (Google Ads, Meta-Pixel, TikTok-Pixel) auch einzeln erlauben. Solange du nicht
                zugestimmt hast, laden wir keinen dieser Dienste, und sie können keine Cookies setzen.
              </P>
              <P>
                Deine Auswahl (alle, nur notwendige, nur Statistik oder nur Marketing) speichern wir im
                lokalen Speicher deines Browsers (localStorage) unter dem
                Schlüssel <code className="font-mono text-[0.92em]">kj-consent-v1</code>. Dieser Eintrag ist kein
                Cookie, wird nicht an uns übertragen und bleibt gespeichert, bis
                du ihn in deinem Browser löschst oder deine Auswahl änderst. Er
                ist technisch erforderlich, damit wir dich nicht bei jedem
                Seitenaufruf erneut fragen (§ 25 Abs. 2 Nr. 2 TDDDG, Art. 6 Abs.
                1 lit. f DSGVO).
              </P>
              <P>
                Ohne Einwilligung setzen wir außerdem ein technisch erforderliches Cookie:{" "}
                <code className="font-mono text-[0.92em]">kj-lang</code> merkt sich für ein Jahr, dass du von der englischen auf die
                deutsche Version gewechselt bist. Es enthält keine Kennung und dient nur der Anzeige der Website (§ 25 Abs. 2 Nr. 2 TDDDG, Art. 6 Abs. 1 lit. f DSGVO).
              </P>
              <P>
                Die Apps im Browser (/web) sind ein Test von insgesamt 20 Minuten. Damit das funktioniert, speichern wir
                ohne Einwilligung zwei technisch erforderliche Einträge: im lokalen Speicher deines Browsers unter dem
                Schlüssel <code className="font-mono text-[0.92em]">kj-web-used</code> die bereits genutzten Sekunden, und nach Ablauf der
                Testzeit das Cookie <code className="font-mono text-[0.92em]">kj_wo</code> (zwei Jahre). Es enthält den Zeitpunkt, zu dem
                wir dir das einmalige Kaufangebot gezeigt haben, und ob es noch offen ist, damit es wirklich nur einmal
                gilt. Beide Einträge enthalten keine Kennung (§ 25 Abs. 2 Nr. 2 TDDDG, Art. 6 Abs. 1 lit. f DSGVO).
              </P>
              <P>
                Wir zählen außerdem, wie oft die Apps im Browser genutzt werden: welche App gestartet wurde, wie viele
                Sekunden sie offen war und ob im Fenster nach der Testzeit die Testversion oder der Kauf gewählt wurde.
                Dafür speichern wir nichts in deinem Browser und keine IP-Adresse. Um Besuche eines Tages zusammenzuzählen,
                bilden wir aus Datum, IP-Adresse und Browser-Kennung einen Prüfwert, der sich jeden Tag ändert und sich
                nicht zurückrechnen lässt; nur dieser Wert wird gespeichert. Rechtsgrundlage ist unser berechtigtes
                Interesse, die Nutzung unseres Angebots in Zahlen zu kennen (Art. 6 Abs. 1 lit. f DSGVO).
              </P>
              <P>
                Rechtsgrundlage für die Dienste in den Abschnitten 4 bis 6 ist
                deine Einwilligung (Art. 6 Abs. 1 lit. a DSGVO, § 25 Abs. 1
                TDDDG). Sie ist freiwillig. Du kannst sie jederzeit mit Wirkung
                für die Zukunft widerrufen: Klicke im Footer auf
                „Cookie-Einstellungen“ und dann auf „Nur notwendige Cookies“. Die Seite lädt
                danach ohne diese Dienste neu. Cookies, die die Dienste bereits
                gesetzt haben, bleiben bis zu ihrem Ablauf in deinem Browser; du
                kannst sie in den Browser-Einstellungen löschen. Der Widerruf
                berührt nicht die Rechtmäßigkeit der Verarbeitung bis zum
                Widerruf.
              </P>
            </Section>

            <Section title="4. Google Ads (Conversion-Messung und Remarketing)">
              <Facts
                items={[
                  ["Anbieter", "Google Ireland Limited, Irland („Google“)."],
                  [
                    "Zweck",
                    "Nach deiner Einwilligung laden wir das Google-Tag (gtag.js) für unser Google-Ads-Konto AW-17685521393. Damit messen wir, ob Besucher über unsere Anzeigen zu uns kommen und danach bestimmte Aktionen ausführen (Conversion-Messung). Google kann die Daten außerdem nutzen, um dir auf anderen Websites und in Google-Diensten passende Werbung von uns zu zeigen (Remarketing) und unsere Anzeigen auszusteuern.",
                  ],
                  [
                    "Daten",
                    "IP-Adresse, Angaben zu Browser und Gerät, aufgerufene Seiten und Referrer, Zeitpunkt, Cookie-Kennungen und, wenn du über eine Google-Anzeige kommst, die Klick-ID. Außerdem melden wir diese Ereignisse an Google: Seitenaufruf, Ansicht einer App-Seite, Klick auf einen Download-Button, Klick auf „Link für den Computer senden“ (auf Geräten ohne macOS oder Windows), Beginn des Bezahlvorgangs (mit Tarif und Preis) und abgeschlossener Kauf (mit Betrag, Währung und Bestellnummer). Bist du in einem Google-Konto angemeldet, kann Google die Daten deinem Konto zuordnen.",
                  ],
                  [
                    "Speicherdauer",
                    "Google setzt unter anderem das Cookie _gcl_au, das nach Angaben von Google bis zu 90 Tage gespeichert bleibt; Cookies auf Google-Domains können länger bestehen. Wie lange Google die Daten auf seinen Servern speichert, legt Google fest.",
                  ],
                  [
                    "Rechtsgrundlage",
                    "Deine Einwilligung (Art. 6 Abs. 1 lit. a DSGVO, § 25 Abs. 1 TDDDG). Widerruf jederzeit über „Cookie-Einstellungen“ im Footer.",
                  ],
                  [
                    "Drittland",
                    "Google kann Daten an die Google LLC in den USA übermitteln. " + USA_TRANSFER,
                  ],
                ]}
              />
            </Section>

            <Section title="5. Meta-Pixel und TikTok-Pixel">
              <Facts
                items={[
                  ["Anbieter", "Meta Platforms Ireland Limited, Irland („Meta“)."],
                  [
                    "Zweck",
                    "Nach deiner Einwilligung laden wir das Meta-Pixel. Damit messen wir, wie erfolgreich unsere Anzeigen auf Facebook und Instagram sind, und können Besuchern unserer Website dort passende Werbung zeigen (Retargeting) und Zielgruppen für unsere Anzeigen bilden.",
                  ],
                  [
                    "Daten",
                    "IP-Adresse, Angaben zu Browser und Gerät, aufgerufene Seiten und Referrer, Zeitpunkt, Cookie-Kennungen (z. B. _fbp) und diese Ereignisse: PageView (Seitenaufruf), ViewContent (Ansicht einer App-Seite), Lead (Klick auf einen Download-Button), SendToMac (Klick auf „Link für den Computer senden“ auf Geräten ohne macOS oder Windows), InitiateCheckout (Beginn des Bezahlvorgangs mit Tarif und Preis) sowie Purchase oder Subscribe (abgeschlossener Kauf oder abgeschlossenes Abo mit Betrag, Währung und Bestellnummer). Den abgeschlossenen Kauf sowie ViewContent, Lead und InitiateCheckout melden wir zusätzlich von unserem Server über die Conversions API von Meta, damit er auch ankommt, wenn ein Browser das Pixel blockiert: mit Bestellnummer, Betrag, Währung, IP-Adresse, Browserkennung, den Cookie-Kennungen _fbp und _fbc sowie deiner E-Mail-Adresse, deinem Namen, Land und Postleitzahl aus dem Bezahlvorgang als Hashwerte (SHA-256, nicht im Klartext); der Hashwert der E-Mail-Adresse dient zugleich als feste Kunden-Kennung. Auch das geschieht nur mit deiner Einwilligung. Bist du bei Facebook oder Instagram angemeldet, kann Meta die Daten deinem Konto zuordnen.",
                  ],
                  [
                    "Gemeinsame Verantwortung",
                    "Für die Erhebung der Daten auf unserer Website und ihre Übermittlung an Meta sind wir gemeinsam mit Meta verantwortlich (Art. 26 DSGVO). Dafür gilt der Zusatz für Verantwortliche („Controller Addendum“) zu den Meta-Geschäftsbedingungen. Meta stellt die wesentlichen Inhalte dieser Vereinbarung bereit und ist für Anfragen zu den bei Meta gespeicherten Daten zuständig; du kannst dich aber auch an uns wenden. Die weitere Verarbeitung bei Meta verantwortet Meta allein.",
                  ],
                  [
                    "Speicherdauer",
                    "Das Cookie _fbp bleibt nach Angaben von Meta 90 Tage gespeichert. Wie lange Meta die Daten auf seinen Servern speichert, legt Meta fest.",
                  ],
                  [
                    "Rechtsgrundlage",
                    "Deine Einwilligung (Art. 6 Abs. 1 lit. a DSGVO, § 25 Abs. 1 TDDDG). Widerruf jederzeit über „Cookie-Einstellungen“ im Footer.",
                  ],
                  [
                    "Drittland",
                    "Meta kann Daten an die Meta Platforms, Inc. in den USA übermitteln. " + USA_TRANSFER,
                  ],
                ]}
              />
              <h3 className="mt-8 text-[1.05rem] font-semibold">TikTok-Pixel</h3>
              <Facts
                items={[
                  ["Anbieter", "TikTok Technology Limited, Irland („TikTok“)."],
                  [
                    "Zweck",
                    "Nach deiner Einwilligung laden wir das TikTok-Pixel. Damit messen wir, wie erfolgreich unsere Anzeigen auf TikTok sind, und können Besuchern unserer Website dort passende Werbung zeigen (Retargeting) und Zielgruppen für unsere Anzeigen bilden.",
                  ],
                  [
                    "Daten",
                    "IP-Adresse, Angaben zu Browser und Gerät, aufgerufene Seiten und Referrer, Zeitpunkt, Cookie-Kennungen (z. B. _ttp) und diese Ereignisse: Seitenaufruf, ViewContent (Ansicht einer App-Seite), Download (Klick auf einen Download-Button), InitiateCheckout (Beginn des Bezahlvorgangs mit Tarif und Preis) sowie CompletePayment oder Subscribe (abgeschlossener Kauf oder abgeschlossenes Abo mit Betrag, Währung und Bestellnummer). Bist du bei TikTok angemeldet, kann TikTok die Daten deinem Konto zuordnen.",
                  ],
                  [
                    "Gemeinsame Verantwortung",
                    "Für die Erhebung der Daten auf unserer Website und ihre Übermittlung an TikTok sind wir gemeinsam mit TikTok verantwortlich (Art. 26 DSGVO). Dafür gilt die Vereinbarung über gemeinsame Verantwortlichkeit in den Geschäftsbedingungen von TikTok for Business. TikTok ist für Anfragen zu den bei TikTok gespeicherten Daten zuständig; du kannst dich aber auch an uns wenden. Die weitere Verarbeitung bei TikTok verantwortet TikTok allein.",
                  ],
                  [
                    "Speicherdauer",
                    "Das Cookie _ttp bleibt nach Angaben von TikTok bis zu 13 Monate gespeichert. Wie lange TikTok die Daten auf seinen Servern speichert, legt TikTok fest.",
                  ],
                  [
                    "Rechtsgrundlage",
                    "Deine Einwilligung (Art. 6 Abs. 1 lit. a DSGVO, § 25 Abs. 1 TDDDG). Widerruf jederzeit über „Cookie-Einstellungen“ im Footer.",
                  ],
                  [
                    "Drittland",
                    "TikTok kann Daten an Unternehmen seiner Gruppe außerhalb der EU übermitteln, unter anderem in die USA, nach Singapur und Malaysia; Mitarbeitende der Gruppe in weiteren Ländern, auch in China, können nach Angaben von TikTok darauf zugreifen. Grundlage dafür sind nach Angaben von TikTok die Standardvertragsklauseln der EU-Kommission (Art. 46 Abs. 2 lit. c DSGVO).",
                  ],
                ]}
              />
            </Section>

            <Section title="6. Microsoft Clarity (Heatmaps und Sitzungsaufzeichnungen)">
              <Facts
                items={[
                  ["Anbieter", "Microsoft Ireland Operations Limited, Irland („Microsoft“)."],
                  [
                    "Zweck",
                    "Nach deiner Einwilligung laden wir Microsoft Clarity (Projekt zd6llnwxwk). Clarity zeichnet auf, wie du unsere Website nutzt, und erstellt daraus Heatmaps (zusammengefasste Klick- und Scrollkarten) und Sitzungsaufzeichnungen (eine Wiedergabe deines Besuchs). So sehen wir, wo unsere Seiten unklar sind oder nicht funktionieren, und können sie verbessern.",
                  ],
                  [
                    "Daten",
                    "Mausbewegungen, Klicks und Scrollen, die angezeigten Seiteninhalte, aufgerufene Seiten, Bildschirmgröße, Angaben zu Browser, Gerät und Betriebssystem, IP-Adresse und daraus abgeleitet dein ungefährer Standort (z. B. Land) sowie Cookie-Kennungen (_clck, _clsk).",
                  ],
                  [
                    "Speicherdauer",
                    "Nach Angaben von Microsoft bleibt das Cookie _clck ein Jahr und das Cookie _clsk einen Tag gespeichert. Sitzungsaufzeichnungen löscht Microsoft nach eigenen Angaben standardmäßig nach 30 Tagen.",
                  ],
                  [
                    "Rechtsgrundlage",
                    "Deine Einwilligung (Art. 6 Abs. 1 lit. a DSGVO, § 25 Abs. 1 TDDDG). Widerruf jederzeit über „Cookie-Einstellungen“ im Footer.",
                  ],
                  [
                    "Drittland",
                    "Microsoft kann Daten an die Microsoft Corporation in den USA übermitteln. " + USA_TRANSFER,
                  ],
                ]}
              />
            </Section>

            <Section title="7. Kauf der Koja-Apps">
              <P>
                Wenn du ein Monatsabo ({localizePrices("19,99 €", "de", legalCurrency(), PRICE)}) oder eine dauerhafte Lizenz ({localizePrices("49 €", "de", legalCurrency(), PRICE)})
                kaufst, verarbeiten wir die Daten, die für Vertragsschluss,
                Zahlung und Lieferung deines Lizenzschlüssels nötig sind.
              </P>
              <P>
                <B>Zahlung über Stripe:</B> Die Zahlung wickelt Stripe Payments
                Europe, Limited (Irland) über Stripe Checkout ab. Dort gibst du
                deine E-Mail-Adresse und deine Zahlungsdaten ein; je nach
                Zahlungsart fragt Stripe weitere Angaben ab, etwa deinen Namen
                oder dein Land. Vollständige Kartendaten erhalten wir nicht. Von
                Stripe bekommen wir unter anderem E-Mail-Adresse, Tarif, Betrag,
                Zahlungsstatus und Zeitpunkt der Zahlung. Bei Stripe vermerken wir
                außerdem, wann du vor dem Kauf den sofortigen Vertragsbeginn
                verlangt und den Entwicklungsstand der Apps bestätigt hast. Für einen
                Teil der Verarbeitung ist Stripe selbst verantwortlich, etwa für
                Betrugsprävention und eigene gesetzliche Pflichten als
                Zahlungsdienstleister. Stripe kann Daten an die Stripe, Inc. in
                den USA übermitteln. {USA_TRANSFER}
              </P>
              <P>
                <B>Bestätigungsseite:</B> Nach der Zahlung leitet Stripe dich zu
                uns zurück. Wir setzen dann für eine Stunde ein technisch
                notwendiges Cookie (<code className="font-mono text-[0.92em]">kj_session</code>) mit der Kennung
                deiner Bezahlsitzung, damit nur du auf der Bestätigungsseite
                deinen Lizenzschlüssel siehst (§ 25 Abs. 2 Nr. 2 TDDDG, Art. 6
                Abs. 1 lit. b DSGVO).
              </P>
              <P>
                <B>Lizenzdatenbank (Supabase):</B> Nach der Zahlung erzeugen wir
                deinen Lizenzschlüssel und speichern in unserer Datenbank bei
                Supabase (Server in der EU) deine E-Mail-Adresse, den
                Lizenzschlüssel (verschlüsselt), den Tarif, die Kennung der
                Stripe-Bezahlsitzung und gegebenenfalls den Zeitpunkt, zu dem die
                Lizenz gesperrt wurde, etwa nach dem Ende eines Abos. Supabase
                verarbeitet die Daten in unserem Auftrag (Art. 28 DSGVO). Soweit
                dabei ein Zugriff aus den USA möglich ist, gilt: {USA_TRANSFER}
              </P>
              <P>
                <B>E-Mail-Versand (Resend):</B> Deinen Lizenzschlüssel und die
                Kaufbestätigung senden wir dir per E-Mail über Resend, Inc.
                (USA). Resend verarbeitet dafür deine E-Mail-Adresse und den
                Inhalt der E-Mail in unserem Auftrag. {USA_TRANSFER}
              </P>
              <P>
                <B>Rechtsgrundlage:</B> Erfüllung des Vertrags (Art. 6 Abs. 1
                lit. b DSGVO) und gesetzliche Aufbewahrungspflichten (Art. 6 Abs.
                1 lit. c DSGVO). Ohne E-Mail-Adresse und Zahlungsdaten können wir
                den Vertrag nicht abschließen.
              </P>
              <P>
                <B>Speicherdauer:</B> Die Lizenzdaten speichern wir, solange
                deine Lizenz besteht. Danach bewahren wir die Daten auf, die wir
                nach Handels- und Steuerrecht aufbewahren müssen (§ 147 AO, § 257
                HGB): Rechnungen und andere Buchungsbelege acht Jahre, Handels-
                und Geschäftsbriefe sechs Jahre, Bücher und Aufzeichnungen zehn
                Jahre, jeweils ab dem Ende des Kalenderjahres. Anschließend
                löschen wir sie.
              </P>
            </Section>

            <Section title="8. Lizenzaktivierung, kostenloser Test und Updates im Kojalytics Launcher">
              <P>
                Wenn du deinen Lizenzschlüssel im Kojalytics Launcher
                aktivierst, sendet der Launcher an unseren Server: den
                Lizenzschlüssel, eine pseudonyme Gerätekennung (einen Hashwert)
                und, soweit übermittelt, den Gerätenamen (er kann deinen Namen
                enthalten, z. B. „MacBook von Max“), die App und ihre Version.
                Wir prüfen, ob der Schlüssel gültig ist und ob das Limit von 3
                Geräten erreicht ist, und speichern die Aktivierung mit Zeitpunkt in
                unserer Datenbank bei Supabase (Abschnitt 7). Dabei verarbeitet
                unser Hoster Vercel auch deine IP-Adresse (Abschnitt 2).
              </P>
              <P>
                Zweck ist die Bereitstellung deiner Lizenz und der Schutz vor
                Missbrauch. Rechtsgrundlage ist die Erfüllung des Vertrags (Art.
                6 Abs. 1 lit. b DSGVO) und unser berechtigtes Interesse, die
                vereinbarte Zahl von Geräten durchzusetzen (Art. 6 Abs. 1 lit. f
                DSGVO). Die Aktivierungsdaten speichern wir, solange deine Lizenz
                besteht, und löschen sie danach, soweit keine
                Aufbewahrungspflicht entgegensteht.
              </P>
              <P>
                Wenn du im Kojalytics Launcher den kostenlosen Test startest,
                sendet der Launcher an unseren Server: die pseudonyme
                Gerätekennung, soweit übermittelt den Gerätenamen, die App und
                ihre Version. Wir speichern, wann der Test auf diesem Gerät
                begonnen hat, damit er nach 3 Tagen endet und pro Gerät nur
                einmal möglich ist, ebenfalls bei Supabase. Zweck ist die
                Bereitstellung des Tests und der Schutz vor Missbrauch.
                Rechtsgrundlage sind vorvertragliche Maßnahmen auf deine Anfrage
                (Art. 6 Abs. 1 lit. b DSGVO) und unser berechtigtes Interesse,
                den Test auf einmal pro Gerät zu begrenzen (Art. 6 Abs. 1 lit. f
                DSGVO). Die Testdaten löschen wir, sobald sie dafür nicht mehr
                nötig sind, spätestens wenn wir den kostenlosen Test einstellen.
              </P>
              <P>
                <B>Updates:</B> Beim Start und danach regelmäßig, während er
                läuft, fragt der Kojalytics Launcher bei GitHub (GitHub, Inc.,
                USA) nach neuen Versionen von sich selbst und den Koja-Apps und
                lädt Updates direkt von dort. GitHub erhält dabei deine
                IP-Adresse, den Zeitpunkt und die Kennung des Launchers mit
                seiner Version (z. B. „KojalyticsLauncher/0.4.6“). Lizenzschlüssel,
                Gerätekennung und Gerätename sendet der Launcher dabei nicht.
                GitHub verarbeitet diese Daten in eigener Verantwortung.{" "}
                {USA_TRANSFER} Rechtsgrundlage ist die Erfüllung des Vertrags
                (Art. 6 Abs. 1 lit. b DSGVO) und unser berechtigtes Interesse,
                dir aktuelle und sichere Software bereitzustellen (Art. 6 Abs. 1
                lit. f DSGVO).
              </P>
            </Section>

            <Section title="8a. Koja Mail: Anmeldung bei deinem E-Mail-Anbieter (Google, Microsoft und andere)">
              <P>
                Koja Mail ist ein E-Mail-Programm, das auf deinem Gerät läuft.
                Wenn du ein E-Mail-Konto hinzufügst, meldest du dich direkt auf
                der Seite deines Anbieters an, zum Beispiel bei Google (Gmail)
                oder Microsoft (Outlook, Hotmail). Koja Mail erhält dabei einen
                Zugangsschlüssel (Token), nicht dein Passwort. Bei Anbietern ohne
                diese Anmeldung gibst du dein Passwort oder App-Passwort in Koja
                Mail ein.
              </P>
              <P>
                <B>Welche Daten:</B> Mit dem Zugangsschlüssel ruft Koja Mail deine
                E-Mails und Ordner ab, soweit dein Anbieter sie bereitstellt auch
                Kontakte, Kalender und Aufgaben, und sendet, verschiebt und
                löscht E-Mails in deinem Auftrag. Bei einem Google-Konto fragt
                Koja Mail dafür den Zugriff auf Gmail an
                (https://mail.google.com/) sowie deine E-Mail-Adresse (openid,
                email). Die Gmail-Schnittstelle nutzt Koja Mail nur, um E-Mails
                zwischen den Gmail-Kategorien zu verschieben.
              </P>
              <P>
                <B>Wo die Daten bleiben:</B> Deine E-Mails speichert Koja Mail
                nur auf deinem Gerät. Zugangsschlüssel und Passwörter liegen im
                Schlüsselbund (macOS) bzw. in der Anmeldeinformationsverwaltung
                (Windows). Koja Mail verbindet sich direkt mit den Servern deines
                Anbieters. Kojalytics betreibt dafür keinen Server und erhält
                weder deine E-Mails noch deine Zugangsdaten. Dein Anbieter
                verarbeitet die Daten in eigener Verantwortung nach seiner
                Datenschutzerklärung.
              </P>
              <P>
                <B>Einrichtung:</B> Um die Servereinstellungen deines Kontos zu
                finden, fragt Koja Mail beim Einrichten nur den Teil deiner
                Adresse hinter dem @ (die Domain) ab: bei den DNS-Diensten von
                Cloudflare (USA) und Google (USA), bei den Servern dieser Domain
                und im öffentlichen Verzeichnis von Mozilla
                (autoconfig.thunderbird.net). Der Teil vor dem @ wird dabei nicht
                gesendet. {USA_TRANSFER} Rechtsgrundlage ist die Erfüllung des
                Vertrags (Art. 6 Abs. 1 lit. b DSGVO), denn ohne diese Abfragen
                kann Koja Mail dein Konto nicht einrichten.
              </P>
              <P>
                <B>Keine Weitergabe, keine Werbung:</B> Daten aus deinem
                E-Mail-Konto geben wir nicht an Dritte weiter und verkaufen sie
                nicht. Wir nutzen sie weder für Werbung noch zum Trainieren von
                KI-Modellen.
              </P>
              <P>
                <B>Widerruf und Löschung:</B> Wenn du ein Konto in Koja Mail
                entfernst, löscht Koja Mail die dafür gespeicherten E-Mails und
                Zugangsschlüssel auf deinem Gerät. Auf dem Server deines Anbieters
                bleibt alles unverändert. Den Zugriff von Koja Mail kannst du
                außerdem jederzeit widerrufen: bei Google unter{" "}
                <a href="https://myaccount.google.com/permissions" target="_blank" rel="noopener noreferrer">
                  myaccount.google.com/permissions
                </a>
                , bei Microsoft unter{" "}
                <a href="https://account.live.com/consent/Manage" target="_blank" rel="noopener noreferrer">
                  account.live.com/consent/Manage
                </a>{" "}
                (privates Konto) bzw.{" "}
                <a href="https://myapps.microsoft.com" target="_blank" rel="noopener noreferrer">
                  myapps.microsoft.com
                </a>{" "}
                (Arbeits- oder Schulkonto).
              </P>
              <p lang="en">
                Koja Mail&apos;s use and transfer to any other app of information
                received from Google APIs will adhere to the{" "}
                <a
                  href="https://developers.google.com/terms/api-services-user-data-policy"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Google API Services User Data Policy
                </a>
                , including the Limited Use requirements.
              </p>
            </Section>

            <Section title="9. Download und Download-Link per E-Mail">
              <P>
                Den Kojalytics Launcher laden wir dir direkt über unsere Website
                herunter. Die Installationsdateien legen wir bei GitHub (GitHub,
                Inc., USA) ab. Wenn du auf einen Download-Button klickst, ruft
                unser Server die Datei dort ab und überträgt sie an dich. GitHub
                erhält dabei nicht deine IP-Adresse oder Angaben zu deinem
                Browser, sondern nur die Anfrage unseres Servers. Die Verbindung
                zu dir läuft wie jeder Seitenaufruf über unseren Hoster Vercel
                (Abschnitt 2).
              </P>
              <P>
                Rechtsgrundlage ist unser berechtigtes Interesse an einer
                zuverlässigen Bereitstellung des Downloads (Art. 6 Abs. 1 lit. f
                DSGVO) und, wenn du die Apps gekauft hast, die Erfüllung des
                Vertrags (Art. 6 Abs. 1 lit. b DSGVO). Hast du in die
                Werbedienste eingewilligt, wird der Klick außerdem als „Lead“ an
                Google und Meta und als „Download“ an TikTok gemeldet
                (Abschnitte 4 und 5).
              </P>
              <P>
                <B>Download-Link per E-Mail:</B> Auf Smartphones und Tablets
                kannst du dir den Download-Link per E-Mail schicken lassen, um
                die Apps am Computer zu laden. Deine E-Mail-Adresse verwenden wir
                nur, um dir diese E-Mail zu senden. Rechtsgrundlage sind
                vorvertragliche Maßnahmen auf deine Anfrage (Art. 6 Abs. 1 lit. b
                DSGVO). Nur wenn du „Erinnere mich morgen noch einmal per E-Mail“
                ankreuzt, senden wir dir 24 Stunden später eine einzige
                Erinnerung mit denselben Links. Rechtsgrundlage dafür ist deine
                Einwilligung (Art. 6 Abs. 1 lit. a DSGVO). Du kannst sie jederzeit
                mit Wirkung für die Zukunft widerrufen, indem du an{" "}
                <SupportMail /> schreibst; wir löschen die geplante Erinnerung
                dann.
              </P>
              <P>
                Beide E-Mails versenden wir über Resend (Abschnitt 7). Die
                Erinnerung legen wir bei Resend für den Versand am nächsten Tag
                an; bis dahin speichert Resend deine E-Mail-Adresse und den
                Inhalt der E-Mail. In unserer eigenen Datenbank speichern wir
                deine E-Mail-Adresse nicht. Versanddaten (z. B. Empfänger,
                Betreff, Zeitpunkt und Zustellstatus) speichert Resend nach
                eigenen Fristen. Gegen Missbrauch zählen wir im Arbeitsspeicher
                unseres Servers, wie oft dieselbe E-Mail-Adresse und dieselbe
                IP-Adresse einen Link anfordern; diese Zählung wird nicht
                dauerhaft gespeichert (Art. 6 Abs. 1 lit. f DSGVO).
              </P>
            </Section>

            <Section title="10. Kündigungsformular">
              <P>
                Über{" "}
                <Link href="/kuendigen">
                  „Verträge hier kündigen“
                </Link>{" "}
                kannst du dein Abo kündigen. Dabei verarbeiten wir deinen Namen,
                deine E-Mail-Adresse, die Art der Kündigung (ordentlich oder
                außerordentlich) und, wenn du sie angibst, einen
                Kündigungsgrund sowie deinen Lizenzschlüssel oder eine
                Rechnungsnummer. Anhand der E-Mail-Adresse suchen wir dein Abo
                bei Stripe, kündigen es zum Ende des bezahlten Zeitraums und
                vermerken Art und Grund der Kündigung bei Stripe. Die
                Eingangsbestätigung senden wir dir per E-Mail über Resend
                (Abschnitt 7); eine Kopie geht an support@kojalytics.com.
              </P>
              <P>
                Rechtsgrundlage ist die Abwicklung des Vertrags (Art. 6 Abs. 1
                lit. b DSGVO) und unsere gesetzliche Pflicht, Kündigungen
                entgegenzunehmen und zu bestätigen (Art. 6 Abs. 1 lit. c DSGVO in
                Verbindung mit § 312k BGB). Wir bewahren die Kündigung als
                Nachweis auf, solange Ansprüche aus dem Vertrag geltend gemacht
                werden können (in der Regel drei Jahre ab dem Ende des Jahres der
                Kündigung), und als Geschäftsbrief bis zu sechs Jahre (§ 147 AO,
                § 257 HGB).
              </P>
            </Section>

            <Section title="11. Bewertungen">
              <P>
                Wenn du auf kojalytics.com eine Bewertung abgibst, verarbeiten wir deine Sterne, deinen Namen, deine
                E-Mail-Adresse, die Überschrift und den Text deiner Bewertung sowie das Datum. Veröffentlicht werden nur
                Sterne, Name, Überschrift, Text und Datum, nie deine E-Mail-Adresse. Mit der E-Mail-Adresse prüfen wir, ob
                sie zu einer auf kojalytics.com gekauften Lizenz gehört („Verifizierter Kauf“), und können dich bei Fragen
                zu deiner Bewertung erreichen. Über jede neue Bewertung informieren wir support@kojalytics.com per E-Mail
                über Resend (Abschnitt 7). Gespeichert wird die Bewertung bei Supabase (Server in der EU, Abschnitt 7).
              </P>
              <P>
                Rechtsgrundlage ist deine Einwilligung (Art. 6 Abs. 1 lit. a DSGVO), die du beim Absenden gibst. Du kannst
                sie jederzeit mit Wirkung für die Zukunft widerrufen, eine E-Mail an support@kojalytics.com genügt; dann
                löschen wir deine Bewertung. Ohne Widerruf speichern wir sie, solange sie auf der Website steht.
              </P>
            </Section>

            <Section title="12. Kontakt per E-Mail">
              <P>
                Unsere{" "}
                <Link href="/kontakt">
                  Kontaktseite
                </Link>{" "}
                sendet keine Daten an unseren Server. Sie öffnet nur dein
                eigenes E-Mail-Programm mit einer vorbereiteten Nachricht an
                support@kojalytics.com. Erst wenn du die E-Mail abschickst,
                erhalten wir deine E-Mail-Adresse, deinen Namen (soweit
                angegeben) und den Inhalt deiner Nachricht. E-Mails an Adressen
                unter @kojalytics.com empfangen wir über Resend (Abschnitt 7) und
                leiten sie an unser Postfach weiter.
              </P>
              <P>
                Wir nutzen die Daten nur, um deine Anfrage zu beantworten.
                Rechtsgrundlage ist Art. 6 Abs. 1 lit. b DSGVO, wenn es um einen
                Vertrag oder dessen Anbahnung geht, sonst unser berechtigtes
                Interesse an der Beantwortung von Anfragen (Art. 6 Abs. 1 lit. f
                DSGVO). Wir löschen die Anfrage, wenn sie erledigt ist, es sei
                denn, gesetzliche Aufbewahrungspflichten stehen entgegen (z. B.
                sechs Jahre für Geschäftsbriefe).
              </P>
            </Section>

            <Section title="13. Deine Rechte">
              <P>Du hast gegenüber uns das Recht auf:</P>
              <List>
                <li>Auskunft über deine gespeicherten Daten (Art. 15 DSGVO)</li>
                <li>Berichtigung unrichtiger Daten (Art. 16 DSGVO)</li>
                <li>Löschung deiner Daten (Art. 17 DSGVO)</li>
                <li>Einschränkung der Verarbeitung (Art. 18 DSGVO)</li>
                <li>Datenübertragbarkeit (Art. 20 DSGVO)</li>
                <li>
                  Widerruf einer Einwilligung mit Wirkung für die Zukunft (Art. 7
                  Abs. 3 DSGVO)
                </li>
              </List>
              <P>
                <B>Widerspruchsrecht (Art. 21 DSGVO):</B> Verarbeiten wir Daten
                auf Grundlage unseres berechtigten Interesses (Art. 6 Abs. 1 lit.
                f DSGVO), kannst du der Verarbeitung aus Gründen, die sich aus
                deiner besonderen Situation ergeben, jederzeit widersprechen.
              </P>
              <P>
                Schreib uns dafür einfach an <SupportMail />. Außerdem kannst du
                dich bei einer Datenschutz-Aufsichtsbehörde beschweren (Art. 77
                DSGVO). Für uns zuständig ist der Hamburgische Beauftragte für
                Datenschutz und Informationsfreiheit. Automatisierte
                Entscheidungen im Sinne von Art. 22 DSGVO treffen wir nicht.
              </P>
            </Section>

            <Section title="14. Änderungen dieser Datenschutzerklärung">
              <P>
                Wir passen diese Datenschutzerklärung an, wenn sich unsere
                Website, unsere Dienste oder die Rechtslage ändern. Es gilt die
                jeweils auf dieser Seite veröffentlichte Fassung.
              </P>
            </Section>
          </div>
        </section>

        {/* 03 Part B */}
        <section id="ai-headshot" className="rail crosshairs scroll-mt-12">
          <SectionBar index="03" label="Teil B" meta="AI Headshot · iOS-App · Abschnitte B1–B12" />
          <div className={`py-14 md:py-20 ${pad}`}>
            <h2 className="display max-w-4xl text-[clamp(1.8rem,3.4vw,2.8rem)]" data-reveal>
              Teil <span className="text-highlight">B</span>: AI Headshot (iOS-App)
            </h2>
            <p className="mt-5 max-w-3xl text-lg leading-relaxed text-muted" data-reveal>
              Dieser Teil gilt für die iOS-App AI Headshot, ein eigenes Angebot
              von Kojalytics.
            </p>
            <div className="mt-8 max-w-3xl border border-border border-t-2 border-t-foreground p-5" data-reveal>
              <p className="font-medium leading-relaxed">
                AI Headshot braucht kein Nutzerkonto, erstellt keine
                Nutzerprofile und verwendet keinerlei Tracking oder
                Analyse-Tools. Deine Fotos verarbeiten wir nur, um deine
                Portraits zu erstellen.
              </p>
            </div>
          </div>
          <div className="divide-y divide-border border-t border-border">
            <Section title="B1. Verantwortlicher">
              <P>
                Kojalytics (Einzelunternehmen)
                <br />
                Am Diggen 40i, 21077 Hamburg, Deutschland
                <br />
                E-Mail: <SupportMail />
                <br />
                Website:{" "}
                <a href="https://www.kojalytics.com">www.kojalytics.com</a>
              </P>
            </Section>

            <Section title="B2. Welche Daten werden verarbeitet?">
              <P>
                AI Headshot verarbeitet ausschließlich die Daten, die für die
                Erstellung von KI-generierten Portraits notwendig sind:
              </P>
              <List>
                <li>
                  <B>Referenzfotos:</B> Die von dir ausgewählten Fotos (max. 5)
                  werden zur Erstellung der Portraits an unseren Server
                  übermittelt und anschließend an den{" "}
                  <B>Drittanbieter-KI-Dienst Google Gemini API</B> weitergeleitet
                  (siehe Abschnitte B4 und B6).
                </li>
                <li>
                  <B>Portrait-Einstellungen:</B> Deine gewählten Stil-Optionen
                  (z. B. Stil, Bildausschnitt, Hintergrund).
                </li>
                <li>
                  <B>Kaufdaten:</B> Transaktions-IDs für In-App-Käufe werden
                  lokal auf deinem Gerät gespeichert. Die Zahlungsabwicklung
                  erfolgt ausschließlich durch Apple.
                </li>
              </List>
              <div className="mt-6 border border-border border-t-2 border-t-foreground p-5">
                <p className="font-medium text-foreground">
                  Wichtig: Vor der ersten Übermittlung deiner Fotos an den
                  KI-Dienst bittet dich die App um deine ausdrückliche
                  Einwilligung. Ohne deine Zustimmung werden keine Fotos an
                  Drittanbieter übertragen.
                </p>
              </div>
            </Section>

            <Section title="B3. Was wird NICHT erfasst?">
              <List>
                <li>Keine Nutzerkonten oder Registrierung erforderlich</li>
                <li>Keine E-Mail-Adressen, Namen oder Telefonnummern</li>
                <li>Keine Standortdaten</li>
                <li>
                  Keine Analyse- oder Tracking-Tools in der App (kein Google
                  Analytics, Firebase etc.)
                </li>
                <li>Keine Werbung oder Werbenetzwerke in der App</li>
                <li>Keine Weitergabe von Daten an Dritte zu Marketingzwecken</li>
              </List>
            </Section>

            <Section title="B4. Wie werden deine Fotos verarbeitet?">
              <P>Deine Referenzfotos werden wie folgt verarbeitet:</P>
              <List>
                <li>
                  Die Fotos werden verschlüsselt (HTTPS) an unseren Server
                  (Supabase) übermittelt.
                </li>
                <li>
                  <B>Drittanbieter-KI-Dienst:</B> Zur Bildgenerierung werden
                  deine Referenzfotos an die <B>Google Gemini API</B> (ein
                  KI-Dienst der Google Ireland Limited) weitergeleitet.
                  <ul className="mb-0 mt-2">
                    <li>
                      <B>Übermittelte Daten:</B> Deine Referenzfotos
                      (Gesichtsbilder) sowie Stil- und
                      Formatierungsanweisungen.
                    </li>
                    <li>
                      <B>Zweck der Übermittlung:</B> Ausschließlich zur
                      Generierung deiner KI-Portraits.
                    </li>
                    <li>
                      <B>Einwilligung:</B> Die Übermittlung erfolgt erst nach
                      deiner ausdrücklichen Einwilligung im Onboarding der App
                      (Rechtsgrundlage: Art. 6 Abs. 1 lit. a, Art. 9 Abs. 2 lit.
                      a DSGVO).
                    </li>
                    <li>
                      Google verarbeitet die Bilder gemäß der{" "}
                      <a
                        href="https://policies.google.com/privacy"
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        Google-Datenschutzrichtlinie
                      </a>{" "}
                      und gewährleistet einen gleichwertigen Datenschutz.
                    </li>
                  </ul>
                </li>
                <li>
                  Nach Abschluss der Generierung werden die Referenzfotos sowohl
                  von unserem Server als auch bei Google gelöscht.
                </li>
                <li>
                  Die generierten Portraits werden über zeitlich begrenzte,
                  signierte URLs (1 Stunde Gültigkeit) bereitgestellt.
                </li>
              </List>
            </Section>

            <Section title="B5. Datenspeicherung">
              <p className="font-semibold text-foreground">
                Auf deinem Gerät (lokal):
              </p>
              <List className="mt-2">
                <li>Generierte Portraits und Vorschaubilder im App-Speicher</li>
                <li>
                  Kaufbelege und Einstellungen im verschlüsselten
                  iOS-Schlüsselbund (Keychain)
                </li>
                <li>
                  Tresor-Daten mit automatischem Ablauf (24 Stunden bis 30 Tage
                  je nach Paket)
                </li>
              </List>
              <p className="mt-6 font-semibold text-foreground">
                Auf unserem Server:
              </p>
              <List className="mt-2">
                <li>Referenzfotos werden nach der Verarbeitung gelöscht</li>
                <li>
                  Generierte Portraits werden temporär gespeichert und sind nur
                  über zeitlich begrenzte URLs abrufbar
                </li>
                <li>
                  Auftrags-Metadaten (Status, Zeitstempel) werden gespeichert,
                  ohne Personenbezug
                </li>
              </List>
              <P>
                Die lokal gespeicherten Portraits, Tresor-Einträge und
                Einstellungen kannst du jederzeit in der App unter Einstellungen
                › „Alle meine Daten löschen“ entfernen.
              </P>
            </Section>

            <Section title="B6. Drittanbieter">
              <P>Die App nutzt folgende Drittanbieter-Dienste:</P>
              <List className="[&>li+li]:mt-3">
                <li>
                  <B>Google Gemini API (Drittanbieter-KI-Dienst):</B> Zur
                  KI-basierten Bildgenerierung. Deine Referenzfotos
                  (Gesichtsbilder) werden an Google übermittelt, ausschließlich
                  zum Zweck der Portrait-Generierung und nur nach deiner
                  ausdrücklichen Einwilligung. Google verarbeitet die Daten gemäß
                  der{" "}
                  <a
                    href="https://policies.google.com/privacy"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Google-Datenschutzrichtlinie
                  </a>{" "}
                  und gewährleistet einen gleichwertigen Datenschutz. Nach der
                  Verarbeitung werden die Fotos bei Google gelöscht.
                </li>
                <li>
                  <B>Supabase:</B> Backend-Infrastruktur für sichere
                  Datenverarbeitung und -speicherung. Server in der EU
                  (Frankfurt am Main).
                </li>
                <li>
                  <B>Apple StoreKit:</B> Für In-App-Käufe. Apple verarbeitet
                  Zahlungsdaten gemäß der{" "}
                  <a
                    href="https://www.apple.com/legal/privacy/"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Apple-Datenschutzrichtlinie
                  </a>
                  .
                </li>
              </List>
            </Section>

            <Section title="B7. Datensicherheit">
              <List>
                <li>Alle Datenübertragungen erfolgen verschlüsselt über HTTPS</li>
                <li>Lokale Daten werden im iOS-Schlüsselbund verschlüsselt gespeichert</li>
                <li>
                  Zugriff auf generierte Portraits nur über zeitlich begrenzte,
                  signierte URLs
                </li>
                <li>Sicherheit durch eindeutige, nicht erratbare Auftrags-IDs</li>
              </List>
            </Section>

            <Section title="B8. Deine Rechte (DSGVO)">
              <P>
                Als Nutzer:in innerhalb der EU hast du insbesondere folgende
                Rechte:
              </P>
              <List>
                <li>
                  <B>Auskunft:</B> Du kannst erfragen, welche Daten über dich
                  gespeichert sind.
                </li>
                <li>
                  <B>Löschung:</B> Du kannst die Löschung deiner Daten
                  verlangen.
                </li>
                <li>
                  <B>Widerspruch:</B> Du kannst der Verarbeitung deiner Daten
                  widersprechen.
                </li>
                <li>
                  <B>Datenübertragbarkeit:</B> Du kannst die Herausgabe deiner
                  Daten in einem gängigen Format verlangen.
                </li>
                <li>
                  <B>Widerruf:</B> Du kannst deine Einwilligung jederzeit mit
                  Wirkung für die Zukunft widerrufen.
                </li>
              </List>
              <P>
                Da die App keine Nutzerkonten verwendet, werden keine
                personenbezogenen Daten dauerhaft gespeichert. Alle weiteren
                Rechte, auch das Beschwerderecht bei einer Aufsichtsbehörde,
                findest du in Teil A, Abschnitt 13. Bei Fragen oder zur Ausübung
                deiner Rechte erreichst du uns unter <SupportMail />.
              </P>
            </Section>

            <Section title="B9. Geräteberechtigungen">
              <List>
                <li>
                  <B>Fotobibliothek (Lesen):</B> Zum Auswählen von Referenzfotos
                  für die Portrait-Erstellung.
                </li>
                <li>
                  <B>Fotobibliothek (Schreiben):</B> Zum Speichern generierter
                  Portraits in deiner Fotobibliothek.
                </li>
              </List>
              <P>
                Es werden keine weiteren Berechtigungen benötigt (kein Kamera-,
                Mikrofon-, Standort- oder Kontaktzugriff).
              </P>
            </Section>

            <Section title="B10. Kinder">
              <P>
                AI Headshot richtet sich nicht an Kinder unter 16 Jahren. Wir
                erheben wissentlich keine Daten von Kindern.
              </P>
            </Section>

            <Section title="B11. Änderungen">
              <P>
                Wir behalten uns vor, diesen Teil der Datenschutzerklärung bei
                Bedarf zu aktualisieren. Die aktuelle Version ist stets unter
                dieser URL abrufbar.
              </P>
            </Section>

            <Section title="B12. Kontakt">
              <P>
                Bei Fragen zum Datenschutz erreichst du uns unter: <SupportMail />
              </P>
            </Section>
          </div>
        </section>
      </main>
      <Footer offer={false} />
    </>
  );
}

/** One numbered section: title left (sticky on wide screens), text right in a readable column. */
function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className={`grid gap-4 py-10 md:py-12 lg:grid-cols-[17rem_minmax(0,48rem)] lg:gap-12 ${pad}`} data-reveal>
      <h3 className="text-[1.125rem] font-semibold leading-snug lg:sticky lg:top-20 lg:self-start">{title}</h3>
      <div className="prose-de [&>:first-child]:mt-0 [&>:last-child]:mb-0">{children}</div>
    </section>
  );
}

function P({ children }: { children: React.ReactNode }) {
  return <p>{children}</p>;
}

function B({ children }: { children: React.ReactNode }) {
  return <strong className="text-foreground">{children}</strong>;
}

function List({ className = "", children }: { className?: string; children: React.ReactNode }) {
  return <ul className={className}>{children}</ul>;
}

/** Label/value rows for the services that run with consent: mono label left, text right, hairlines between. */
function Facts({ items }: { items: [string, string][] }) {
  return (
    <dl className="border-t border-border lg:border-t-0">
      {items.map(([label, text]) => (
        <div
          key={label}
          className="grid gap-1 border-b border-border py-4 last:border-b-0 last:pb-0 sm:grid-cols-[10rem_minmax(0,1fr)] sm:gap-6 lg:first:pt-0"
        >
          <dt className="hud sm:pt-[7px]">{label}</dt>
          <dd>
            <p>{text}</p>
          </dd>
        </div>
      ))}
    </dl>
  );
}

function SupportMail() {
  return <a href="mailto:support@kojalytics.com">support@kojalytics.com</a>;
}
