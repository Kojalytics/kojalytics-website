import { currencyFor } from '@/lib/currency';
import { href, type Lang } from '@/lib/i18n';
import { FAINT, GREEN, HUD, INK, LINE, MUTED, SANS, SITE, SURFACE, TABLE, button, link } from '@/lib/license-email';
import { DOWNLOAD_PATH, DOWNLOAD_PATH_WINDOWS, TRIAL_DAYS, planText, textPrices } from '@/lib/pricing';
import type { PriceSettings } from '@/lib/price-settings';

/**
 * The email with the download links that a visitor sends to their own address (/api/send-link: phones can't install
 * the apps), and its one reminder a day later. In the look of the licence email, with the same content as plain text.
 *
 * The reminder is scheduled when the link is requested, so it also reaches people who have bought in the meantime.
 * Both emails therefore say what applies to buyers, and name the prices as an option, not as something that follows:
 * nothing is charged after the trial. Prices are the visitor's (dollars on the English pages) and the current ones.
 */
const SUPPORT = 'support@kojalytics.com';

const de = {
  subject: 'Dein Link zu den Koja-Apps',
  reminderSubject: 'Erinnerung: Koja-Apps am Computer laden',
  hud: 'Dein Download-Link',
  reminderHud: 'Erinnerung',
  title: 'Dein Link zu den Koja-Apps.',
  first: 'Öffne diese E-Mail an deinem Computer und lade den Kojalytics Launcher. Er installiert die 13 Koja-Apps.',
  again: 'Hier ist noch einmal dein Link. Öffne diese E-Mail an deinem Computer und lade den Kojalytics Launcher.',
  mac: 'Für Mac laden',
  windows: 'Für Windows laden',
  wizard: null as string | null,
  warning: 'Windows warnt beim Installieren?',
  warningLink: 'So geht es weiter',
  newTitle: 'Noch nicht gekauft?',
  newText: (once: string, monthly: string) =>
    `Du testest alle Apps ${TRIAL_DAYS} Tage kostenlos. Wir fragen keine Zahlungsdaten ab und buchen nichts automatisch ab. Willst du danach weitermachen, kostet es einmalig ${once} oder ${monthly} im Monat.`,
  boughtTitle: 'Schon gekauft?',
  boughtText: 'Trag im Launcher den Lizenzschlüssel aus deiner Kauf-E-Mail ein. Damit ist alles bezahlt, es kommt nichts dazu.',
  overview: 'Alle Apps im Überblick',
  remindNote: `Morgen schicken wir dir wie gewünscht eine Erinnerung. Willst du sie nicht mehr, schreib an ${SUPPORT}.`,
  requested: 'Du hast diese E-Mail auf kojalytics.com angefordert. Wenn du das nicht warst, ignoriere sie einfach.',
  onlyReminder: 'Du hast diese Erinnerung gestern auf kojalytics.com angefordert. Es ist die einzige, danach schreiben wir dir nicht mehr.',
  imprint: 'Impressum',
};

const en: typeof de = {
  subject: 'Your link to the Koja apps',
  reminderSubject: 'Reminder: download the Koja apps on your computer',
  hud: 'Your download link',
  reminderHud: 'Reminder',
  title: 'Your link to the Koja apps.',
  first: 'Open this email on your computer and download the Kojalytics Launcher. It installs the 13 Koja apps.',
  again: "Here's your link once more. Open this email on your computer and download the Kojalytics Launcher.",
  mac: 'Download for Mac',
  windows: 'Download for Windows',
  // The Windows setup wizard is built in German only (the launcher's packaging/windows); the launcher itself follows
  // the system language. Remove this line once the wizard comes in English.
  wizard:
    'The Windows setup wizard is in German for now: click Weiter, Weiter, Installieren and Fertig stellen. The launcher and the apps then follow your system language, so they are in English on an English PC.',
  warning: 'Windows shows a warning when you install?',
  warningLink: "Here's what to do",
  newTitle: "Haven't bought yet?",
  newText: (once: string, monthly: string) =>
    `You try all apps free for ${TRIAL_DAYS} days. We don't ask for payment details and nothing is charged automatically. If you want to carry on afterwards, it's ${once} one-time or ${monthly} a month.`,
  boughtTitle: 'Already bought?',
  boughtText: 'Enter the license key from your purchase email in the launcher. Everything is paid with that; nothing is added.',
  overview: 'All apps at a glance',
  remindNote: `As requested, we'll send you a reminder tomorrow. If you don't want it any more, write to ${SUPPORT}.`,
  requested: "You requested this email on kojalytics.com. If that wasn't you, just ignore it.",
  onlyReminder: "You requested this reminder yesterday on kojalytics.com. It's the only one; we won't email you again after this.",
  imprint: 'Imprint',
};

/** `reminder`: the email a day later. `remind`: the first email announces that reminder. */
export function linkEmail(o: { lang: Lang; prices: PriceSettings; reminder?: boolean; remind?: boolean; now?: number }): { subject: string; html: string; text: string } {
  const t = o.lang === 'de' ? de : en;
  const cur = currencyFor(o.lang);
  const prices = textPrices(o.prices, o.now);
  const once = planText('lifetime', o.lang, cur, prices).label;
  const monthly = planText('monthly', o.lang, cur, prices).label;
  const subject = o.reminder ? t.reminderSubject : t.subject;
  const intro = o.reminder ? t.again : t.first;
  const guide = `${SITE}${href(o.lang, '/support/windows-installation')}`;
  const overview = `${SITE}${href(o.lang, o.lang === 'de' ? '/software' : '/')}`;
  const notes = o.reminder ? [t.onlyReminder] : [...(o.remind ? [t.remindNote] : []), t.requested];
  const block = (title: string, body: string) => `<tr><td style="padding:16px 20px;border-bottom:1px solid ${LINE};">
<p style="margin:0;font-size:15px;line-height:1.4;font-weight:700;color:${INK};">${title}</p>
<p style="margin:5px 0 0 0;font-size:14px;line-height:1.6;color:${MUTED};">${body}</p>
</td></tr>`;

  const html = `<!doctype html>
<html lang="${o.lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="x-apple-disable-message-reformatting">
<meta name="color-scheme" content="light">
<meta name="supported-color-schemes" content="light">
<title>${subject}</title>
<style>
body{margin:0;padding:0;-webkit-text-size-adjust:100%;}
a[x-apple-data-detectors]{color:inherit!important;text-decoration:none!important;}
@media (max-width:540px){
.px{padding-left:20px!important;padding-right:20px!important;}
.h1{font-size:26px!important;}
.stack{display:block!important;width:100%!important;padding-left:0!important;padding-right:0!important;}
.stack-gap{padding-bottom:10px!important;}
}
</style>
</head>
<body style="margin:0;padding:0;background-color:${SURFACE};">
<div style="display:none;max-height:0;overflow:hidden;mso-hide:all;">${intro}</div>
<table ${TABLE} width="100%" bgcolor="${SURFACE}" style="background-color:${SURFACE};">
<tr><td align="center" style="padding:28px 12px 32px 12px;">

<table ${TABLE} width="600" style="width:100%;max-width:600px;background-color:#ffffff;border:1px solid ${LINE};font-family:${SANS};color:${INK};">

<tr><td class="px" style="padding:20px 32px;border-bottom:1px solid ${LINE};">
<table ${TABLE}><tr>
<td valign="middle" width="32" style="width:32px;">
<table ${TABLE}><tr><td width="32" height="32" align="center" valign="middle" bgcolor="${INK}" style="width:32px;height:32px;background-color:${INK};font-family:${SANS};font-size:19px;font-weight:800;color:#ffffff;">K</td></tr></table>
</td>
<td valign="middle" style="padding-left:10px;font-size:19px;font-weight:800;letter-spacing:-0.3px;color:${INK};">Kojalytics</td>
</tr></table>
</td></tr>

<tr><td class="px" style="padding:36px 32px 0 32px;">
<p style="margin:0 0 14px 0;${HUD}color:${GREEN};font-weight:700;"><span style="font-family:${SANS};">&#9679;</span>&nbsp; ${o.reminder ? t.reminderHud : t.hud}</p>
<h1 class="h1" style="margin:0;font-size:31px;line-height:1.15;font-weight:800;letter-spacing:-0.6px;color:${INK};">${t.title}</h1>
<p style="margin:14px 0 0 0;font-size:16px;line-height:1.6;color:${MUTED};">${intro}</p>
</td></tr>

<tr><td class="px" style="padding:24px 32px 0 32px;">
<table ${TABLE} width="100%"><tr>
<td class="stack stack-gap" width="50%" valign="top" style="padding-right:6px;">${button(SITE + DOWNLOAD_PATH, t.mac)}</td>
<td class="stack" width="50%" valign="top" style="padding-left:6px;">${button(SITE + DOWNLOAD_PATH_WINDOWS, t.windows)}</td>
</tr></table>
${t.wizard ? `<p style="margin:14px 0 0 0;font-size:14px;line-height:1.6;color:${MUTED};">${t.wizard}</p>` : ''}
<p style="margin:${t.wizard ? 8 : 14}px 0 0 0;font-size:14px;line-height:1.6;color:${MUTED};">${t.warning} ${link(guide, t.warningLink)}.</p>
</td></tr>

<tr><td class="px" style="padding:28px 32px 0 32px;">
<table ${TABLE} width="100%" style="border:1px solid ${LINE};border-bottom:0;">
${block(t.boughtTitle, t.boughtText)}
${block(t.newTitle, t.newText(once, monthly))}
</table>
</td></tr>

<tr><td class="px" style="padding:26px 32px 32px 32px;">
<p style="margin:0;font-size:14px;line-height:1.6;color:${MUTED};">${link(overview, t.overview)}</p>
<p style="margin:14px 0 0 0;font-size:13px;line-height:1.7;color:${MUTED};">${notes.join(' ')}</p>
</td></tr>

</table>

<table ${TABLE} width="600" style="width:100%;max-width:600px;"><tr>
<td align="center" style="padding:20px 12px 0 12px;font-family:${SANS};font-size:12px;line-height:1.7;color:${FAINT};"><a href="${SITE}${href(o.lang, '/impressum')}" style="color:${FAINT};text-decoration:underline;">${t.imprint}</a> · <a href="${SITE}" style="color:${FAINT};text-decoration:underline;">kojalytics.com</a></td>
</tr></table>

</td></tr>
</table>
</body>
</html>`;

  const text = [
    t.title,
    '',
    intro,
    '',
    'Mac:',
    `${SITE}${DOWNLOAD_PATH}`,
    '',
    'Windows:',
    `${SITE}${DOWNLOAD_PATH_WINDOWS}`,
    ...(t.wizard ? ['', t.wizard] : []),
    '',
    `${t.warning} ${t.warningLink}: ${guide}`,
    '',
    `${t.boughtTitle} ${t.boughtText}`,
    '',
    `${t.newTitle} ${t.newText(once, monthly)}`,
    '',
    `${t.overview}: ${overview}`,
    '',
    ...notes,
    `${t.imprint}: ${SITE}${href(o.lang, '/impressum')}`,
    `Kojalytics · ${SITE}`,
  ].join('\n');

  return { subject, html, text };
}
