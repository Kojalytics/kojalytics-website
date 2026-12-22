import type { Metadata } from "next";
import CancelView from "@/views/CancelView";
import { alternates } from "@/lib/i18n";

// Koja Office is sold only once since December 2026 and no subscription is left, so nothing links here except section 10
// of the privacy policy. Remove both together once Google has finished reviewing that policy for Koja Mail.
export const metadata: Metadata = {
  title: "Verträge hier kündigen",
  description: "Kündige dein Koja-Office-Abo online: Name und E-Mail eingeben, „Jetzt kündigen“ klicken. Ohne Login, ohne Gebühr, mit Eingangsbestätigung per E-Mail.",
  alternates: alternates("de", "/kuendigen"),
  robots: { index: false },
};

export default function CancelPage() {
  return <CancelView lang="de" />;
}
