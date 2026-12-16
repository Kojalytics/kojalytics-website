import type { FaqItem } from "@/components/software/Faq";
import { PLANS } from "@/lib/pricing";
import type { Lang } from "@/lib/i18n";
import { localizeAll, type Currency } from "@/lib/currency";
import type { PriceSettings } from "@/lib/price-settings";

// Answers that hold for both offers: the Koja Office pages and the Digistore24 partner page (both one-time only since December 2026).
const replaces: FaqItem = {
  q: "Ersetzen die Koja-Apps Adobe Creative Cloud oder Microsoft Office?",
  a: "Für viele alltägliche Aufgaben ja. Die Koja-Apps folgen den Arbeitsweisen, die du kennst, und öffnen gängige Dateien wie .docx, .xlsx, .pptx und .psd. Nicht jede Profi-Funktion der großen Programme ist enthalten. Die Apps werden laufend weiterentwickelt, Updates und neue Funktionen bekommst du kostenlos. Teste sie kostenlos mit deinen eigenen Dateien, bevor du zahlst.",
};

const updates: FaqItem = {
  q: "Sind Updates und neue Funktionen inklusive?",
  a: "Ja. Die Koja-Apps werden laufend weiterentwickelt. Updates und neue Funktionen bekommst du automatisch und kostenlos über den Kojalytics Launcher. Kojalytics entwickelt, prüft und signiert die Apps und beantwortet deine Fragen per E-Mail, als echtes Studio aus Deutschland.",
};

const account: FaqItem = {
  q: "Brauche ich ein Konto oder Internet?",
  a: "Kein Konto. Die Apps laufen direkt auf deinem Computer und funktionieren offline. Internet brauchst du nur für den Download und zum Aktivieren deiner Lizenz.",
};

const data: FaqItem = {
  q: "Sind meine Daten sicher?",
  a: "Deine Dateien bleiben auf deinem Computer. Die Apps laden deine Arbeit nirgendwo hoch, und unsere Website setzt Tracking-Cookies nur mit deiner Einwilligung.",
};

const german: FaqItem = {
  q: "Sind die Apps auf Deutsch?",
  a: "Teilweise. Koja Write, Koja PDF, Koja Vector und Koja RAW gibt es mit deutscher Oberfläche. Bei Koja Tables, Koja CAD und Koja Interface ist sie teilweise übersetzt, bei Koja Motion sind die Effektparameter größtenteils englisch. Koja Photo, Koja Present und Koja Audio sind englisch beschriftet. Prüf kostenlos im Browser, ob dich das stört.",
};

const APP_LIST =
  "Bildbearbeitung, Fotobibliothek mit RAW-Entwicklung, Vektorgrafik, Layout, Interface-Design, Videoschnitt, Motion Graphics, Audio, Textverarbeitung, Tabellen, Präsentationen, E-Mail, PDF und CAD";

export const SOFTWARE_FAQ: FaqItem[] = [
  {
    q: "Was bekomme ich für 49 € einmalig?",
    a: `Alle 14 Koja-Apps für Mac und Windows: ${APP_LIST}. Du zahlst einmal und nutzt die Apps ohne Ablaufdatum auf bis zu 3 Geräten, Mac und Windows-PC gemischt. Updates bekommst du kostenlos über den Kojalytics Launcher.`,
  },
  {
    q: "Kann ich die Apps vor dem Kauf testen?",
    a: "Ja, kostenlos im Browser: Unter [Im Browser testen](/web) öffnest du 11 der 14 Apps direkt auf unserer Website, ohne Installation, ohne Konto und ohne Zahlungsdaten, gern mit deinen eigenen Dateien. Passt alles, kaufst du direkt für 49 € einmalig, ohne Abo. Koja Video, Koja Motion und Koja RAW laufen nur auf dem Computer. Für jeden Kauf gilt das 14-tägige Widerrufsrecht.",
  },
  {
    q: "Ist das ein Abo? Muss ich etwas kündigen?",
    a: "Nein. Koja Office ist ein Einmalkauf: Du zahlst einmal 49 €, es verlängert sich nichts und du musst nichts kündigen. Hast du noch ein Monatsabo aus der Zeit vor Dezember 2026, kündigst du es jederzeit online unter [Verträge hier kündigen](/kuendigen), ohne Gebühr. Es läuft bis zum Ende des bereits bezahlten Monats.",
  },
  replaces,
  {
    q: "Auf welchen Computern laufen die Apps?",
    a: "Auf dem Mac und unter Windows: Die Koja-Apps gibt es für macOS (Apple-Chip und Intel) und für Windows 10 und 11 (64-Bit), nicht für iPad, iPhone oder Android. Zum Ausprobieren laufen 11 der Apps auch im Browser, ohne Installation. Eine Lizenz gilt für bis zu 3 Geräte, Mac und Windows-PC gemischt.",
  },
  updates,
  account,
  data,
  german,
];

/** The Digistore24 partner page (/software/partner) sells only the one-time license: no subscription in any answer. */
export const PARTNER_FAQ: FaqItem[] = [
  {
    q: `Was bekomme ich für ${PLANS.lifetime.label}?`,
    a: `Alle 14 Koja-Apps für Mac und Windows: ${APP_LIST}. Updates bekommst du über den Kojalytics Launcher, und du nutzt die Apps auf bis zu 3 Geräten, Mac und Windows-PC gemischt.`,
  },
  {
    q: "Ist das ein Abo?",
    a: `Nein. Du zahlst einmal ${PLANS.lifetime.label}. Es verlängert sich nichts, und du musst nichts kündigen.`,
  },
  {
    q: "Wie läuft die Bestellung ab?",
    a: "Du bestellst und bezahlst sicher über Digistore24, zum Beispiel per PayPal, Kreditkarte, SEPA-Lastschrift oder Klarna. Deinen Lizenzschlüssel bekommst du sofort per E-Mail. Im Kojalytics Launcher fügst du ihn unter Einstellungen › Lizenz ein und klickst auf „Aktivieren“.",
  },
  {
    q: "Kann ich die Apps vor dem Kauf testen?",
    a: `Ja, kostenlos im Browser: Unter [Im Browser testen](/web) öffnest du 11 der 14 Apps direkt auf unserer Website, ohne Installation, ohne Konto und ohne Zahlungsdaten, gern mit deinen eigenen Dateien. Überzeugen sie dich, kaufst du die Lizenz für ${PLANS.lifetime.label} einmalig. Koja Video, Koja Motion und Koja RAW laufen nur auf dem Computer.`,
  },
  replaces,
  {
    q: "Auf welchen Computern laufen die Apps?",
    a: "Auf dem Mac und unter Windows: Die Koja-Apps gibt es für macOS (Apple-Chip und Intel) und für Windows 10 und 11 (64-Bit), nicht für iPad, iPhone oder Android. Zum Ausprobieren laufen 11 der Apps auch im Browser, ohne Installation. Eine Lizenz gilt für bis zu 3 Geräte, Mac und Windows-PC gemischt.",
  },
  updates,
  account,
  data,
  german,
];

/** The English answers of the Koja Office pages (SOFTWARE_FAQ in English). */
const SOFTWARE_FAQ_EN: FaqItem[] = [
  {
    q: "What do I get for €49 once?",
    a: "All 14 Koja apps for Mac and Windows: photo editing, a photo library with RAW development, vector graphics, layout, interface design, video editing, motion graphics, audio, word processing, spreadsheets, presentations, email, PDF and CAD. You pay once and use the apps with no expiry date on up to 3 devices, Mac and Windows PCs mixed. Updates are free through the Kojalytics Launcher.",
  },
  {
    q: "Can I try the apps before I buy?",
    a: "Yes, free in your browser: at [Try in your browser](/en/web) you open 11 of the 14 apps right on our website, with no installation, no account and no payment details, also with your own files. If everything fits, buy directly for €49 once, no subscription. Koja Video, Koja Motion and Koja RAW run only on the computer. Every purchase comes with a 14-day right of withdrawal.",
  },
  {
    q: "Is it a subscription? Do I have to cancel anything?",
    a: "No. Koja Office is a one-time purchase: you pay €49 once, nothing renews and there's nothing to cancel. If you still have a monthly subscription from before December 2026, cancel it online any time at [Cancel contracts here](/en/cancel), with no fee. It runs until the end of the month you have already paid for.",
  },
  {
    q: "Do the Koja apps replace Adobe Creative Cloud or Microsoft Office?",
    a: "For many everyday tasks, yes. The Koja apps follow the ways of working you know and open common files such as .docx, .xlsx, .pptx and .psd. Not every professional feature of the big programs is included. The apps are under active development, and you get updates and new features for free. Try them for free with your own files before you pay.",
  },
  {
    q: "Which computers do the apps run on?",
    a: "On Mac and Windows: the Koja apps are available for macOS (Apple silicon and Intel) and for Windows 10 and 11 (64-bit), not for iPad, iPhone or Android. To try them, 11 of the apps also run in your browser, without installing. A license covers up to 3 devices, Mac and Windows PCs mixed.",
  },
  {
    q: "Are updates and new features included?",
    a: "Yes. The Koja apps are under active development. You get updates and new features automatically and for free through the Kojalytics Launcher. Kojalytics develops, tests and signs the apps and answers your questions by email, as a real studio from Germany.",
  },
  {
    q: "Do I need an account or the internet?",
    a: "No account. The apps run directly on your computer and work offline. You only need the internet to download them and to activate your license.",
  },
  {
    q: "Is my data safe?",
    a: "Your files stay on your computer. The apps don't upload your work anywhere, and our website only sets tracking cookies with your consent.",
  },
  {
    q: "Which language are the apps in?",
    a: "The apps are built in English, so their interface is English. Some also have translations, for example Koja Write, Koja PDF, Koja Vector and Koja RAW in German. Check for free in your browser whether everything is clear to you.",
  },
];

/** The FAQ of the Koja Office pages in a language, with the prices in the visitor's currency. */
export const softwareFaq = (lang: Lang, cur: Currency, prices: PriceSettings): FaqItem[] =>
  localizeAll(lang === "de" ? SOFTWARE_FAQ : SOFTWARE_FAQ_EN, lang, cur, prices);

/**
 * The one-time purchase and the order on this site (Stripe), for /fragen: the partner page's first two answers, and the
 * order as the thank-you page, the license email and /nach-dem-kauf describe it.
 */
const PURCHASE_FAQ: FaqItem[] = [
  PARTNER_FAQ[0],
  { ...PARTNER_FAQ[1], q: "Ist der Einmalkauf ein Abo?" },
  {
    q: "Wie läuft die Bestellung ab?",
    a: "Du bezahlst sicher über Stripe, mit Karte, PayPal oder Klarna. Direkt danach zeigt dir die Danke-Seite deinen Lizenzschlüssel, zusätzlich kommt er per E-Mail. Im Kojalytics Launcher fügst du ihn unter Einstellungen › Lizenz ein und klickst auf „Aktivieren“. [Alle Schritte im Überblick](/nach-dem-kauf)",
  },
];

const PURCHASE_FAQ_EN: FaqItem[] = [
  {
    q: "What do I get for €49 once?",
    a: "All 14 Koja apps for Mac and Windows: photo editing, a photo library with RAW development, vector graphics, layout, interface design, video editing, motion graphics, audio, word processing, spreadsheets, presentations, email, PDF and CAD. Updates arrive through the Kojalytics Launcher, and you use the apps on up to 3 devices, any mix of Mac and Windows PC.",
  },
  {
    q: "Is the one-time purchase a subscription?",
    a: "No. You pay €49 once. Nothing renews and there's nothing to cancel.",
  },
  {
    q: "How does ordering work?",
    a: "You pay securely through Stripe, by card, PayPal or Klarna. Right after that, the thank-you page shows your license key, and it also arrives by email. In the Kojalytics Launcher, paste it under Settings › License and click “Activate”. [All steps at a glance](/en/after-purchase)",
  },
];

/** The questions about the one-time purchase and the order, with the prices in the visitor's currency. */
export const purchaseFaq = (lang: Lang, cur: Currency, prices: PriceSettings): FaqItem[] =>
  localizeAll(lang === "de" ? PURCHASE_FAQ : PURCHASE_FAQ_EN, lang, cur, prices);
