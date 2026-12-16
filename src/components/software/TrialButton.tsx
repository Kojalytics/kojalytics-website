"use client";

import { TRIAL_DAYS } from "@/lib/pricing";
import { useLang } from "@/lib/use-lang";
import DownloadButton from "./DownloadButton";

const de = {
  label: `${TRIAL_DAYS} Tage gratis am Computer testen`,
  phone: `${TRIAL_DAYS}-Tage-Test per E-Mail senden`,
};
const en: typeof de = {
  label: `Try it free on your computer for ${TRIAL_DAYS} days`,
  phone: `Email me the ${TRIAL_DAYS}-day trial`,
};

/**
 * The free 3-day trial: a button of its own, but quieter than buy and the browser test (owner decision 16 Dec 2026:
 * visible, not hidden, yet only on the pricing page and the app page heroes, not everywhere).
 * On a Mac or Windows PC it downloads the Kojalytics Launcher, which starts the trial; on phones and tablets it opens
 * the dialog that emails the download link to the computer.
 */
export default function TrialButton({ source, className = "" }: { source: string; className?: string }) {
  const lang = useLang();
  const t = lang === "de" ? de : en;
  return <DownloadButton variant="trial" mobile="send" source={`${source}-trial`} label={t.label} sendLabel={t.phone} className={className} />;
}
