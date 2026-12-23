import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, LifeBuoy, LockKeyhole } from "lucide-react";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import Faq, { faqJsonLd, type FaqItem } from "@/components/software/Faq";
import SectionBar from "@/components/instrument/SectionBar";
import { href, type Lang } from "@/lib/i18n";
import "./koja-mail-setup.css";

/*
 * Setting up a mailbox in Koja Mail (/support/koja-mail, /en/support/koja-mail). The visitor picks the provider and sees
 * only its steps (koja-mail-setup.css). The labels in <Key> are the ones Koja Mail 0.17 shows in a German and in an
 * English window. The providers' steps come from their own help pages, checked on 2026-12-23: Google 185833, GMX and
 * WEB.DE "POP3/IMAP einschalten", Apple 102654, Telekom "Passwort für E-Mail-Programme", Yahoo SLN15241, IONOS, STRATO.
 * When Google has approved Koja Mail, Gmail signs in on Google's page: rewrite the Gmail steps then.
 */

const pad = "px-5 md:px-10";

type Step = { title: string; text: React.ReactNode };
type Provider = { id: string; tab: string; title: string; lead: React.ReactNode; steps: Step[]; note?: React.ReactNode; servers?: boolean };

function Key({ children }: { children: React.ReactNode }) {
  return (
    <span className="border border-accent/30 bg-accent/10 px-1.5 py-0.5 text-[0.92em] font-semibold text-accent [box-decoration-break:clone]">
      {children}
    </span>
  );
}

const B = ({ children }: { children: React.ReactNode }) => <strong className="text-foreground">{children}</strong>;

/** The provider's own page, in a new tab: these steps stay open next to it. */
function Ext({ to, children }: { to: string; children: React.ReactNode }) {
  return (
    <a href={to} target="_blank" rel="noopener noreferrer" className="font-semibold text-accent underline underline-offset-[3px] hover:text-foreground">
      {children}
      <ArrowUpRight size={14} className="ml-0.5 inline align-[-1px]" aria-hidden />
    </a>
  );
}

/** The app's own "Add Account" window (Koja Mail 0.17.1), cut out of a real screenshot; loaded when its steps are shown. */
function AddWindow({ lang, alt }: { lang: Lang; alt: string }) {
  return (
    <Image
      src={`/support/koja-mail-konto-${lang}.webp`}
      alt={alt}
      width={1036}
      height={lang === "de" ? 627 : 597}
      sizes="(max-width: 480px) 90vw, 420px"
      className="mt-5 h-auto w-full max-w-[420px] rounded-[7px] border border-border-strong shadow-[0_18px_36px_-24px_rgba(14,14,16,0.45)]"
    />
  );
}

const deAdd = (address: string): Step => ({
  title: "Konto in Koja Mail hinzufügen",
  text: (
    <>
      <p>
        Klicke in Koja Mail oben links auf <Key>Datei</Key> und dann auf <Key>Konto hinzufügen</Key>. Gib deine Adresse ein, zum Beispiel{" "}
        <B>{address}</B>, und klicke auf <Key>Verbinden</Key>.
      </p>
      <AddWindow lang="de" alt="Fenster „Konto hinzufügen“ in Koja Mail mit dem Feld E-Mail-Adresse und dem Knopf Verbinden" />
    </>
  ),
});

const enAdd = (address: string): Step => ({
  title: "Add the account in Koja Mail",
  text: (
    <>
      <p>
        In Koja Mail, click <Key>File</Key> at the top left, then <Key>Add Account</Key>. Type your address, for example <B>{address}</B>, and
        click <Key>Connect</Key>.
      </p>
      <AddWindow lang="en" alt="The “Add Account” window in Koja Mail with the email address field and the Connect button" />
    </>
  ),
});

const de = {
  heroLabel: "Koja Mail einrichten",
  heroMeta: "Gmail · Outlook · GMX · WEB.DE · iCloud",
  title: (
    <>
      Dein Postfach in <span className="text-highlight">Koja Mail</span>.
    </>
  ),
  lead: "Wähle deinen Anbieter. Du siehst dann nur die Schritte, die du wirklich brauchst.",
  choose: "Bei welchem Anbieter ist deine E-Mail-Adresse?",
  providers: [
    {
      id: "gmail",
      tab: "Gmail",
      title: "Gmail einrichten",
      lead: "Google verlangt für Mail-Programme ein eigenes Passwort, das App-Passwort. Dein normales Google-Passwort funktioniert in Koja Mail nicht.",
      steps: [
        {
          title: "Bestätigung in zwei Schritten einschalten",
          text: (
            <p>
              Öffne <Ext to="https://myaccount.google.com/signinoptions/two-step-verification">die Seite bei Google</Ext> und schalte die{" "}
              <B>Bestätigung in zwei Schritten</B> ein. Ist sie schon an, geh direkt zu Schritt 2. Ohne sie bietet Google keine App-Passwörter an.
            </p>
          ),
        },
        {
          title: "App-Passwort erstellen",
          text: (
            <p>
              Öffne <Ext to="https://myaccount.google.com/apppasswords">Googles Seite „App-Passwörter“</Ext>, gib als Namen „Koja Mail“ ein und klicke
              auf <Key>Erstellen</Key>. Google zeigt dir ein <B>16-stelliges Passwort</B>, und zwar nur dieses eine Mal. Kopiere es sofort.
            </p>
          ),
        },
        deAdd("name@gmail.com"),
        {
          title: "App-Passwort einfügen",
          text: (
            <p>
              Füge das App-Passwort bei <Key>Kennwort</Key> ein und klicke auf <Key>Verbinden</Key>. Fertig, deine E-Mails werden geladen.
            </p>
          ),
        },
      ],
      note: (
        <>
          <B>Änderst du später dein Google-Passwort,</B> löscht Google alle App-Passwörter. Erstelle dann einfach ein neues. Die Anmeldung direkt auf
          der Google-Seite folgt, sobald Google Koja Mail dafür freigegeben hat.
        </>
      ),
    },
    {
      id: "outlook",
      tab: "Outlook & Hotmail",
      title: "Outlook.com, Hotmail und Microsoft 365 einrichten",
      lead: "Hier brauchst du kein App-Passwort. Du meldest dich direkt bei Microsoft an.",
      steps: [
        deAdd("name@outlook.com"),
        {
          title: "Bei Microsoft anmelden",
          text: (
            <p>
              Dein Browser öffnet die Anmeldeseite von Microsoft. Melde dich dort wie gewohnt an und stimme dem Zugriff zu. Dein Microsoft-Passwort
              gibst du nur bei Microsoft ein, nie in Koja Mail.
            </p>
          ),
        },
        {
          title: "Zurück zu Koja Mail",
          text: <p>Koja Mail verbindet sich von selbst. E-Mails, Kalender und Kontakte werden geladen.</p>,
        },
      ],
      note: (
        <>
          <B>Firmen- oder Schulkonto?</B> Meldet Microsoft, dass eine Administratorgenehmigung nötig ist, muss deine IT-Abteilung Koja Mail einmal
          freigeben. Klicke in Koja Mail auf <Key>Nachricht für meinen Administrator kopieren</Key> und schick sie deiner IT.
        </>
      ),
    },
    {
      id: "gmx",
      tab: "GMX & WEB.DE",
      title: "GMX und WEB.DE einrichten",
      lead: "GMX und WEB.DE sperren Mail-Programme zuerst. Du schaltest den Zugriff einmal im Browser frei, am besten am Computer.",
      steps: [
        {
          title: "Zugriff erlauben",
          text: (
            <>
              <p>
                Melde dich auf <Ext to="https://www.gmx.net">gmx.net</Ext> oder <Ext to="https://web.de">web.de</Ext> an. Klicke oben auf das Symbol
                mit deinen Initialen und dann auf <Key>E-Mail-Einstellungen</Key>.
              </p>
              <p>
                Unter „E-Mail empfangen“ wählst du <Key>POP3/IMAP</Key> und stellst den Schieberegler auf{" "}
                <Key>POP3- und IMAP-Zugriff erlauben</Key>. Löse zum Schluss die Sicherheitsfrage.
              </p>
            </>
          ),
        },
        deAdd("name@gmx.de"),
        {
          title: "Passwort eingeben",
          text: (
            <p>
              Gib bei <Key>Kennwort</Key> dein normales Passwort von GMX oder WEB.DE ein und klicke auf <Key>Verbinden</Key>.
            </p>
          ),
        },
      ],
      note: (
        <>
          <B>Zwei-Faktor-Authentifizierung an?</B> Dann brauchst du statt des normalen Passworts ein App-Passwort: Initialen ›{" "}
          <Key>Account verwalten</Key> › <Key>Login &amp; Sicherheit</Key> › <Key>App-Passwörter (für externe Apps)</Key> ›{" "}
          <Key>Neues App-Passwort erstellen</Key>.
        </>
      ),
    },
    {
      id: "icloud",
      tab: "iCloud",
      title: "iCloud Mail einrichten",
      lead: "Apple verlangt für Mail-Programme anderer Hersteller ein App-spezifisches Passwort. Dafür muss die Zwei-Faktor-Authentifizierung für deinen Apple Account an sein.",
      steps: [
        {
          title: "App-spezifisches Passwort erstellen",
          text: (
            <p>
              Melde dich auf <Ext to="https://account.apple.com">account.apple.com</Ext> an. Wähle unter „Anmelden und Sicherheit“ den Punkt{" "}
              <Key>App-spezifische Passwörter</Key> und dann <Key>App-spezifisches Passwort erstellen</Key>. Kopiere das Passwort.
            </p>
          ),
        },
        deAdd("name@icloud.com"),
        {
          title: "Passwort einfügen",
          text: (
            <p>
              Füge das App-spezifische Passwort bei <Key>Kennwort</Key> ein und klicke auf <Key>Verbinden</Key>. Das Passwort deines Apple Accounts
              funktioniert hier nicht.
            </p>
          ),
        },
      ],
      note: (
        <>
          <B>Änderst du später das Passwort deines Apple Accounts,</B> widerruft Apple alle App-spezifischen Passwörter. Erstelle dann ein neues.
        </>
      ),
    },
    {
      id: "t-online",
      tab: "T-Online",
      title: "T-Online einrichten",
      lead: "Die Telekom nutzt für Mail-Programme ein eigenes Passwort. Es ist nicht das Passwort, mit dem du dich im Browser anmeldest.",
      steps: [
        {
          title: "Passwort für E-Mail-Programme festlegen",
          text: (
            <p>
              Öffne das <Ext to="https://www.telekom.de/e-mail/e-mail-center">E-Mail Center der Telekom</Ext>. Klicke auf das Zahnrad, dann auf{" "}
              <Key>Alle Einstellungen anzeigen</Key> › <Key>Passwörter</Key> › <Key>Passwort für E-Mail-Programme</Key> und lege eins fest.
            </p>
          ),
        },
        deAdd("name@t-online.de"),
        {
          title: "Passwort eingeben",
          text: (
            <p>
              Gib bei <Key>Kennwort</Key> das eben festgelegte Passwort für E-Mail-Programme ein und klicke auf <Key>Verbinden</Key>.
            </p>
          ),
        },
      ],
      note: (
        <>
          <B>Im Ausland</B> lässt die Telekom Empfang und Versand nur über die Telekom Mail App oder das E-Mail Center im Browser zu.
        </>
      ),
    },
    {
      id: "yahoo",
      tab: "Yahoo & AOL",
      title: "Yahoo und AOL einrichten",
      lead: "Auch Yahoo und AOL verlangen ein App-Passwort statt deines normalen Passworts.",
      steps: [
        {
          title: "App-Passwort erstellen",
          text: (
            <p>
              Öffne die Seite „Account-Sicherheit“ bei <Ext to="https://login.yahoo.com/account/security">Yahoo</Ext> oder{" "}
              <Ext to="https://login.aol.com/account/security">AOL</Ext> und erstelle dort ein App-Passwort. Bei Yahoo findest du es unter „Externe
              Verbindungen“. Als Namen gibst du „Koja Mail“ ein.
            </p>
          ),
        },
        deAdd("name@yahoo.de"),
        {
          title: "App-Passwort einfügen",
          text: (
            <p>
              Füge das App-Passwort bei <Key>Kennwort</Key> ein und klicke auf <Key>Verbinden</Key>.
            </p>
          ),
        },
      ],
      note: (
        <>
          <B>Du siehst keinen Punkt für App-Passwörter?</B> Yahoo bietet sie nicht für jedes Konto an. Versuch es in einem Browser, in dem du schon
          mehrere Tage bei Yahoo angemeldet bist, und nicht im privaten Fenster.
        </>
      ),
    },
    {
      id: "eigene-adresse",
      tab: "Eigene Adresse (info@deinefirma.de)",
      title: "Eigene Adresse einrichten",
      lead: "Für Adressen mit eigener Domain, zum Beispiel info@deinefirma.de. Meist findet Koja Mail die Server selbst.",
      steps: [
        deAdd("info@deinefirma.de"),
        {
          title: "Passwort des Postfachs eingeben",
          text: (
            <p>
              Gib bei <Key>Kennwort</Key> das Passwort <B>dieses Postfachs</B> ein und klicke auf <Key>Verbinden</Key>. Gemeint ist nicht das Passwort
              für das Kundenkonto bei deinem Webhoster. Liegt deine Adresse bei Microsoft 365, meldest du dich stattdessen auf der Seite von Microsoft an.
            </p>
          ),
        },
        {
          title: "Nur falls nötig: Server selbst eintragen",
          text: (
            <p>
              Findet Koja Mail die Server nicht, trägst du sie selbst ein. Du findest sie in der Hilfe oder im Kundenbereich deines Webhosters, such
              dort nach „IMAP“. Der Benutzername ist meist die ganze E-Mail-Adresse.
            </p>
          ),
        },
      ],
      servers: true,
      note: (
        <>
          <B>Koja Mail fragt, ob es dein Passwort an einen anderen Server senden soll?</B> Das ist normal, wenn dein Postfach bei einem Webhoster
          liegt. Stimme nur zu, wenn du den Namen kennst, zum Beispiel ionos.de bei IONOS.
        </>
      ),
    },
  ] as Provider[],
  serverHead: ["Anbieter", "Posteingang (IMAP)", "Postausgang (SMTP)"],
  serverOther: "Andere, oft so",
  serverDomain: "deinefirma.de",
  port: "Port",
  safeTitle: "Dein Passwort bleibt auf deinem Computer",
  safe: "Koja Mail speichert es im Schlüsselbund von macOS oder in der Anmeldeinformationsverwaltung von Windows. Wir bekommen es nie zu sehen.",
  helpTitle: "Du kommst nicht weiter?",
  help: (
    <>
      Schreib uns an <B>support@kojalytics.com</B>: deinen Anbieter und die Meldung, die Koja Mail zeigt. Schick uns nie dein Passwort.
    </>
  ),
  faqLabel: "Wenn es nicht klappt",
  faqMeta: "Meldungen · Lösungen",
  faqTitle: (
    <>
      Wenn es <span className="text-highlight">nicht klappt</span>
    </>
  ),
  faq: [
    {
      q: "„Google hat das Kennwort nicht akzeptiert“",
      a: "Du hast wahrscheinlich dein normales Google-Passwort eingegeben. Koja Mail braucht das 16-stellige App-Passwort. Hat es vorher funktioniert, hast du vermutlich dein Google-Passwort geändert: Dann löscht Google alle App-Passwörter, und du erstellst ein neues.",
    },
    {
      q: "Google bietet mir keine App-Passwörter an",
      a: "Meist ist die Bestätigung in zwei Schritten noch aus. Schalte sie ein und öffne die Seite noch einmal. Keine App-Passwörter gibt es außerdem oft bei Konten von Firma, Schule oder Organisation, bei Konten mit erweiterter Sicherheit und wenn die Bestätigung in zwei Schritten nur mit Sicherheitsschlüsseln eingerichtet ist.",
    },
    {
      q: "„Der Server hat die Anmeldung abgelehnt“",
      a: "Gib das Kennwort noch einmal ein. Prüfe dann: Bei **GMX und WEB.DE** muss der Zugriff per POP3 und IMAP erlaubt sein, er schaltet sich nach längerer Pause von selbst wieder aus. Bei **T-Online** brauchst du das Passwort für E-Mail-Programme, bei **iCloud, Yahoo und AOL** ein App-Passwort. Bei einer **eigenen Adresse** zählt das Passwort des Postfachs, nicht das vom Kundenkonto.",
    },
    {
      q: "Der Server ist „nicht erreichbar“",
      a: "Prüfe zuerst deine Internetverbindung und schalte ein VPN testweise aus. Hast du die Server selbst eingetragen, vergleiche Name und Port mit den Angaben deines Anbieters. Üblich sind 993 für den Posteingang und 465 oder 587 für den Postausgang.",
    },
    {
      q: "Koja Mail meldet ein Problem mit dem Zertifikat",
      a: "Prüfe, ob Datum und Uhrzeit deines Computers stimmen und ob der Servername genau so geschrieben ist, wie dein Anbieter ihn angibt. Bleibt die Meldung, frag deinen Anbieter. Vertraue dem Zertifikat nur, wenn er dir bestätigt, dass es seines ist.",
    },
    {
      q: "Bei Outlook oder Hotmail öffnet sich kein Browser",
      a: "Prüfe, ob ein Standardbrowser festgelegt ist. Unter Windows findest du das unter Einstellungen › Apps › Standard-Apps. Klicke danach in Koja Mail auf „Seite erneut öffnen“.",
    },
    {
      q: "Mein Mac fragt ständig nach dem Passwort für den Schlüsselbund",
      a: "Gib das Passwort ein, mit dem du deinen Mac entsperrst, und klicke auf **„Immer erlauben“** statt auf „Erlauben“. Danach fragt macOS nicht mehr jedes Mal nach.",
    },
    {
      q: "Kann ich ein POP-Postfach einrichten?",
      a: "Noch nicht. Fast jeder Anbieter hat aber auch IMAP, und das ist die bessere Wahl: Deine E-Mails bleiben auf dem Server und sind auf allen Geräten gleich.",
    },
  ] as FaqItem[],
  appLink: "Mehr über Koja Mail",
  overview: "Zur Hilfe-Übersicht",
};

const en: typeof de = {
  heroLabel: "Set up Koja Mail",
  heroMeta: "Gmail · Outlook · iCloud · Yahoo · GMX",
  title: (
    <>
      Your mailbox in <span className="text-highlight">Koja Mail</span>.
    </>
  ),
  lead: "Choose your provider. You'll only see the steps you really need.",
  choose: "Who provides your email address?",
  providers: [
    {
      id: "gmail",
      tab: "Gmail",
      title: "Set up Gmail",
      lead: "Google wants a separate password for mail programs, called an app password. Your normal Google password doesn't work in Koja Mail.",
      steps: [
        {
          title: "Turn on 2-Step Verification",
          text: (
            <p>
              Open <Ext to="https://myaccount.google.com/signinoptions/two-step-verification">the page at Google</Ext> and turn on{" "}
              <B>2-Step Verification</B>. If it&apos;s already on, go straight to step 2. Without it, Google doesn&apos;t offer app passwords.
            </p>
          ),
        },
        {
          title: "Create an app password",
          text: (
            <p>
              Open <Ext to="https://myaccount.google.com/apppasswords">Google&apos;s “App passwords” page</Ext>, type “Koja Mail” as the name and click{" "}
              <Key>Create</Key>. Google shows you a <B>16-digit password</B>, and only this once. Copy it right away.
            </p>
          ),
        },
        enAdd("name@gmail.com"),
        {
          title: "Paste the app password",
          text: (
            <p>
              Paste the app password under <Key>Password</Key> and click <Key>Connect</Key>. That&apos;s it, your mail is downloading.
            </p>
          ),
        },
      ],
      note: (
        <>
          <B>If you change your Google password later,</B> Google deletes all app passwords. Simply create a new one then. Signing in directly on
          Google&apos;s page will follow as soon as Google has approved Koja Mail for it.
        </>
      ),
    },
    {
      id: "outlook",
      tab: "Outlook & Hotmail",
      title: "Set up Outlook.com, Hotmail and Microsoft 365",
      lead: "You don't need an app password here. You sign in directly with Microsoft.",
      steps: [
        enAdd("name@outlook.com"),
        {
          title: "Sign in with Microsoft",
          text: (
            <p>
              Your browser opens Microsoft&apos;s sign-in page. Sign in there as usual and allow the access. You only type your Microsoft password at
              Microsoft, never in Koja Mail.
            </p>
          ),
        },
        {
          title: "Back to Koja Mail",
          text: <p>Koja Mail connects by itself. Your mail, calendar and contacts are downloaded.</p>,
        },
      ],
      note: (
        <>
          <B>Work or school account?</B> If Microsoft says an administrator has to approve this, your IT team needs to approve Koja Mail once. In Koja
          Mail, click <Key>Copy a message for my administrator</Key> and send it to your IT team.
        </>
      ),
    },
    {
      id: "gmx",
      tab: "GMX & WEB.DE",
      title: "Set up GMX and WEB.DE",
      lead: "GMX and WEB.DE block mail programs at first. You allow the access once in your browser, best on a computer. The labels below are the ones of the German sites.",
      steps: [
        {
          title: "Allow the access",
          text: (
            <>
              <p>
                Sign in at <Ext to="https://www.gmx.net">gmx.net</Ext> or <Ext to="https://web.de">web.de</Ext>. At the top, click the symbol with
                your initials, then <Key>E-Mail-Einstellungen</Key>.
              </p>
              <p>
                Under “E-Mail empfangen”, choose <Key>POP3/IMAP</Key> and set the slider to <Key>POP3- und IMAP-Zugriff erlauben</Key>. Then solve the
                security question.
              </p>
            </>
          ),
        },
        enAdd("name@gmx.net"),
        {
          title: "Type your password",
          text: (
            <p>
              Type your normal GMX or WEB.DE password under <Key>Password</Key> and click <Key>Connect</Key>.
            </p>
          ),
        },
      ],
      note: (
        <>
          <B>Two-factor authentication on?</B> Then you need an app password instead of your normal one: initials › <Key>Account verwalten</Key> ›{" "}
          <Key>Login &amp; Sicherheit</Key> › <Key>App-Passwörter (für externe Apps)</Key> › <Key>Neues App-Passwort erstellen</Key>.
        </>
      ),
    },
    {
      id: "icloud",
      tab: "iCloud",
      title: "Set up iCloud Mail",
      lead: "Apple wants an app-specific password for mail programs from other companies. Two-factor authentication must be on for your Apple Account.",
      steps: [
        {
          title: "Create an app-specific password",
          text: (
            <p>
              Sign in at <Ext to="https://account.apple.com">account.apple.com</Ext>. In the “Sign-In and Security” section, choose{" "}
              <Key>App-Specific Passwords</Key> and generate a new one. Copy the password.
            </p>
          ),
        },
        enAdd("name@icloud.com"),
        {
          title: "Paste the password",
          text: (
            <p>
              Paste the app-specific password under <Key>Password</Key> and click <Key>Connect</Key>. The password of your Apple Account doesn&apos;t
              work here.
            </p>
          ),
        },
      ],
      note: (
        <>
          <B>If you change your Apple Account password later,</B> Apple revokes all app-specific passwords. Create a new one then.
        </>
      ),
    },
    {
      id: "t-online",
      tab: "T-Online",
      title: "Set up T-Online",
      lead: "Deutsche Telekom uses a separate password for mail programs. It isn't the one you sign in with in your browser. The labels below are the ones of the German site.",
      steps: [
        {
          title: "Set the password for mail programs",
          text: (
            <p>
              Open <Ext to="https://www.telekom.de/e-mail/e-mail-center">Telekom&apos;s E-Mail Center</Ext>. Click the gear, then{" "}
              <Key>Alle Einstellungen anzeigen</Key> › <Key>Passwörter</Key> › <Key>Passwort für E-Mail-Programme</Key> and set one.
            </p>
          ),
        },
        enAdd("name@t-online.de"),
        {
          title: "Type the password",
          text: (
            <p>
              Type the password for mail programs you have just set under <Key>Password</Key> and click <Key>Connect</Key>.
            </p>
          ),
        },
      ],
      note: (
        <>
          <B>Outside Germany,</B> Telekom only lets you receive and send mail through its own Telekom Mail app or the E-Mail Center in your browser.
        </>
      ),
    },
    {
      id: "yahoo",
      tab: "Yahoo & AOL",
      title: "Set up Yahoo and AOL",
      lead: "Yahoo and AOL also want an app password instead of your normal password.",
      steps: [
        {
          title: "Create an app password",
          text: (
            <p>
              Open the “Account Security” page at <Ext to="https://login.yahoo.com/account/security">Yahoo</Ext> or{" "}
              <Ext to="https://login.aol.com/account/security">AOL</Ext> and create an app password there. At Yahoo, you&apos;ll find it under “External
              connections”. Type “Koja Mail” as the name.
            </p>
          ),
        },
        enAdd("name@yahoo.com"),
        {
          title: "Paste the app password",
          text: (
            <p>
              Paste the app password under <Key>Password</Key> and click <Key>Connect</Key>.
            </p>
          ),
        },
      ],
      note: (
        <>
          <B>You don&apos;t see an option for app passwords?</B> Yahoo doesn&apos;t offer them for every account. Try a browser you&apos;ve been signed
          in to Yahoo with for several days, and not a private window.
        </>
      ),
    },
    {
      id: "own-address",
      tab: "Your own address (info@yourcompany.com)",
      title: "Set up your own address",
      lead: "For addresses at your own domain, for example info@yourcompany.com. Koja Mail usually finds the servers by itself.",
      steps: [
        enAdd("info@yourcompany.com"),
        {
          title: "Type the mailbox password",
          text: (
            <p>
              Type the password of <B>this mailbox</B> under <Key>Password</Key> and click <Key>Connect</Key>. This isn&apos;t the password of your
              customer account at your web host. If your address is with Microsoft 365, you sign in on Microsoft&apos;s page instead.
            </p>
          ),
        },
        {
          title: "Only if needed: type the servers yourself",
          text: (
            <p>
              If Koja Mail doesn&apos;t find the servers, you type them yourself. You&apos;ll find them in your web host&apos;s help or customer area:
              search for “IMAP” there. The user name is usually the whole email address.
            </p>
          ),
        },
      ],
      servers: true,
      note: (
        <>
          <B>Koja Mail asks whether to send your password to another server?</B> That&apos;s normal when your mailbox is with a web host. Only agree
          if you know the name, for example ionos.de at IONOS.
        </>
      ),
    },
  ],
  serverHead: ["Provider", "Incoming mail (IMAP)", "Outgoing mail (SMTP)"],
  serverOther: "Others, often like this",
  serverDomain: "yourcompany.com",
  port: "Port",
  safeTitle: "Your password stays on your computer",
  safe: "Koja Mail keeps it in the macOS keychain or in Windows Credential Manager. We never get to see it.",
  helpTitle: "Stuck?",
  help: (
    <>
      Write to <B>support@kojalytics.com</B> with your provider and the message Koja Mail shows. Never send us your password.
    </>
  ),
  faqLabel: "If it doesn't work",
  faqMeta: "Messages · Solutions",
  faqTitle: (
    <>
      If it <span className="text-highlight">doesn&apos;t work</span>
    </>
  ),
  faq: [
    {
      q: "“Google didn't accept the password”",
      a: "You probably typed your normal Google password. Koja Mail needs the 16-digit app password. If it worked before, you have probably changed your Google password: Google then deletes all app passwords, and you create a new one.",
    },
    {
      q: "Google doesn't offer me app passwords",
      a: "Usually 2-Step Verification is still off. Turn it on and open the page again. App passwords are also often missing for work, school or organization accounts, for accounts with Advanced Protection and if 2-Step Verification is set up only for security keys.",
    },
    {
      q: "The server refuses the sign-in",
      a: "Type the password again. Then check: with **GMX and WEB.DE**, access over POP3 and IMAP must be allowed, and it turns itself off again after a long break. With **T-Online** you need the password for mail programs, with **iCloud, Yahoo and AOL** an app password. With **your own address**, it's the password of the mailbox that counts, not the one of your customer account.",
    },
    {
      q: "The server can't be reached",
      a: "First check your internet connection and turn off a VPN as a test. If you typed the servers yourself, compare the name and port with what your provider says. Usual ports are 993 for incoming mail and 465 or 587 for outgoing mail.",
    },
    {
      q: "Koja Mail reports a problem with the certificate",
      a: "Check that your computer's date and time are right and that the server name is spelled exactly as your provider gives it. If the message stays, ask your provider. Only trust the certificate if they confirm that it's theirs.",
    },
    {
      q: "No browser opens for Outlook or Hotmail",
      a: "Check that a default browser is set. On Windows, you'll find this under Settings › Apps › Default apps. Then click “Open the page again” in Koja Mail.",
    },
    {
      q: "My Mac keeps asking for the keychain password",
      a: "Type the password you unlock your Mac with and click **“Always Allow”** instead of “Allow”. After that, macOS no longer asks every time.",
    },
    {
      q: "Can I set up a POP mailbox?",
      a: "Not yet. But almost every provider also has IMAP, and that's the better choice: your mail stays on the server and is the same on all your devices.",
    },
  ],
  appLink: "More about Koja Mail",
  overview: "Back to help & support",
};

const T = { de, en };

/** Checked on the hosts' own help pages, 2026-12-23. */
const SERVERS = [
  { name: "IONOS", imap: "imap.ionos.de", smtp: "smtp.ionos.de" },
  { name: "STRATO", imap: "imap.strato.de", smtp: "smtp.strato.de" },
];

export default function KojaMailSetupView({ lang }: { lang: Lang }) {
  const t = T[lang];
  const servers = [
    ...SERVERS.map((s) => ({ ...s, smtpPort: "465" })),
    { name: t.serverOther, imap: `imap.${t.serverDomain}`, smtp: `smtp.${t.serverDomain}`, smtpPort: "465 / 587" },
  ];
  return (
    <>
      <Navigation />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd(t.faq)) }} />
      <main className="pt-12">
        <section className="rail km">
          <SectionBar index="01" label={t.heroLabel} meta={t.heroMeta} />
          <div className={`pb-10 pt-12 md:pb-12 md:pt-16 ${pad}`}>
            <h1 className="display max-w-4xl text-[clamp(2.1rem,5.4vw,4.6rem)]">{t.title}</h1>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-muted">{t.lead}</p>
          </div>

          <nav className={`border-t border-border bg-surface py-6 ${pad}`} aria-label={t.choose}>
            <p className="mb-4 text-lg font-semibold">{t.choose}</p>
            <div className="km-tabs">
              {t.providers.map((p) => (
                <a key={p.id} href={`#${p.id}`} className="km-tab">
                  {p.tab}
                </a>
              ))}
            </div>
          </nav>

          <div className="border-t border-border">
            {t.providers.map((p) => (
              <article key={p.id} id={p.id} className="km-panel" aria-labelledby={`${p.id}-title`}>
                <div className={`py-10 md:py-12 ${pad}`}>
                  <h2 id={`${p.id}-title`} className="display text-[clamp(1.7rem,3.4vw,2.8rem)]">
                    {p.title}
                  </h2>
                  <p className="mt-4 max-w-2xl leading-relaxed text-muted">{p.lead}</p>
                </div>
                <ol className="divide-y divide-border border-t border-border">
                  {p.steps.map((s, i) => (
                    <li key={s.title} className="grid gap-4 p-5 sm:grid-cols-[3rem_1fr] md:p-8 md:pl-10">
                      <span className="flex size-10 items-center justify-center bg-accent text-base font-bold text-accent-ink" aria-hidden>
                        {i + 1}
                      </span>
                      <div className="min-w-0 max-w-3xl space-y-3 leading-[1.8] text-muted">
                        <h3 className="text-xl font-semibold leading-snug text-foreground">{s.title}</h3>
                        {s.text}
                        {p.servers && i === p.steps.length - 1 && (
                          <div className="overflow-x-auto">
                            <table className="w-full min-w-[34rem] border-collapse text-left text-[15px] leading-normal">
                              <thead>
                                <tr className="border-b border-border-strong text-foreground">
                                  {t.serverHead.map((h) => (
                                    <th key={h} scope="col" className="py-2.5 pr-4 font-semibold">
                                      {h}
                                    </th>
                                  ))}
                                </tr>
                              </thead>
                              <tbody>
                                {servers.map((s) => (
                                  <tr key={s.name} className="border-b border-border">
                                    <th scope="row" className="py-2.5 pr-4 font-semibold text-foreground">
                                      {s.name}
                                    </th>
                                    <td className="py-2.5 pr-4">
                                      {s.imap}, {t.port} 993
                                    </td>
                                    <td className="py-2.5 pr-4">
                                      {s.smtp}, {t.port} {s.smtpPort}
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        )}
                      </div>
                    </li>
                  ))}
                </ol>
                {p.note && (
                  <div className={`border-t border-border bg-surface py-6 ${pad}`}>
                    <p className="max-w-4xl leading-[1.8] text-muted">{p.note}</p>
                  </div>
                )}
              </article>
            ))}
          </div>

          <div className="cells border-t border-border md:grid-cols-2">
            <div className="flex items-start gap-4 p-6 md:p-8 md:pl-10">
              <span className="icon-box shrink-0">
                <LockKeyhole size={18} aria-hidden />
              </span>
              <div className="min-w-0">
                <h2 className="font-semibold">{t.safeTitle}</h2>
                <p className="mt-2 leading-relaxed text-muted">{t.safe}</p>
              </div>
            </div>
            <div className="flex items-start gap-4 p-6 md:p-8">
              <span className="icon-box shrink-0">
                <LifeBuoy size={18} aria-hidden />
              </span>
              <div className="min-w-0">
                <h2 className="font-semibold">{t.helpTitle}</h2>
                <p className="mt-2 leading-relaxed text-muted">{t.help}</p>
              </div>
            </div>
          </div>
        </section>

        <section className="rail crosshairs">
          <SectionBar index="02" label={t.faqLabel} meta={t.faqMeta} />
          <div className={`grid gap-10 py-14 md:py-20 lg:grid-cols-[0.8fr_1.2fr] ${pad}`}>
            <div>
              <h2 className="display text-[clamp(2rem,4.2vw,3.6rem)]">{t.faqTitle}</h2>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link href={href(lang, "/software/mail-koja")} className="btn-outline">
                  {t.appLink}
                </Link>
                <Link href={href(lang, "/support")} className="btn-outline">
                  {t.overview}
                </Link>
              </div>
            </div>
            <Faq items={t.faq} />
          </div>
        </section>
      </main>
      <Footer lang={lang} />
    </>
  );
}
