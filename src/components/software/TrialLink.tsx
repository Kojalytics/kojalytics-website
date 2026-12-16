"use client";

import { TRIAL_DAYS } from "@/lib/pricing";
import { useLang } from "@/lib/use-lang";
import DownloadButton from "./DownloadButton";

const de = {
  lead: "Noch nicht sicher?",
  link: `${TRIAL_DAYS} Tage kostenlos auf deinem Computer testen`,
  phone: `Link für den ${TRIAL_DAYS}-Tage-Test an deinen Computer senden`,
};
const en: typeof de = {
  lead: "Not sure yet?",
  link: `Try it free on your computer for ${TRIAL_DAYS} days`,
  phone: `Send the link for the ${TRIAL_DAYS}-day trial to your computer`,
};

/**
 * The free 3-day trial as the fallback: a quiet text line under the buy and browser buttons, never a button of its own
 * (owner decision 16 Dec 2026: buy or test in the browser first, the download trial only for those who do neither).
 * On a Mac or Windows PC it downloads the Kojalytics Launcher, which starts the trial; on phones it emails the link.
 */
export default function TrialLink({ source, className = "" }: { source: string; className?: string }) {
  const lang = useLang();
  const t = lang === "de" ? de : en;
  return (
    <p className={`trial-note ${className}`}>
      <span>{t.lead}</span>{" "}
      <DownloadButton variant="link" mobile="send" source={`${source}-trial`} label={t.link} sendLabel={t.phone} />
    </p>
  );
}
